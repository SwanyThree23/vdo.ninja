import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create demo user
  const hashedPassword = await bcrypt.hash('demo123', 10);

  const demoUser = await prisma.user.upsert({
    where: { email: 'demo@swanybot.com' },
    update: {},
    create: {
      email: 'demo@swanybot.com',
      name: 'Demo User',
      password: hashedPassword,
      tier: 'pro',
      credits: 100,
    },
  });

  console.log(`Created demo user: ${demoUser.email}`);

  // Create demo project
  const demoProject = await prisma.project.upsert({
    where: { id: 'demo-project-1' },
    update: {},
    create: {
      id: 'demo-project-1',
      name: 'SwanyBot Demo Project',
      description: 'A demo project to showcase SwanyBot Pro features',
      userId: demoUser.id,
    },
  });

  console.log(`Created demo project: ${demoProject.name}`);

  // Create demo features
  const demoFeatures = [
    {
      id: 'demo-feature-1',
      description: 'Create a user authentication system with JWT tokens',
      status: 'completed',
      priority: 'high',
    },
    {
      id: 'demo-feature-2',
      description: 'Build a REST API for managing products with CRUD operations',
      status: 'completed',
      priority: 'medium',
    },
    {
      id: 'demo-feature-3',
      description: 'Implement a responsive dashboard with charts and statistics',
      status: 'pending',
      priority: 'medium',
    },
  ];

  for (const feature of demoFeatures) {
    await prisma.feature.upsert({
      where: { id: feature.id },
      update: {},
      create: {
        ...feature,
        projectId: demoProject.id,
      },
    });
  }

  console.log(`Created ${demoFeatures.length} demo features`);

  // Create a demo build
  await prisma.build.upsert({
    where: { id: 'demo-build-1' },
    update: {},
    create: {
      id: 'demo-build-1',
      featureId: 'demo-feature-1',
      mode: 'backend',
      status: 'completed',
      code: `// Generated Authentication System
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function generateToken(userId: string): string {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: '7d' });
}

export function verifyToken(token: string): { userId: string } | null {
  try {
    return jwt.verify(token, JWT_SECRET) as { userId: string };
  } catch {
    return null;
  }
}`,
      duration: 2500,
      tokensUsed: 1250,
      completedAt: new Date(),
    },
  });

  console.log('Created demo build');

  console.log('Seeding completed!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
