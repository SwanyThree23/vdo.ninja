import { Router, Response } from 'express';
import { authenticate } from '../middleware/auth.js';
import { tierRateLimiter, creditRateLimiter } from '../middleware/rateLimiter.js';
import { AuthenticatedRequest, CREDIT_COSTS, TIER_LIMITS } from '../types/index.js';
import { deductCredits } from '../services/credits.js';
import {
  videoGenerationSchema,
  codeGenerationSchema,
  promptOptimizationSchema,
  contentCreationSchema,
} from '../utils/validation.js';
import { prisma } from '../utils/prisma.js';

const router = Router();

router.use(authenticate);
router.use(tierRateLimiter);

// Generate video
router.post(
  '/video',
  creditRateLimiter(CREDIT_COSTS.videoGeneration),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { prompt, platform } = videoGenerationSchema.parse(req.body);
      const creditCost = CREDIT_COSTS.videoGeneration;

      // Check video limit for free tier
      if (req.user!.tier === 'free') {
        const videoCount = await prisma.video.count({
          where: { userId: req.user!.id },
        });

        if (videoCount >= TIER_LIMITS.free.maxVideos) {
          return res.status(403).json({
            error: 'Video limit reached',
            message: `Free tier is limited to ${TIER_LIMITS.free.maxVideos} videos. Upgrade to Pro for unlimited videos.`,
            shouldUpgrade: true,
            currentCount: videoCount,
            limit: TIER_LIMITS.free.maxVideos,
          });
        }
      }

      // Deduct credits
      const deductResult = await deductCredits(
        req.user!.id,
        creditCost,
        'video_generation',
        { prompt, platform },
        req.ip || '',
        req.headers['user-agent'] || ''
      );

      if (!deductResult.success) {
        return res.status(403).json({
          error: 'Insufficient credits',
          message: deductResult.error,
          shouldUpgrade: deductResult.shouldUpgrade,
          creditsNeeded: creditCost,
          creditsAvailable: deductResult.creditsRemaining,
        });
      }

      // Create video record (in pending state)
      const video = await prisma.video.create({
        data: {
          userId: req.user!.id,
          prompt,
          platform,
          creditsUsed: creditCost,
          status: 'processing',
        },
      });

      // In production, trigger async video generation via Runway/Replicate
      // For now, simulate with a placeholder
      const mockVideoUrl = `https://storage.aistudio.pro/videos/${video.id}.mp4`;

      // Update video with URL (simulated)
      const updatedVideo = await prisma.video.update({
        where: { id: video.id },
        data: {
          url: mockVideoUrl,
          status: 'completed',
          duration: 30, // mock duration
        },
      });

      res.json({
        success: true,
        data: {
          video: updatedVideo,
          creditsUsed: creditCost,
          creditsRemaining: deductResult.creditsRemaining,
        },
        message: 'Video generation initiated. This may take a few minutes.',
      });
    } catch (error) {
      if (error instanceof Error && error.name === 'ZodError') {
        return res.status(400).json({
          error: 'Validation error',
          details: error,
        });
      }
      console.error('Video generation error:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: 'Failed to generate video',
      });
    }
  }
);

// Generate code
router.post(
  '/code',
  creditRateLimiter(CREDIT_COSTS.codeGeneration),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { prompt, language } = codeGenerationSchema.parse(req.body);
      const creditCost = CREDIT_COSTS.codeGeneration;

      // Deduct credits
      const deductResult = await deductCredits(
        req.user!.id,
        creditCost,
        'code_generation',
        { prompt, language },
        req.ip || '',
        req.headers['user-agent'] || ''
      );

      if (!deductResult.success) {
        return res.status(403).json({
          error: 'Insufficient credits',
          message: deductResult.error,
          shouldUpgrade: deductResult.shouldUpgrade,
        });
      }

      // In production, call AI API (Claude/GPT-4)
      // Mock response for now
      const mockCode = `// Generated code for: ${prompt}
// Language: ${language || 'auto-detected'}

function example() {
  console.log("This is a placeholder for AI-generated code");
  // In production, this would be actual generated code
}

export default example;`;

      res.json({
        success: true,
        data: {
          code: mockCode,
          language: language || 'javascript',
          creditsUsed: creditCost,
          creditsRemaining: deductResult.creditsRemaining,
        },
      });
    } catch (error) {
      if (error instanceof Error && error.name === 'ZodError') {
        return res.status(400).json({
          error: 'Validation error',
          details: error,
        });
      }
      console.error('Code generation error:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: 'Failed to generate code',
      });
    }
  }
);

// Optimize prompt (LLMLingua-style)
router.post(
  '/optimize',
  creditRateLimiter(CREDIT_COSTS.promptOptimization),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { prompt } = promptOptimizationSchema.parse(req.body);
      const creditCost = CREDIT_COSTS.promptOptimization;

      // Deduct credits
      const deductResult = await deductCredits(
        req.user!.id,
        creditCost,
        'prompt_optimization',
        { originalLength: prompt.length },
        req.ip || '',
        req.headers['user-agent'] || ''
      );

      if (!deductResult.success) {
        return res.status(403).json({
          error: 'Insufficient credits',
          message: deductResult.error,
          shouldUpgrade: deductResult.shouldUpgrade,
        });
      }

      // Mock optimization (in production, use LLMLingua or similar)
      // Simple compression simulation
      const words = prompt.split(/\s+/);
      const optimizedWords = words.filter(
        (_, i) => i % 3 !== 0 || words.length <= 10
      );
      const optimized = optimizedWords.join(' ');

      const originalTokens = Math.ceil(prompt.length / 4);
      const optimizedTokens = Math.ceil(optimized.length / 4);
      const savings = Math.round((1 - optimizedTokens / originalTokens) * 100);

      res.json({
        success: true,
        data: {
          original: {
            text: prompt,
            tokens: originalTokens,
            characters: prompt.length,
          },
          optimized: {
            text: optimized,
            tokens: optimizedTokens,
            characters: optimized.length,
          },
          savings: {
            tokensReduced: originalTokens - optimizedTokens,
            percentReduced: savings,
            estimatedCostSaving: `$${((originalTokens - optimizedTokens) * 0.00003).toFixed(4)}`,
          },
          creditsUsed: creditCost,
          creditsRemaining: deductResult.creditsRemaining,
        },
      });
    } catch (error) {
      if (error instanceof Error && error.name === 'ZodError') {
        return res.status(400).json({
          error: 'Validation error',
          details: error,
        });
      }
      console.error('Prompt optimization error:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: 'Failed to optimize prompt',
      });
    }
  }
);

// Create content
router.post(
  '/content',
  creditRateLimiter(CREDIT_COSTS.contentCreation),
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { topic, platform, tone, length } = contentCreationSchema.parse(
        req.body
      );
      const creditCost = CREDIT_COSTS.contentCreation;

      // Deduct credits
      const deductResult = await deductCredits(
        req.user!.id,
        creditCost,
        'content_creation',
        { topic, platform, tone, length },
        req.ip || '',
        req.headers['user-agent'] || ''
      );

      if (!deductResult.success) {
        return res.status(403).json({
          error: 'Insufficient credits',
          message: deductResult.error,
          shouldUpgrade: deductResult.shouldUpgrade,
        });
      }

      // Mock content generation
      const mockContent = generateMockContent(topic, platform, tone, length);

      res.json({
        success: true,
        data: {
          content: mockContent,
          metadata: {
            topic,
            platform,
            tone: tone || 'professional',
            length: length || 'medium',
            wordCount: mockContent.split(/\s+/).length,
          },
          creditsUsed: creditCost,
          creditsRemaining: deductResult.creditsRemaining,
        },
      });
    } catch (error) {
      if (error instanceof Error && error.name === 'ZodError') {
        return res.status(400).json({
          error: 'Validation error',
          details: error,
        });
      }
      console.error('Content creation error:', error);
      res.status(500).json({
        error: 'Internal server error',
        message: 'Failed to create content',
      });
    }
  }
);

// Get generation history
router.get('/history', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { type, page = '1', limit = '20' } = req.query;
    const pageNum = parseInt(page as string, 10);
    const limitNum = parseInt(limit as string, 10);
    const offset = (pageNum - 1) * limitNum;

    let history;

    if (type === 'video') {
      const [videos, total] = await Promise.all([
        prisma.video.findMany({
          where: { userId: req.user!.id },
          orderBy: { createdAt: 'desc' },
          take: limitNum,
          skip: offset,
        }),
        prisma.video.count({ where: { userId: req.user!.id } }),
      ]);

      history = {
        items: videos,
        type: 'video',
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          totalPages: Math.ceil(total / limitNum),
        },
      };
    } else {
      // Return usage logs for other generation types
      const [logs, total] = await Promise.all([
        prisma.usageLog.findMany({
          where: {
            userId: req.user!.id,
            action: {
              in: ['code_generation', 'prompt_optimization', 'content_creation'],
            },
          },
          orderBy: { createdAt: 'desc' },
          take: limitNum,
          skip: offset,
        }),
        prisma.usageLog.count({
          where: {
            userId: req.user!.id,
            action: {
              in: ['code_generation', 'prompt_optimization', 'content_creation'],
            },
          },
        }),
      ]);

      history = {
        items: logs,
        type: 'all',
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          totalPages: Math.ceil(total / limitNum),
        },
      };
    }

    res.json({
      success: true,
      data: history,
    });
  } catch (error) {
    console.error('Get generation history error:', error);
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to fetch generation history',
    });
  }
});

// Helper function to generate mock content
function generateMockContent(
  topic: string,
  platform: string,
  tone?: string,
  length?: string
): string {
  const templates: Record<string, string> = {
    blog: `# ${topic}

## Introduction

This is a ${tone || 'professional'} blog post about ${topic}. In this article, we'll explore the key aspects and provide valuable insights.

## Key Points

1. Understanding the fundamentals of ${topic}
2. Best practices and strategies
3. Common challenges and solutions
4. Future trends and predictions

## Conclusion

${topic} continues to evolve, and staying informed is crucial for success.

---

*This content was generated by AI Studio Pro.*`,

    twitter: `🚀 Excited to share my thoughts on ${topic}!

Here's what you need to know:

✅ Key insight 1
✅ Key insight 2
✅ Key insight 3

What's your take on this? Let me know in the replies! 👇

#${topic.replace(/\s+/g, '')} #AIStudioPro`,

    linkedin: `I've been thinking a lot about ${topic} lately.

In today's fast-paced business environment, understanding ${topic} is more important than ever.

Here are my key takeaways:

📌 First, we need to recognize the importance of...
📌 Second, it's crucial to implement...
📌 Finally, we should focus on...

What strategies have worked for you? I'd love to hear your experiences in the comments.

#${topic.replace(/\s+/g, '')} #ProfessionalDevelopment #AIStudioPro`,

    newsletter: `Hi there!

Welcome to this week's edition of our newsletter.

Today, we're diving deep into ${topic}.

**What's New:**
- Latest developments in the field
- Expert insights and analysis
- Practical tips you can apply today

**Featured Content:**
${topic} has been making waves, and here's why it matters to you...

Until next time!

*Powered by AI Studio Pro*`,

    podcast: `**Podcast Script: ${topic}**

[INTRO - 0:00]
Host: Welcome to another episode! Today we're exploring ${topic}.

[SEGMENT 1 - 2:00]
Host: Let's start with the basics. ${topic} refers to...

[SEGMENT 2 - 10:00]
Host: Now, let's dive deeper into the practical applications...

[SEGMENT 3 - 20:00]
Host: What does the future hold for ${topic}?

[OUTRO - 28:00]
Host: Thanks for tuning in! Don't forget to subscribe.

*Script generated by AI Studio Pro*`,
  };

  const baseContent = templates[platform] || templates.blog;

  // Adjust length
  if (length === 'short') {
    const lines = baseContent.split('\n');
    return lines.slice(0, Math.ceil(lines.length / 2)).join('\n');
  } else if (length === 'long') {
    return (
      baseContent +
      '\n\n## Additional Insights\n\nExpanding on the above points...'
    );
  }

  return baseContent;
}

export default router;
