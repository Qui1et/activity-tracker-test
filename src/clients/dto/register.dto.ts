import { IsEmail, IsNotEmpty, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterDto {
  @ApiProperty({ description: 'Name of the client', example: 'MyApp Inc' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ description: 'Email of the client', example: 'admin@myapp.com' })
  @IsEmail()
  @IsNotEmpty()
  email: string;
}