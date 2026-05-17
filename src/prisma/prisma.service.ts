import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import { PrismaClient } from '../generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger('PrismaService');

  constructor() {
    const adapter = new PrismaPg({
      connectionString: process.env.DATABASE_URL!,
    });

    super({
      adapter,
    });
  }

  async onModuleInit() {
    try {
      await this.$connect();

      this.logger.log('Connected to database');
    } catch (error) {
      this.logger.error('Database connection failed', error);

      throw error;
    }
  }

  async onModuleDestroy() {
    await this.$disconnect();

    this.logger.log('Disconnected from database');
  }
}
