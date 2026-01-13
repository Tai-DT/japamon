import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';
import * as path from 'path';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  constructor() {
    const dbUrl = process.env.DATABASE_URL || 'file:./prisma/dev.db';
    const dbPath = dbUrl.replace('file:', '');
    const absolutePath = path.isAbsolute(dbPath) 
      ? dbPath 
      : path.join(process.cwd(), dbPath);
    
    const adapter = new PrismaBetterSqlite3({ url: absolutePath });
    super({ adapter });
  }

  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}

