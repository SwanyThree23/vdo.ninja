import type { Context } from '../server.js';
import { AuthenticationError, NotFoundError, ForbiddenError } from '../utils/errors.js';
import { pubsub } from './index.js';
import { publishFeatureStatusChange } from './feature.js';
import { triggerAIBuild } from '../services/aiClient.js';

const BUILD_STATUS_CHANGED = 'BUILD_STATUS_CHANGED';
const BUILD_LOG_ADDED = 'BUILD_LOG_ADDED';

export const buildResolvers = {
  Query: {
    builds: async (_: unknown, { featureId }: { featureId: string }, context: Context) => {
      if (!context.user) {
        throw new AuthenticationError('Not authenticated');
      }

      const feature = await context.prisma.feature.findUnique({
        where: { id: featureId },
        include: { project: true },
      });

      if (!feature || feature.project.userId !== context.user.id) {
        throw new AuthenticationError('Not authorized to view builds for this feature');
      }

      return context.prisma.build.findMany({
        where: { featureId },
        orderBy: { createdAt: 'desc' },
      });
    },

    build: async (_: unknown, { id }: { id: string }, context: Context) => {
      if (!context.user) {
        throw new AuthenticationError('Not authenticated');
      }

      const build = await context.prisma.build.findUnique({
        where: { id },
        include: {
          feature: {
            include: { project: true },
          },
        },
      });

      if (!build) {
        throw new NotFoundError('Build not found');
      }

      if (build.feature.project.userId !== context.user.id) {
        throw new AuthenticationError('Not authorized to view this build');
      }

      return build;
    },

    buildLogs: async (_: unknown, { buildId }: { buildId: string }, context: Context) => {
      if (!context.user) {
        throw new AuthenticationError('Not authenticated');
      }

      const build = await context.prisma.build.findUnique({
        where: { id: buildId },
        include: {
          feature: {
            include: { project: true },
          },
        },
      });

      if (!build || build.feature.project.userId !== context.user.id) {
        throw new AuthenticationError('Not authorized to view logs for this build');
      }

      return context.prisma.buildLog.findMany({
        where: { buildId },
        orderBy: { createdAt: 'asc' },
      });
    },
  },

  Mutation: {
    triggerBuild: async (
      _: unknown,
      { featureId, mode }: { featureId: string; mode: string },
      context: Context
    ) => {
      if (!context.user) {
        throw new AuthenticationError('Not authenticated');
      }

      const feature = await context.prisma.feature.findUnique({
        where: { id: featureId },
        include: { project: true },
      });

      if (!feature) {
        throw new NotFoundError('Feature not found');
      }

      if (feature.project.userId !== context.user.id) {
        throw new AuthenticationError('Not authorized to trigger builds for this feature');
      }

      // Check user credits
      const user = await context.prisma.user.findUnique({
        where: { id: context.user.id },
      });

      if (!user || user.credits <= 0) {
        throw new ForbiddenError('Insufficient credits to trigger build');
      }

      // Create build record
      const build = await context.prisma.build.create({
        data: {
          featureId,
          mode: mode.replace(/_/g, '-'),
          status: 'queued',
        },
      });

      // Add initial log
      await context.prisma.buildLog.create({
        data: {
          buildId: build.id,
          level: 'info',
          message: `Build queued for ${mode} mode`,
        },
      });

      // Update feature status
      await context.prisma.feature.update({
        where: { id: featureId },
        data: { status: 'processing' },
      });

      // Deduct credit
      await context.prisma.user.update({
        where: { id: context.user.id },
        data: { credits: { decrement: 1 } },
      });

      // Trigger async AI build
      triggerAIBuild(build.id, feature.description, mode, context.prisma);

      // Publish status change
      pubsub.publish(`${BUILD_STATUS_CHANGED}.${featureId}`, {
        buildStatusChanged: build,
      });

      await publishFeatureStatusChange(context.prisma, featureId);

      return {
        build,
        success: true,
        message: 'Build queued successfully',
      };
    },

    cancelBuild: async (_: unknown, { id }: { id: string }, context: Context) => {
      if (!context.user) {
        throw new AuthenticationError('Not authenticated');
      }

      const build = await context.prisma.build.findUnique({
        where: { id },
        include: {
          feature: {
            include: { project: true },
          },
        },
      });

      if (!build) {
        throw new NotFoundError('Build not found');
      }

      if (build.feature.project.userId !== context.user.id) {
        throw new AuthenticationError('Not authorized to cancel this build');
      }

      if (!['queued', 'building'].includes(build.status)) {
        throw new ForbiddenError('Cannot cancel build that is not in progress');
      }

      const updatedBuild = await context.prisma.build.update({
        where: { id },
        data: {
          status: 'cancelled',
          completedAt: new Date(),
        },
      });

      await context.prisma.buildLog.create({
        data: {
          buildId: id,
          level: 'warning',
          message: 'Build cancelled by user',
        },
      });

      pubsub.publish(`${BUILD_STATUS_CHANGED}.${build.featureId}`, {
        buildStatusChanged: updatedBuild,
      });

      return true;
    },

    retryBuild: async (_: unknown, { id }: { id: string }, context: Context) => {
      if (!context.user) {
        throw new AuthenticationError('Not authenticated');
      }

      const build = await context.prisma.build.findUnique({
        where: { id },
        include: {
          feature: {
            include: { project: true },
          },
        },
      });

      if (!build) {
        throw new NotFoundError('Build not found');
      }

      if (build.feature.project.userId !== context.user.id) {
        throw new AuthenticationError('Not authorized to retry this build');
      }

      // Check user credits
      const user = await context.prisma.user.findUnique({
        where: { id: context.user.id },
      });

      if (!user || user.credits <= 0) {
        throw new ForbiddenError('Insufficient credits to retry build');
      }

      // Create new build record
      const newBuild = await context.prisma.build.create({
        data: {
          featureId: build.featureId,
          mode: build.mode,
          status: 'queued',
          model: build.model,
        },
      });

      await context.prisma.buildLog.create({
        data: {
          buildId: newBuild.id,
          level: 'info',
          message: `Build retry queued (original build: ${id})`,
        },
      });

      // Deduct credit
      await context.prisma.user.update({
        where: { id: context.user.id },
        data: { credits: { decrement: 1 } },
      });

      // Trigger async AI build
      triggerAIBuild(newBuild.id, build.feature.description, build.mode, context.prisma);

      pubsub.publish(`${BUILD_STATUS_CHANGED}.${build.featureId}`, {
        buildStatusChanged: newBuild,
      });

      return {
        build: newBuild,
        success: true,
        message: 'Build retry queued successfully',
      };
    },
  },

  Subscription: {
    buildStatusChanged: {
      subscribe: (_: unknown, { featureId }: { featureId: string }) => {
        return pubsub.asyncIterator(`${BUILD_STATUS_CHANGED}.${featureId}`);
      },
    },

    buildLogAdded: {
      subscribe: (_: unknown, { buildId }: { buildId: string }) => {
        return pubsub.asyncIterator(`${BUILD_LOG_ADDED}.${buildId}`);
      },
    },
  },

  Build: {
    feature: async (parent: { featureId: string }, _: unknown, context: Context) => {
      return context.prisma.feature.findUnique({
        where: { id: parent.featureId },
      });
    },

    logs: async (parent: { id: string }, _: unknown, context: Context) => {
      return context.prisma.buildLog.findMany({
        where: { buildId: parent.id },
        orderBy: { createdAt: 'asc' },
      });
    },
  },
};

// Helper function to update build status and publish
export async function updateBuildStatus(
  prisma: Context['prisma'],
  buildId: string,
  status: string,
  data?: { code?: string; error?: string; duration?: number; tokensUsed?: number }
): Promise<void> {
  const build = await prisma.build.update({
    where: { id: buildId },
    data: {
      status,
      ...(status === 'completed' || status === 'failed' ? { completedAt: new Date() } : {}),
      ...data,
    },
  });

  pubsub.publish(`${BUILD_STATUS_CHANGED}.${build.featureId}`, {
    buildStatusChanged: build,
  });

  // Update feature status if all builds are done
  const pendingBuilds = await prisma.build.count({
    where: {
      featureId: build.featureId,
      status: { in: ['queued', 'building'] },
    },
  });

  if (pendingBuilds === 0) {
    const failedBuilds = await prisma.build.count({
      where: {
        featureId: build.featureId,
        status: 'failed',
      },
    });

    const featureStatus = failedBuilds > 0 ? 'failed' : 'completed';

    await prisma.feature.update({
      where: { id: build.featureId },
      data: { status: featureStatus },
    });

    await publishFeatureStatusChange(prisma, build.featureId);
  }
}

// Helper function to add build log and publish
export async function addBuildLog(
  prisma: Context['prisma'],
  buildId: string,
  level: string,
  message: string,
  metadata?: Record<string, unknown>
): Promise<void> {
  const log = await prisma.buildLog.create({
    data: {
      buildId,
      level,
      message,
      metadata: metadata || undefined,
    },
  });

  pubsub.publish(`${BUILD_LOG_ADDED}.${buildId}`, {
    buildLogAdded: log,
  });
}
