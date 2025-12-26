import { prisma } from '../src/utils/prisma';
import { deductCredits, addCredits, getCreditBalance, hasCredits } from '../src/services/credits';

describe('Credits Service', () => {
  let testUserId: string;

  beforeEach(async () => {
    // Clean up
    await prisma.usageLog.deleteMany({});
    await prisma.user.deleteMany({});

    // Create test user
    const user = await prisma.user.create({
      data: {
        email: 'credittest@example.com',
        password: 'hashed_password',
        name: 'Credit Test User',
        credits: 100,
        tier: 'free',
        referralCode: 'CREDITTEST',
      },
    });
    testUserId = user.id;
  });

  afterAll(async () => {
    await prisma.usageLog.deleteMany({});
    await prisma.user.deleteMany({});
  });

  describe('deductCredits', () => {
    it('should successfully deduct credits when sufficient', async () => {
      const result = await deductCredits(
        testUserId,
        10,
        'video_generation',
        {},
        '127.0.0.1',
        'test-agent'
      );

      expect(result.success).toBe(true);
      expect(result.creditsRemaining).toBe(90);
      expect(result.shouldUpgrade).toBe(true); // free tier
    });

    it('should fail when insufficient credits', async () => {
      const result = await deductCredits(
        testUserId,
        150, // More than available
        'video_generation',
        {},
        '127.0.0.1',
        'test-agent'
      );

      expect(result.success).toBe(false);
      expect(result.creditsRemaining).toBe(100);
      expect(result.shouldUpgrade).toBe(true);
      expect(result.error).toContain('Insufficient credits');
    });

    it('should create usage log on successful deduction', async () => {
      await deductCredits(
        testUserId,
        10,
        'video_generation',
        { prompt: 'test' },
        '127.0.0.1',
        'test-agent'
      );

      const logs = await prisma.usageLog.findMany({
        where: { userId: testUserId },
      });

      expect(logs).toHaveLength(1);
      expect(logs[0].action).toBe('video_generation');
      expect(logs[0].creditsUsed).toBe(10);
    });

    it('should deduct credits atomically', async () => {
      // Simulate concurrent deductions
      const deductions = Array(10).fill(null).map(() =>
        deductCredits(testUserId, 10, 'test', {}, '127.0.0.1', 'test-agent')
      );

      const results = await Promise.all(deductions);
      const successCount = results.filter(r => r.success).length;

      // Only 10 deductions of 10 credits should succeed (100 total)
      expect(successCount).toBe(10);

      // Check final balance
      const user = await prisma.user.findUnique({
        where: { id: testUserId },
      });
      expect(user?.credits).toBe(0);
    });
  });

  describe('addCredits', () => {
    it('should add credits to user', async () => {
      const newBalance = await addCredits(
        testUserId,
        50,
        'credit_purchase',
        { package: '500' }
      );

      expect(newBalance).toBe(150);
    });

    it('should create usage log for added credits', async () => {
      await addCredits(testUserId, 50, 'credit_purchase', {});

      const logs = await prisma.usageLog.findMany({
        where: { userId: testUserId, action: 'credits_added' },
      });

      expect(logs).toHaveLength(1);
      expect(logs[0].creditsUsed).toBe(-50); // Negative indicates addition
    });
  });

  describe('getCreditBalance', () => {
    it('should return correct balance and tier info', async () => {
      const balance = await getCreditBalance(testUserId);

      expect(balance.credits).toBe(100);
      expect(balance.tier).toBe('free');
      expect(balance.maxCredits).toBe(100);
    });

    it('should throw for non-existent user', async () => {
      await expect(getCreditBalance('non-existent-id')).rejects.toThrow('User not found');
    });
  });

  describe('hasCredits', () => {
    it('should return true when sufficient credits', async () => {
      const result = await hasCredits(testUserId, 'videoGeneration');

      expect(result.sufficient).toBe(true);
      expect(result.required).toBe(10);
      expect(result.available).toBe(100);
    });

    it('should return false when insufficient credits', async () => {
      // Reduce user credits first
      await prisma.user.update({
        where: { id: testUserId },
        data: { credits: 5 },
      });

      const result = await hasCredits(testUserId, 'videoGeneration');

      expect(result.sufficient).toBe(false);
      expect(result.required).toBe(10);
      expect(result.available).toBe(5);
    });
  });
});
