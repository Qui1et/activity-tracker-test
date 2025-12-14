import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class ApiKeyGuard implements CanActivate {
  constructor(private prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const apiKey = request.headers['x-api-key'];

    if (!apiKey) {
      throw new UnauthorizedException('API key is missing');
    }

    const client = await this.prisma.client.findFirst({
      where: { apiKeyHash: { not: '' } },
    });

    if (!client) {
      throw new UnauthorizedException('Invalid API key');
    }

    const isValid = await bcrypt.compare(apiKey, client.apiKeyHash);
    if (!isValid) {
      throw new UnauthorizedException('Invalid API key');
    }

    request.client = client;
    return true;
  }
}