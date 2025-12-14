import {
  Injectable,
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { RateLimiterRedis } from 'rate-limiter-flexible';
import { RedisService } from '../redis/redis.service';

@Injectable()
export class RateLimiterGuard implements CanActivate {
  private limiter: RateLimiterRedis;

  constructor(private redisService: RedisService) {
    this.limiter = new RateLimiterRedis({
      storeClient: redisService.getClient(),
      points: 1000, // 1000 requests
      duration: 3600, // per hour
      keyPrefix: 'rl',
    });
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const clientId = request.client?.clientId;

    if (!clientId) return true;

    try {
      await this.limiter.consume(clientId);
      return true;
    } catch (rlRejected: any) {
      if (rlRejected instanceof Error) throw rlRejected;
      throw new HttpException('Too Many Requests', HttpStatus.TOO_MANY_REQUESTS);
    }
  }
}