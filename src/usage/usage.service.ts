import { Injectable, OnModuleInit } from '@nestjs/common';
import { RedisService } from '../common/redis/redis.service';
import { PrismaService } from '../prisma/prisma.service';
import { Cron, CronExpression } from '@nestjs/schedule';
import { Prisma } from '@prisma/client';

@Injectable()
export class UsageService implements OnModuleInit {
  constructor(
    private redis: RedisService,
    private prisma: PrismaService,
  ) {}

  async onModuleInit() {

  setTimeout(async () => {
    try {
      await this.refreshTopCache();
      console.log('Top clients cache pre-warmed successfully');
    } catch (err) {
      console.warn('Failed to pre-warm top cache on startup (DB not ready yet)', err);

    }
  }, 10000); 


  const subscriber = this.redis.getSubscriber();
  await subscriber.subscribe('usage:update');

  subscriber.on('message', async () => {
    await this.redis.del('usage:top:v1');
    const dailyKeys = await this.redis.getClient().keys('usage:daily:*');
    if (dailyKeys.length > 0) {
      await this.redis.del(dailyKeys);
    }
  });
}

  @Cron(CronExpression.EVERY_5_MINUTES)
  async refreshTopCache() {
    const top = await this.getTopClientsFromDb();
    await this.redis.set('usage:top:v1', JSON.stringify(top), 3600);
  }

  async getDailyUsage(clientId?: string) {
    const cacheKey = clientId ? `usage:daily:${clientId}` : 'usage:daily:all';
    const cached = await this.redis.get(cacheKey);
    if (cached) return JSON.parse(cached);

    const result = await this.prisma.$queryRaw`
      SELECT DATE(timestamp) as date, COUNT(*) as count
      FROM "ApiHit"
      WHERE timestamp >= NOW() - INTERVAL '7 days'
      ${clientId ? Prisma.sql`AND "clientId" = ${clientId}` : Prisma.sql``}
      GROUP BY DATE(timestamp)
      ORDER BY date DESC
    `;

    await this.redis.set(cacheKey, JSON.stringify(result), 3600);
    return result;
  }

  async getTopClients() {
    const cached = await this.redis.get('usage:top:v1');
    if (cached) return JSON.parse(cached);

    const top = await this.getTopClientsFromDb();
    await this.redis.set('usage:top:v1', JSON.stringify(top), 3600);
    return top;
  }

  private async getTopClientsFromDb() {
    return this.prisma.$queryRaw`
      SELECT c.name, c."clientId", COUNT(*) as total
      FROM "ApiHit" h
      JOIN "Client" c ON h."clientId" = c.id
      WHERE h.timestamp >= NOW() - INTERVAL '24 hours'
      GROUP BY c.id, c.name, c."clientId"
      ORDER BY total DESC
      LIMIT 3
    `;
  }
}