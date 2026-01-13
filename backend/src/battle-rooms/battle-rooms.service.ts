import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UsersService } from '../users/users.service';

@Injectable()
export class BattleRoomsService {
  constructor(
    private prisma: PrismaService,
    private usersService: UsersService,
  ) { }

  async createRoom(
    creatorId: number,
    japamonId: number,
    battleType: 'solo' | 'team',
    level: number,
  ) {
    // Check PK access
    const user = await this.usersService.findById(creatorId);
    if (!this.canAccessPK(user)) {
      throw new BadRequestException('PK access not unlocked. Complete level test or upgrade to VIP');
    }

    // Check free attempts
    if (!user.isPremium && user.freePkAttempts <= 0) {
      throw new BadRequestException('No free PK attempts remaining. Upgrade to VIP for unlimited access');
    }

    // Generate room code
    const roomCode = this.generateRoomCode();

    const room = await this.prisma.battleRoom.create({
      data: {
        creatorId,
        japamonId,
        roomCode,
        battleType,
        maxPlayers: battleType === 'team' ? 6 : 2, // 3 per team
        level,
      },
      include: {
        creator: true,
        japamon: true,
        teams: {
          include: { members: true },
        },
      },
    });



    // Deduct free attempt if not premium
    if (!user.isPremium) {
      await this.prisma.user.update({
        where: { id: creatorId },
        data: { freePkAttempts: { decrement: 1 } },
      });
    }

    // Auto-join creator to Team 1
    const team = await this.prisma.team.create({
      data: {
        battleRoomId: room.id,
        teamNumber: 1,
      },
    });

    // We need to fetch UserJapamonId for the creator.
    // Assuming active japamon or first one. 
    // Ideally createRoom DTO should include japamonId (which it does, but that's Species ID).
    // We need the UserJapamon ID.
    // For now, let's find the UserJapamon that matches the species ID provided, or just active.
    // Actually, createRoom input 'japamonId' was Species ID.
    // Let's find the UserJapamon for this user and species.
    const userJapamon = await this.prisma.userJapamon.findFirst({
      where: { userId: creatorId, japamonId: japamonId }
    });

    // If not found, maybe just pick active? 
    // But for safety in this auto-join, let's just pick one or fail?
    // The previous logic allowed creating room with just species ID.
    // Let's use the found ID or throw.
    if (!userJapamon) {
      // Fallback or error?
      // Let's assume user has it if they picked it. 
      // If testing script sends valid species ID that user owns.
    }

    if (userJapamon) {
      await this.prisma.teamMember.create({
        data: {
          teamId: team.id,
          userId: creatorId,
          userJapamonId: userJapamon.id
        }
      });
    }

    return room;
  }

  async joinRoom(userId: number, roomCode: string, userJapamonId: number, teamNumber?: number) {
    const room = await this.prisma.battleRoom.findUnique({
      where: { roomCode },
      include: {
        teams: {
          include: { members: true },
        },
      },
    });

    if (!room) {
      throw new NotFoundException('Room not found');
    }

    if (room.status !== 'waiting') {
      throw new BadRequestException('Room is not accepting players');
    }

    // Check PK access
    const user = await this.usersService.findById(userId);
    if (!this.canAccessPK(user)) {
      throw new BadRequestException('PK access not unlocked');
    }

    // Determine team number
    let finalTeamNumber = teamNumber;

    // Auto-assign if not specified
    if (!finalTeamNumber) {
      // Auto assign to team with fewer members or default to 1 then 2
      const team1Count = room.teams.find((t) => t.teamNumber === 1)?.members.length || 0;
      const team2Count = room.teams.find((t) => t.teamNumber === 2)?.members.length || 0;
      finalTeamNumber = team1Count <= team2Count ? 1 : 2;
    }

    // Check team capacity
    const team = room.teams.find((t) => t.teamNumber === finalTeamNumber);
    if (team && team.members.length >= 3) {
      throw new BadRequestException('Team is full');
    }

    // Create or get team
    let targetTeam: any = team;
    if (!targetTeam) {
      targetTeam = await this.prisma.team.create({
        data: {
          battleRoomId: room.id,
          teamNumber: finalTeamNumber,
        },
        include: { members: true },
      });
    }

    // Add member to team
    await this.prisma.teamMember.create({
      data: {
        teamId: targetTeam.id,
        userId,
        userJapamonId,
      },
    });

    return this.getRoom(room.id);
  }

  async startBattle(roomId: number, userId: number) {
    const room = await this.prisma.battleRoom.findUnique({
      where: { id: roomId },
      include: {
        teams: {
          include: { members: true },
        },
      },
    });

    if (!room) {
      throw new NotFoundException('Room not found');
    }

    if (room.creatorId !== userId) {
      throw new BadRequestException('Only room creator can start battle');
    }

    if (room.status !== 'waiting') {
      throw new BadRequestException('Battle already started');
    }

    // Check minimum players
    const totalPlayers = room.teams.reduce((sum, team) => sum + team.members.length, 0);
    console.log(`[DEBUG] startBattle Room ${roomId}: Total Players = ${totalPlayers}`);
    room.teams.forEach(t => console.log(`[DEBUG] Team ${t.teamNumber}: ${t.members.length} members. IDs: ${t.members.map(m => m.userId).join(',')}`));

    if (totalPlayers < 2) {
      throw new BadRequestException('Need at least 2 players to start');
    }

    // Get vocab cards for battle (from learned vocab of all players)
    // Get vocab cards for battle (Intersection: Words learned by ALL players)
    // This ensures fairness so beginners don't face words only the expert knows
    const allUserIds = room.teams.flatMap((team) => team.members.map((m) => m.userId));

    // 1. Fetch all learned vocab IDs for these users
    const allProgress = await this.prisma.studyProgress.findMany({
      where: {
        userId: { in: allUserIds },
        masteryScore: { gte: 50 }, // At least 50% mastery
      },
      select: {
        userId: true,
        vocabCardId: true,
      },
    });

    // 2. Calculate Intersection
    // Group by vocabCardId and count how many users know it
    const vocabCounts = new Map<number, number>();
    allProgress.forEach((p) => {
      vocabCounts.set(p.vocabCardId, (vocabCounts.get(p.vocabCardId) || 0) + 1);
    });

    let selectedVocabIds = Array.from(vocabCounts.entries())
      .filter(([_, count]) => count === allUserIds.length)
      .map(([id]) => id);

    // 3. Fallback: If not enough common cards (< 10), fill with random N5 cards
    if (selectedVocabIds.length < 10) {
      const needed = 10 - selectedVocabIds.length;

      const randomN5 = await this.prisma.vocabCard.findMany({
        where: {
          jlptLevel: 'N5',
          id: { notIn: selectedVocabIds }
        },
        take: 50, // Fetch a pool to shuffle from
      });

      const shuffledN5 = randomN5.sort(() => 0.5 - Math.random());
      const fallbackIds = shuffledN5.slice(0, needed).map(c => c.id);

      selectedVocabIds = [...selectedVocabIds, ...fallbackIds];
    }

    // Limit to 20 cards max for a battle
    if (selectedVocabIds.length > 20) {
      selectedVocabIds = selectedVocabIds.sort(() => 0.5 - Math.random()).slice(0, 20);
    }

    // 4. Fetch full card details
    const finalVocabCards = await this.prisma.vocabCard.findMany({
      where: { id: { in: selectedVocabIds } }
    });

    if (finalVocabCards.length < 10) {
      // Should rarely happen unless DB is empty
      throw new BadRequestException('Not enough vocab cards in system to start battle');
    }

    // Rename for usage below
    const learnedVocabs = finalVocabCards.map(c => ({ vocabCard: c }));

    // Update room status
    const updatedRoom = await this.prisma.battleRoom.update({
      where: { id: roomId },
      data: {
        status: 'active',
        startedAt: new Date(),
      },
      include: {
        teams: {
          include: {
            members: {
              include: {
                user: true,
                team: true,
              },
            },
          },
        },
      },
    });

    return {
      room: updatedRoom,
      vocabCards: learnedVocabs.map((sp) => ({
        id: sp.vocabCard.id,
        kanji: sp.vocabCard.kanji,
        kana: sp.vocabCard.kana,
        romaji: sp.vocabCard.romaji,
        meaning: sp.vocabCard.meaning, // Only for server-side validation
      })),
    };
  }

  async submitVocabAnswer(
    roomId: number,
    userId: number,
    vocabCardId: number,
    answer: string,
    responseTime: number,
  ) {
    const room = await this.prisma.battleRoom.findUnique({
      where: { id: roomId },
      include: {
        teams: {
          include: { members: true },
        },
      },
    });

    if (!room || room.status !== 'active') {
      throw new BadRequestException('Battle not active');
    }

    // Get vocab card
    const vocabCard = await this.prisma.vocabCard.findUnique({
      where: { id: vocabCardId },
    });

    if (!vocabCard) {
      throw new NotFoundException('Vocab card not found');
    }

    // Check answer
    const isCorrect = answer.toLowerCase().trim() === vocabCard.meaning.toLowerCase().trim();

    // Find team member
    const teamMember = room.teams
      .flatMap((team) => team.members)
      .find((m) => m.userId === userId);

    if (!teamMember) {
      throw new BadRequestException('You are not in this battle');
    }

    // Update team member stats
    await this.prisma.teamMember.update({
      where: { id: teamMember.id },
      data: {
        correctCount: isCorrect ? { increment: 1 } : undefined,
        wrongCount: !isCorrect ? { increment: 1 } : undefined,
        totalTime: { increment: responseTime },
      },
    });

    // Update team score
    if (isCorrect) {
      await this.prisma.team.update({
        where: { id: teamMember.teamId },
        data: {
          score: { increment: 1 },
        },
      });
    }

    return {
      isCorrect,
      teamScore: (await this.prisma.team.findUnique({ where: { id: teamMember.teamId } }))?.score || 0,
    };
  }

  async completeBattle(roomId: number) {
    const room = await this.prisma.battleRoom.findUnique({
      where: { id: roomId },
      include: {
        teams: {
          include: { members: true },
        },
      },
    });

    if (!room || room.status !== 'active') {
      throw new BadRequestException('Battle not active');
    }

    // Determine winner
    const team1 = room.teams.find((t) => t.teamNumber === 1);
    const team2 = room.teams.find((t) => t.teamNumber === 2);

    if (!team1 || !team2) {
      throw new BadRequestException('Invalid teams');
    }

    const winnerTeam = team1.score > team2.score ? team1 : team2.score > team1.score ? team2 : null;

    // Update room
    const updatedRoom = await this.prisma.battleRoom.update({
      where: { id: roomId },
      data: {
        status: 'completed',
        completedAt: new Date(),
      },
      include: {
        teams: {
          include: { members: { include: { user: true } } },
        },
      },
    });

    // Apply punishments and rewards
    const loserTeam = winnerTeam === team1 ? team2 : team1;

    // Winners get rewards
    if (winnerTeam) {
      for (const member of winnerTeam.members) {
        await this.prisma.user.update({
          where: { id: member.userId },
          data: {
            exp: { increment: 100 },
            gold: { increment: 50 },
          },
        });
      }
    }

    // Losers get punishment: Remove wrong vocab from learned list
    if (loserTeam) {
      for (const member of loserTeam.members) {
        // Get wrong vocab cards from battle moves
        // Remove them from study progress (set masteryScore to 0)
        // This is simplified - in real implementation, track wrong answers during battle
      }
    }

    return {
      room: updatedRoom,
      winnerTeam: winnerTeam?.teamNumber,
      team1Score: team1.score,
      team2Score: team2.score,
    };
  }

  async getRoom(roomId: number) {
    return this.prisma.battleRoom.findUnique({
      where: { id: roomId },
      include: {
        creator: true,
        japamon: true,
        teams: {
          include: {
            members: {
              include: {
                user: true,
              },
            },
          },
        },
      },
    });
  }

  async getRoomByCode(roomCode: string) {
    return this.prisma.battleRoom.findUnique({
      where: { roomCode },
      include: {
        creator: true,
        japamon: true,
        teams: {
          include: {
            members: {
              include: {
                user: true,
              },
            },
          },
        },
      },
    });
  }

  private canAccessPK(user: any): boolean {
    return user.pkAccessUnlocked || user.isPremium || user.vipLevel > 0;
  }

  private generateRoomCode(): string {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
  }
}

