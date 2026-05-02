import { PrismaClient, User, UserRole } from '@prisma/client';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key';
const JWT_EXPIRES_IN = '7d';

export interface AuthPayload {
  id: string;
  email: string;
  role: UserRole;
}

export class AuthService {
  constructor(private prisma: PrismaClient) {}

  async register(data: { email: string; password: string; name: string; role?: UserRole }) {
    const hashedPassword = await bcrypt.hash(data.password, 10);
    
    const user = await this.prisma.user.create({
      data: {
        email: data.email,
        password: hashedPassword,
        name: data.name,
        role: data.role || UserRole.REPORTER,
      },
    });

    // If role is REPORTER or EDITOR, create their respective profile if needed
    // In a real app, you might do this separately or during onboarding
    if (user.role === UserRole.REPORTER) {
      await this.prisma.reporter.create({
        data: {
          user_id: user.id,
          name: user.name,
          city: 'Unknown', // Default city
        }
      });
    } else if (user.role === UserRole.EDITOR) {
      await this.prisma.editor.create({
        data: {
          user_id: user.id,
          name: user.name,
        }
      });
    }

    return this.generateToken(user);
  }

  async login(email: string, password: string) {
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new Error('INVALID_CREDENTIALS');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new Error('INVALID_CREDENTIALS');
    }

    return this.generateToken(user);
  }

  async me(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        reporter: true,
        editor: true,
      }
    });

    if (!user) {
      throw new Error('USER_NOT_FOUND');
    }

    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  private generateToken(user: User) {
    const payload: AuthPayload = {
      id: user.id,
      email: user.email,
      role: user.role,
    };

    const token = jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
    
    const { password, ...userWithoutPassword } = user;
    return {
      token,
      user: userWithoutPassword,
    };
  }
}
