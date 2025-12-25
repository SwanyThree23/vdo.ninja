import type { PrismaClient } from '@prisma/client';
import { updateBuildStatus, addBuildLog } from '../resolvers/build.js';

const AI_ENGINE_URL = process.env.AI_ENGINE_URL || 'http://localhost:8000';

interface BuildRequest {
  build_id: string;
  description: string;
  mode: string;
}

interface BuildResponse {
  success: boolean;
  build_id: string;
  code?: string;
  error?: string;
  tokens_used?: number;
  duration?: number;
}

export async function triggerAIBuild(
  buildId: string,
  description: string,
  mode: string,
  prisma: PrismaClient
): Promise<void> {
  const startTime = Date.now();

  try {
    // Update status to building
    await updateBuildStatus(prisma, buildId, 'building');
    await addBuildLog(prisma, buildId, 'info', 'Connecting to AI engine...');

    const request: BuildRequest = {
      build_id: buildId,
      description,
      mode: mode.replace(/_/g, '-'),
    };

    // Call AI engine
    const response = await fetch(`${AI_ENGINE_URL}/api/build`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      throw new Error(`AI engine responded with status ${response.status}`);
    }

    const result: BuildResponse = await response.json();
    const duration = Date.now() - startTime;

    if (result.success && result.code) {
      await addBuildLog(prisma, buildId, 'info', 'Code generation completed successfully');
      await updateBuildStatus(prisma, buildId, 'completed', {
        code: result.code,
        duration,
        tokensUsed: result.tokens_used,
      });
    } else {
      await addBuildLog(prisma, buildId, 'error', result.error || 'Build failed');
      await updateBuildStatus(prisma, buildId, 'failed', {
        error: result.error || 'Unknown error occurred',
        duration,
        tokensUsed: result.tokens_used,
      });
    }
  } catch (error) {
    const duration = Date.now() - startTime;
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';

    await addBuildLog(prisma, buildId, 'error', `Build failed: ${errorMessage}`);
    await updateBuildStatus(prisma, buildId, 'failed', {
      error: errorMessage,
      duration,
    });
  }
}

export async function checkAIEngineHealth(): Promise<boolean> {
  try {
    const response = await fetch(`${AI_ENGINE_URL}/health`);
    return response.ok;
  } catch {
    return false;
  }
}
