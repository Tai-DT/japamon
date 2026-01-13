import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class VocabCollectionsService {
  constructor(private prisma: PrismaService) {}

  /**
   * Tạo vocab collection
   */
  async createCollection(userId: number, data: { name: string; description?: string; isPublic?: boolean }) {
    const collection = await this.prisma.vocabCollection.create({
      data: {
        userId,
        name: data.name,
        description: data.description || null,
        isPublic: data.isPublic || false,
      },
      include: {
        items: {
          include: {
            vocabCard: true,
          },
        },
      },
    });

    return collection;
  }

  /**
   * Lấy collections của user
   */
  async getUserCollections(userId: number) {
    return this.prisma.vocabCollection.findMany({
      where: { userId },
      include: {
        items: {
          include: {
            vocabCard: true,
          },
        },
        _count: {
          select: {
            items: true,
          },
        },
      },
      orderBy: {
        updatedAt: 'desc',
      },
    });
  }

  /**
   * Lấy public collections
   */
  async getPublicCollections(limit: number = 20) {
    return this.prisma.vocabCollection.findMany({
      where: { isPublic: true },
      include: {
        user: {
          select: {
            id: true,
            email: true,
          },
        },
        _count: {
          select: {
            items: true,
          },
        },
      },
      orderBy: {
        updatedAt: 'desc',
      },
      take: limit,
    });
  }

  /**
   * Get collection by ID
   */
  async getCollection(collectionId: number, userId?: number) {
    const collection = await this.prisma.vocabCollection.findUnique({
      where: { id: collectionId },
      include: {
        user: {
          select: {
            id: true,
            email: true,
          },
        },
        items: {
          include: {
            vocabCard: true,
          },
          orderBy: {
            addedAt: 'desc',
          },
        },
      },
    });

    if (!collection) {
      throw new NotFoundException('Collection not found');
    }

    // Check access
    if (!collection.isPublic && collection.userId !== userId) {
      throw new ForbiddenException('You do not have access to this collection');
    }

    return collection;
  }

  /**
   * Add vocab card to collection
   */
  async addVocabCard(collectionId: number, vocabCardId: number, userId: number) {
    // Verify ownership
    const collection = await this.prisma.vocabCollection.findUnique({
      where: { id: collectionId },
    });

    if (!collection) {
      throw new NotFoundException('Collection not found');
    }

    if (collection.userId !== userId) {
      throw new ForbiddenException('You can only modify your own collections');
    }

    // Check if already exists
    const existing = await this.prisma.vocabCollectionItem.findUnique({
      where: {
        collectionId_vocabCardId: {
          collectionId,
          vocabCardId,
        },
      },
    });

    if (existing) {
      throw new Error('Vocab card already in collection');
    }

    // Add item
    const item = await this.prisma.vocabCollectionItem.create({
      data: {
        collectionId,
        vocabCardId,
      },
      include: {
        vocabCard: true,
      },
    });

    return item;
  }

  /**
   * Remove vocab card from collection
   */
  async removeVocabCard(collectionId: number, vocabCardId: number, userId: number) {
    // Verify ownership
    const collection = await this.prisma.vocabCollection.findUnique({
      where: { id: collectionId },
    });

    if (!collection) {
      throw new NotFoundException('Collection not found');
    }

    if (collection.userId !== userId) {
      throw new ForbiddenException('You can only modify your own collections');
    }

    await this.prisma.vocabCollectionItem.delete({
      where: {
        collectionId_vocabCardId: {
          collectionId,
          vocabCardId,
        },
      },
    });

    return { message: 'Vocab card removed from collection' };
  }

  /**
   * Delete collection
   */
  async deleteCollection(collectionId: number, userId: number) {
    const collection = await this.prisma.vocabCollection.findUnique({
      where: { id: collectionId },
    });

    if (!collection) {
      throw new NotFoundException('Collection not found');
    }

    if (collection.userId !== userId) {
      throw new ForbiddenException('You can only delete your own collections');
    }

    await this.prisma.vocabCollection.delete({
      where: { id: collectionId },
    });

    return { message: 'Collection deleted' };
  }
}
