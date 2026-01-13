"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.VocabCollectionsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let VocabCollectionsService = class VocabCollectionsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async createCollection(userId, data) {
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
    async getUserCollections(userId) {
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
    async getPublicCollections(limit = 20) {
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
    async getCollection(collectionId, userId) {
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
            throw new common_1.NotFoundException('Collection not found');
        }
        if (!collection.isPublic && collection.userId !== userId) {
            throw new common_1.ForbiddenException('You do not have access to this collection');
        }
        return collection;
    }
    async addVocabCard(collectionId, vocabCardId, userId) {
        const collection = await this.prisma.vocabCollection.findUnique({
            where: { id: collectionId },
        });
        if (!collection) {
            throw new common_1.NotFoundException('Collection not found');
        }
        if (collection.userId !== userId) {
            throw new common_1.ForbiddenException('You can only modify your own collections');
        }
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
    async removeVocabCard(collectionId, vocabCardId, userId) {
        const collection = await this.prisma.vocabCollection.findUnique({
            where: { id: collectionId },
        });
        if (!collection) {
            throw new common_1.NotFoundException('Collection not found');
        }
        if (collection.userId !== userId) {
            throw new common_1.ForbiddenException('You can only modify your own collections');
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
    async deleteCollection(collectionId, userId) {
        const collection = await this.prisma.vocabCollection.findUnique({
            where: { id: collectionId },
        });
        if (!collection) {
            throw new common_1.NotFoundException('Collection not found');
        }
        if (collection.userId !== userId) {
            throw new common_1.ForbiddenException('You can only delete your own collections');
        }
        await this.prisma.vocabCollection.delete({
            where: { id: collectionId },
        });
        return { message: 'Collection deleted' };
    }
};
exports.VocabCollectionsService = VocabCollectionsService;
exports.VocabCollectionsService = VocabCollectionsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], VocabCollectionsService);
//# sourceMappingURL=vocab-collections.service.js.map