import { Injectable, Inject, forwardRef, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { DailyQuestsService } from '../daily-quests/daily-quests.service';
import { MASTERY_INCREMENT } from '../common/constants';
import { clampMasteryScore, calculateNextReviewDate } from '../common/helpers';

@Injectable()
export class MessagesService {
  constructor(
    private prisma: PrismaService,
    @Inject(forwardRef(() => DailyQuestsService))
    private dailyQuestsService: DailyQuestsService,
  ) {}

  /**
   * Tạo hoặc lấy conversation giữa hai user
   */
  async getOrCreateConversation(userId1: number, userId2: number) {
    // Check if users are friends
    const friendship = await this.prisma.friendship.findFirst({
      where: {
        status: 'accepted',
        OR: [
          { senderId: userId1, receiverId: userId2 },
          { senderId: userId2, receiverId: userId1 },
        ],
      },
    });

    if (!friendship) {
      throw new ForbiddenException('Users must be friends to chat');
    }

    // Find existing direct conversation
    let conversation = await this.prisma.conversation.findFirst({
      where: {
        type: 'direct',
        participants: {
          every: {
            userId: {
              in: [userId1, userId2],
            },
          },
        },
      },
      include: {
        participants: true,
      },
    });

    // Create if doesn't exist
    if (!conversation) {
      conversation = await this.prisma.conversation.create({
        data: {
          type: 'direct',
          participants: {
            create: [
              { userId: userId1 },
              { userId: userId2 },
            ],
          },
        },
        include: {
          participants: true,
        },
      });
    }

    return conversation;
  }

  /**
   * Gửi tin nhắn
   */
  async sendMessage(conversationId: number, senderId: number, content: string, messageType: string = 'text') {
    // Verify user is participant
    const participant = await this.prisma.conversationParticipant.findUnique({
      where: {
        conversationId_userId: {
          conversationId,
          userId: senderId,
        },
      },
    });

    if (!participant || participant.leftAt) {
      throw new ForbiddenException('You are not a participant of this conversation');
    }

    // Create message
    const message = await this.prisma.message.create({
      data: {
        conversationId,
        senderId,
        content,
        messageType,
      },
      include: {
        sender: {
          select: {
            id: true,
            email: true,
          },
        },
      },
    });

    // Update conversation lastMessageAt
    await this.prisma.conversation.update({
      where: { id: conversationId },
      data: { lastMessageAt: new Date() },
    });

    // Update sender's lastReadAt
    await this.prisma.conversationParticipant.update({
      where: {
        conversationId_userId: {
          conversationId,
          userId: senderId,
        },
      },
      data: { lastReadAt: new Date() },
    });

    return message;
  }

  /**
   * Lấy danh sách conversations của user
   */
  async getConversations(userId: number) {
    const participants = await this.prisma.conversationParticipant.findMany({
      where: {
        userId,
        leftAt: null,
      },
      include: {
        conversation: {
          include: {
            participants: {
              include: {
                user: {
                  select: {
                    id: true,
                    email: true,
                    level: true,
                  },
                },
              },
            },
            messages: {
              take: 1,
              orderBy: {
                createdAt: 'desc',
              },
              include: {
                sender: {
                  select: {
                    id: true,
                    email: true,
                  },
                },
              },
            },
          },
        },
      },
      orderBy: {
        conversation: {
          lastMessageAt: 'desc',
        },
      },
    });

    // Format conversations
    const conversations = participants.map((participant) => {
      const conversation = participant.conversation;
      const otherParticipants = conversation.participants
        .filter((p) => p.userId !== userId)
        .map((p) => p.user);

      return {
        id: conversation.id,
        type: conversation.type,
        name: conversation.name || (otherParticipants[0]?.email || 'Unknown'),
        participants: otherParticipants,
        lastMessage: conversation.messages[0] || null,
        lastMessageAt: conversation.lastMessageAt,
        unreadCount: 0, // Will be calculated separately
        createdAt: conversation.createdAt,
      };
    });

    // Calculate unread count for each conversation
    for (let i = 0; i < conversations.length; i++) {
      const conv = conversations[i];
      const participantData = participants[i];
      const unreadCount = await this.prisma.message.count({
        where: {
          conversationId: conv.id,
          senderId: { not: userId },
          isRead: false,
          createdAt: {
            gt: participantData.lastReadAt || new Date(0),
          },
        },
      });
      conv.unreadCount = unreadCount;
    }

    return conversations;
  }

  /**
   * Lấy tin nhắn của một conversation
   */
  async getMessages(conversationId: number, userId: number, page: number = 1, limit: number = 50) {
    // Verify user is participant
    const participant = await this.prisma.conversationParticipant.findUnique({
      where: {
        conversationId_userId: {
          conversationId,
          userId,
        },
      },
    });

    if (!participant || participant.leftAt) {
      throw new ForbiddenException('You are not a participant of this conversation');
    }

    const skip = (page - 1) * limit;

    const messages = await this.prisma.message.findMany({
      where: {
        conversationId,
      },
      include: {
        sender: {
          select: {
            id: true,
            email: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: limit,
      skip,
    });

    // Mark messages as read
    await this.prisma.message.updateMany({
      where: {
        conversationId,
        senderId: { not: userId },
        isRead: false,
      },
      data: {
        isRead: true,
      },
    });

    // Update lastReadAt
    await this.prisma.conversationParticipant.update({
      where: {
        conversationId_userId: {
          conversationId,
          userId,
        },
      },
      data: { lastReadAt: new Date() },
    });

    return messages.reverse(); // Return in chronological order
  }

  /**
   * Đánh dấu tin nhắn đã đọc
   */
  async markAsRead(conversationId: number, userId: number) {
    await this.prisma.message.updateMany({
      where: {
        conversationId,
        senderId: { not: userId },
        isRead: false,
      },
      data: {
        isRead: true,
      },
    });

    await this.prisma.conversationParticipant.update({
      where: {
        conversationId_userId: {
          conversationId,
          userId,
        },
      },
      data: { lastReadAt: new Date() },
    });

    return { message: 'Messages marked as read' };
  }

  /**
   * Xóa tin nhắn
   */
  async deleteMessage(messageId: number, userId: number) {
    const message = await this.prisma.message.findUnique({
      where: { id: messageId },
    });

    if (!message) {
      throw new NotFoundException('Message not found');
    }

    if (message.senderId !== userId) {
      throw new ForbiddenException('You can only delete your own messages');
    }

    await this.prisma.message.delete({
      where: { id: messageId },
    });

    return { message: 'Message deleted' };
  }

  /**
   * Gửi quiz message
   */
  async sendQuizMessage(conversationId: number, senderId: number, vocabCardId: number) {
    // Verify user is participant
    const participant = await this.prisma.conversationParticipant.findUnique({
      where: {
        conversationId_userId: {
          conversationId,
          userId: senderId,
        },
      },
    });

    if (!participant || participant.leftAt) {
      throw new ForbiddenException('You are not a participant of this conversation');
    }

    // Get vocab card
    const vocabCard = await this.prisma.vocabCard.findUnique({
      where: { id: vocabCardId },
    });

    if (!vocabCard) {
      throw new NotFoundException('Vocab card not found');
    }

    // Generate quiz options
    const options = await this.generateQuizOptions(vocabCard);
    const correctAnswerIndex = options.findIndex((opt) => opt === vocabCard.meaning);

    // Create quiz data
    const quizData = {
      type: 'quiz',
      vocabCardId: vocabCard.id,
      question: `What does "${vocabCard.kana}"${vocabCard.kanji ? ` (${vocabCard.kanji})` : ''} mean?`,
      options,
      correctAnswer: correctAnswerIndex,
      answeredBy: [] as number[], // User IDs who have answered
      results: {} as Record<number, { answer: number; isCorrect: boolean; answeredAt: string }>,
    };

    // Create message with quiz data
    const message = await this.prisma.message.create({
      data: {
        conversationId,
        senderId,
        content: JSON.stringify(quizData),
        messageType: 'quiz',
      },
      include: {
        sender: {
          select: {
            id: true,
            email: true,
          },
        },
      },
    });

    // Update conversation lastMessageAt
    await this.prisma.conversation.update({
      where: { id: conversationId },
      data: { lastMessageAt: new Date() },
    });

    return message;
  }

  /**
   * Generate quiz options (correct answer + 3 random wrong answers)
   */
  private async generateQuizOptions(correctCard: any): Promise<string[]> {
    const options = [correctCard.meaning]; // Correct answer first

    // Get random wrong answers from database
    const wrongCards = await this.prisma.vocabCard.findMany({
      where: {
        id: { not: correctCard.id },
        meaning: { not: correctCard.meaning },
      },
      take: 20, // Get more to have better randomization
      orderBy: {
        id: 'asc',
      },
    });

    // Filter out cards with same meaning (case-insensitive)
    const uniqueMeanings = wrongCards
      .map((card) => card.meaning)
      .filter((meaning) => meaning.toLowerCase() !== correctCard.meaning.toLowerCase())
      .filter((value, index, self) => self.indexOf(value) === index); // Remove duplicates

    // Shuffle and pick 3
    const shuffled = uniqueMeanings.sort(() => Math.random() - 0.5);
    options.push(...shuffled.slice(0, 3));

    // Shuffle all options and track correct answer index
    const shuffledOptions = options.sort(() => Math.random() - 0.5);
    return shuffledOptions;
  }

  /**
   * Submit quiz answer
   */
  async submitQuizAnswer(messageId: number, userId: number, selectedAnswer: number) {
    const message = await this.prisma.message.findUnique({
      where: { id: messageId },
    });

    if (!message) {
      throw new NotFoundException('Message not found');
    }

    if (message.messageType !== 'quiz') {
      throw new BadRequestException('This message is not a quiz');
    }

    // Verify user is participant
    const participant = await this.prisma.conversationParticipant.findUnique({
      where: {
        conversationId_userId: {
          conversationId: message.conversationId,
          userId,
        },
      },
    });

    if (!participant || participant.leftAt) {
      throw new ForbiddenException('You are not a participant of this conversation');
    }

    // Parse quiz data
    const quizData = JSON.parse(message.content);
    
    // Check if user already answered
    if (quizData.answeredBy.includes(userId)) {
      throw new BadRequestException('You have already answered this quiz');
    }

    // Check answer
    const isCorrect = selectedAnswer === quizData.correctAnswer;
    
    // Update quiz data
    quizData.answeredBy.push(userId);
    quizData.results[userId] = {
      answer: selectedAnswer,
      isCorrect,
      answeredAt: new Date().toISOString(),
    };

    // Update message
    const updatedMessage = await this.prisma.message.update({
      where: { id: messageId },
      data: {
        content: JSON.stringify(quizData),
      },
      include: {
        sender: {
          select: {
            id: true,
            email: true,
          },
        },
      },
    });

    // If correct, update study progress
    if (isCorrect) {
      try {
        const vocabCard = await this.prisma.vocabCard.findUnique({
          where: { id: quizData.vocabCardId },
        });

        if (vocabCard) {
          // Update or create study progress
          const existingProgress = await this.prisma.studyProgress.findUnique({
            where: {
              userId_vocabCardId: {
                userId,
                vocabCardId: vocabCard.id,
              },
            },
          });

          if (existingProgress) {
            const newMasteryScore = clampMasteryScore(
              existingProgress.masteryScore + MASTERY_INCREMENT.CHAT_QUIZ_CORRECT
            );
            await this.prisma.studyProgress.update({
              where: { id: existingProgress.id },
              data: {
                masteryScore: newMasteryScore,
                nextReviewDate: calculateNextReviewDate(newMasteryScore),
                correctCount: existingProgress.correctCount + 1,
                reviewCount: existingProgress.reviewCount + 1,
              },
            });
          } else {
            const initialMasteryScore = MASTERY_INCREMENT.VOCAB_CORRECT;
            await this.prisma.studyProgress.create({
              data: {
                userId,
                vocabCardId: vocabCard.id,
                masteryScore: initialMasteryScore,
                nextReviewDate: calculateNextReviewDate(initialMasteryScore),
                correctCount: 1,
                reviewCount: 1,
              },
            });
          }
        }
      } catch (error) {
        console.error('Failed to update study progress:', error);
        // Don't throw, just log
      }
    }

    // Update daily quests (quiz quest)
    if (isCorrect) {
      try {
        await this.dailyQuestsService.updateQuestProgress(userId, 'quiz', 1);
      } catch (error) {
        console.error('Failed to update quiz quest:', error);
      }
    }

    return {
      message: updatedMessage,
      isCorrect,
      correctAnswer: quizData.correctAnswer,
    };
  }
}
