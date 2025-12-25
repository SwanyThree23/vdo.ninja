import type { Context } from '../server.js';
import { AuthenticationError, NotFoundError } from '../utils/errors.js';
import { pubsub } from './index.js';

const FEATURE_STATUS_CHANGED = 'FEATURE_STATUS_CHANGED';

export const featureResolvers = {
  Query: {
    features: async (_: unknown, { projectId }: { projectId: string }, context: Context) => {
      if (!context.user) {
        throw new AuthenticationError('Not authenticated');
      }

      const project = await context.prisma.project.findUnique({
        where: { id: projectId },
      });

      if (!project || project.userId !== context.user.id) {
        throw new AuthenticationError('Not authorized to view features for this project');
      }

      return context.prisma.feature.findMany({
        where: { projectId },
        orderBy: { createdAt: 'desc' },
      });
    },

    feature: async (_: unknown, { id }: { id: string }, context: Context) => {
      if (!context.user) {
        throw new AuthenticationError('Not authenticated');
      }

      const feature = await context.prisma.feature.findUnique({
        where: { id },
        include: { project: true },
      });

      if (!feature) {
        throw new NotFoundError('Feature not found');
      }

      if (feature.project.userId !== context.user.id) {
        throw new AuthenticationError('Not authorized to view this feature');
      }

      return feature;
    },
  },

  Mutation: {
    createFeature: async (
      _: unknown,
      {
        projectId,
        description,
        priority,
      }: { projectId: string; description: string; priority?: string },
      context: Context
    ) => {
      if (!context.user) {
        throw new AuthenticationError('Not authenticated');
      }

      const project = await context.prisma.project.findUnique({
        where: { id: projectId },
      });

      if (!project) {
        throw new NotFoundError('Project not found');
      }

      if (project.userId !== context.user.id) {
        throw new AuthenticationError('Not authorized to add features to this project');
      }

      const feature = await context.prisma.feature.create({
        data: {
          projectId,
          description,
          priority: priority || 'medium',
        },
      });

      return feature;
    },

    updateFeature: async (
      _: unknown,
      { id, description, priority }: { id: string; description?: string; priority?: string },
      context: Context
    ) => {
      if (!context.user) {
        throw new AuthenticationError('Not authenticated');
      }

      const feature = await context.prisma.feature.findUnique({
        where: { id },
        include: { project: true },
      });

      if (!feature) {
        throw new NotFoundError('Feature not found');
      }

      if (feature.project.userId !== context.user.id) {
        throw new AuthenticationError('Not authorized to update this feature');
      }

      const updatedFeature = await context.prisma.feature.update({
        where: { id },
        data: {
          ...(description !== undefined && { description }),
          ...(priority !== undefined && { priority }),
        },
      });

      return updatedFeature;
    },

    deleteFeature: async (_: unknown, { id }: { id: string }, context: Context) => {
      if (!context.user) {
        throw new AuthenticationError('Not authenticated');
      }

      const feature = await context.prisma.feature.findUnique({
        where: { id },
        include: { project: true },
      });

      if (!feature) {
        throw new NotFoundError('Feature not found');
      }

      if (feature.project.userId !== context.user.id) {
        throw new AuthenticationError('Not authorized to delete this feature');
      }

      await context.prisma.feature.delete({
        where: { id },
      });

      return true;
    },
  },

  Subscription: {
    featureStatusChanged: {
      subscribe: (_: unknown, { projectId }: { projectId: string }) => {
        return pubsub.asyncIterator(`${FEATURE_STATUS_CHANGED}.${projectId}`);
      },
    },
  },

  Feature: {
    project: async (parent: { projectId: string }, _: unknown, context: Context) => {
      return context.prisma.project.findUnique({
        where: { id: parent.projectId },
      });
    },

    builds: async (parent: { id: string }, _: unknown, context: Context) => {
      return context.prisma.build.findMany({
        where: { featureId: parent.id },
        orderBy: { createdAt: 'desc' },
      });
    },
  },
};

// Helper function to publish feature status changes
export async function publishFeatureStatusChange(
  prisma: Context['prisma'],
  featureId: string
): Promise<void> {
  const feature = await prisma.feature.findUnique({
    where: { id: featureId },
  });

  if (feature) {
    pubsub.publish(`${FEATURE_STATUS_CHANGED}.${feature.projectId}`, {
      featureStatusChanged: feature,
    });
  }
}
