import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-min-32-chars-long';

const prisma = new PrismaClient();

export interface AuthContext {
  user: { id: string; email: string; tier: string } | null;
  isAuthenticated: boolean;
}

export async function authMiddleware(token?: string): Promise<AuthContext> {
  if (!token) {
    return { user: null, isAuthenticated: false };
  }

  try {
    // Check if it's an API key
    if (token.startsWith('swb_')) {
      const user = await prisma.user.findUnique({
        where: { apiKey: token },
        select: { id: true, email: true, tier: true },
      });

      if (user) {
        return { user, isAuthenticated: true };
      }
      return { user: null, isAuthenticated: false };
    }

    // Verify JWT token
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: { id: true, email: true, tier: true },
    });

    if (!user) {
      return { user: null, isAuthenticated: false };
    }

    return { user, isAuthenticated: true };
  } catch {
    return { user: null, isAuthenticated: false };
  }
}
