import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { PrismaService } from '../prisma/prisma.service';
import { compare, encrypt } from '../libs/bcrypt';
import { LoginUserDto } from './dto/login.dto';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async login(loginUserDto: LoginUserDto) {
    try {
      const user = await this.prismaService.user.findUnique({
        where: {
          email: loginUserDto.email,
        },
      });
      if (!user) {
        throw new BadRequestException('Invalid credentials');
      }
      const isPasswordValid = await compare(
        loginUserDto.password,
        user.password,
      );
      if (!isPasswordValid) {
        throw new BadRequestException('Invalid credentials');
      }
      const { password: _, ...userWithoutPassword } = user;
      const payload = {
        ...userWithoutPassword,
      };

      const access_token = await this.jwtService.signAsync(payload);
      return { access_token };
    } catch (error) {
      console.error(error);
      throw error;
    }
  }

  async register(createUserDto: CreateUserDto) {
    try {
      const userFound = await this.prismaService.user.findUnique({
        where: {
          email: createUserDto.email,
        },
      });
      if (userFound) {
        throw new BadRequestException('User already exists');
      }

      const hashedPassword = await encrypt(createUserDto.password);

      const user = await this.prismaService.user.create({
        data: {
          email: createUserDto.email,
          password: hashedPassword,
        },
      });

      const { password: _, ...userWithoutPassword } = user;

      const payload = {
        ...userWithoutPassword,
      };

      const access_token = await this.jwtService.signAsync(payload);

      return {access_token};
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException('Error creating user');
    }
  }
}
