// Jest setup file
import { prisma } from '../src/utils/prisma';

// Set test environment variables
process.env.JWT_SECRET = 'test-secret-key-for-testing';
process.env.NODE_ENV = 'test';

// Clean up database before each test suite
beforeAll(async () => {
  // Ensure database is clean
  try {
    await prisma.$executeRaw`TRUNCATE TABLE "User", "Video", "Project", "UsageLog", "Referral", "RefreshToken", "AuditLog", "Subscription", "CreditPurchase", "WebhookEvent" CASCADE`;
  } catch (error) {
    // Tables might not exist yet in test DB
    console.log('Database cleanup skipped:', error);
  }
});

// Disconnect from database after all tests
afterAll(async () => {
  await prisma.$disconnect();
});

// Increase timeout for slow tests
jest.setTimeout(30000);

// Mock console methods to reduce noise
global.console = {
  ...console,
  log: jest.fn(),
  debug: jest.fn(),
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
};
