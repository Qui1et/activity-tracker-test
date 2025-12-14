import { Injectable, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';
import { randomBytes } from 'crypto';

@Injectable()
export class ClientsService {
  constructor(private prisma: PrismaService) {}

  async register(dto: RegisterDto) {

    const existing = await this.prisma.client.findUnique({
      where: { email: dto.email },
    });
    if (existing) {
      throw new ConflictException('Email already registered');
    }

    const clientId = uuidv4();


    const apiKey = randomBytes(32).toString('hex');


    const apiKeyHash = await bcrypt.hash(apiKey, 10);

    const client = await this.prisma.client.create({
      data: {
        clientId,
        name: dto.name,
        email: dto.email,
        apiKeyHash,
      },
    });

    // Return clientId dan apiKey (plain) — apiKey hanya sekali tampil!
    return {
      clientId: client.clientId,
      apiKey,
    };
  }
}