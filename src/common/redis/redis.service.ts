import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import IORedis from 'ioredis';
import NodeCache from 'node-cache';

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private client: IORedis;           
  private subscriber: IORedis;       
  private localCache = new NodeCache({ stdTTL: 3600 });

  constructor(private config: ConfigService) {
    const redisUrl = this.config.get<string>('REDIS_URL') ?? 'redis://localhost:6379';


    this.client = new IORedis(redisUrl);


    this.subscriber = new IORedis(redisUrl);
  }

  async onModuleInit() {
    this.client.on('error', (err) => console.warn('Redis (main) error:', err));
    this.subscriber.on('error', (err) => console.warn('Redis (subscriber) error:', err));
  }

  async onModuleDestroy() {
    await this.client.quit();
    await this.subscriber.quit();
  }


  getClient(): IORedis {
    return this.client;
  }


  getSubscriber(): IORedis {
    return this.subscriber;
  }


  async get(key: string): Promise<string | null> {
    try {
      return await this.client.get(key);
    } catch (err) {
      console.warn('Redis get failed, fallback to local cache', err);
      return this.localCache.get(key) || null;
    }
  }

  async set(key: string, value: string, ttl = 3600): Promise<void> {
    try {
      await this.client.set(key, value, 'EX', ttl);
    } catch (err) {
      console.warn('Redis set failed', err);
      this.localCache.set(key, value, ttl);
    }
  }

  async del(key: string | string[]): Promise<void> {
    try {
      if (Array.isArray(key)) {
        if (key.length > 0) await this.client.del(key);
      } else {
        await this.client.del(key);
      }
    } catch (err) {
      console.warn('Redis del failed', err);
    }
  }

  async publish(channel: string, message: string): Promise<void> {
    try {
      await this.client.publish(channel, message);
    } catch (err) {
      console.warn('Redis publish failed', err);
    }
  }
}