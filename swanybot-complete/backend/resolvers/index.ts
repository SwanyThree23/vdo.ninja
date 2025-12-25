/**
 * SwanyBot Complete - GraphQL Resolvers
 * Implementation of GraphQL operations
 */

import { PrismaClient } from '@prisma/client';
import axios from 'axios';

const prisma = new PrismaClient();

// AI Engine URL
const AI_ENGINE_URL = process.env.AI_ENGINE_URL || 'http://ai-engine:8000';

// Helper to call AI engine
async function callAIEngine(endpoint: string, data: Record<string, unknown>) {
  try {
    const response = await axios.post(`${AI_ENGINE_URL}${endpoint}`, data);
    return response.data;
  } catch (error) {
    console.error(`AI Engine error (${endpoint}):`, error);
    throw new Error(`AI Engine request failed: ${endpoint}`);
  }
}

export const resolvers = {
  Query: {
    // Build queries
    builds: async () => {
      return prisma.build.findMany({
        orderBy: { createdAt: 'desc' }
      });
    },

    build: async (_: unknown, { id }: { id: string }) => {
      return prisma.build.findUnique({ where: { id } });
    },

    // Workflow queries
    workflows: async () => {
      return prisma.workflow.findMany();
    },

    workflow: async (_: unknown, { id }: { id: string }) => {
      return prisma.workflow.findUnique({ where: { id } });
    },

    // Wisprflow queries
    wisprflowWorkflows: async () => {
      const response = await callAIEngine('/wisprflow/workflows', {});
      return response.workflows || [];
    },

    wisprflowExecutions: async () => {
      return prisma.wisprflowExecution.findMany({
        orderBy: { createdAt: 'desc' }
      });
    },

    // Notebook queries
    notebooks: async () => {
      return prisma.notebook.findMany();
    },

    notebook: async (_: unknown, { id }: { id: string }) => {
      return prisma.notebook.findUnique({ where: { id } });
    },
  },

  Mutation: {
    // Build feature
    buildFeature: async (_: unknown, { input }: { input: { description: string; mode: string } }) => {
      console.log('Building feature:', input.description);

      // Create build record
      const build = await prisma.build.create({
        data: {
          description: input.description,
          mode: input.mode,
          status: 'IN_PROGRESS',
          code: {},
        },
      });

      try {
        // Call AI engine
        const result = await callAIEngine('/build', {
          spec: input.description,
          mode: input.mode.toLowerCase(),
        });

        // Update build with result
        const updated = await prisma.build.update({
          where: { id: build.id },
          data: {
            code: result.code || result,
            status: 'COMPLETED',
          },
        });

        return updated;
      } catch (error) {
        // Update build with error
        await prisma.build.update({
          where: { id: build.id },
          data: { status: 'FAILED' },
        });
        throw error;
      }
    },

    // Create workflow
    createWorkflow: async (_: unknown, { input }: { input: { name: string; description: string } }) => {
      console.log('Creating workflow:', input.name);

      // Call AI engine to generate workflow
      const result = await callAIEngine('/generate', {
        spec: input.description,
        type: 'workflow',
        mode: 'yolo',
      });

      // Save workflow
      const workflow = await prisma.workflow.create({
        data: {
          name: input.name,
          nodes: result.result || {},
          status: 'created',
        },
      });

      return workflow;
    },

    // Create Wisprflow workflow
    createWisprflowWorkflow: async (_: unknown, { input }: { input: { name: string; steps: unknown } }) => {
      console.log('Creating Wisprflow workflow:', input.name);

      const result = await callAIEngine('/wisprflow/workflows', {
        name: input.name,
        steps: input.steps,
      });

      return {
        id: result.workflow?.id || 'wf_new',
        name: input.name,
        steps: input.steps,
        status: 'created',
      };
    },

    // Execute Wisprflow
    executeWisprflow: async (_: unknown, { workflowId, inputs }: { workflowId: string; inputs: unknown }) => {
      console.log('Executing Wisprflow:', workflowId);

      const result = await callAIEngine('/wisprflow/execute', {
        workflow_id: workflowId,
        inputs: inputs || {},
      });

      // Save execution record
      const execution = await prisma.wisprflowExecution.create({
        data: {
          workflowId,
          status: result.execution?.status || 'completed',
          result: result.execution?.result || {},
        },
      });

      return execution;
    },

    // Create notebook
    createNotebook: async (_: unknown, { input }: { input: { sources: string[] } }) => {
      console.log('Creating notebook with sources:', input.sources.length);

      const result = await callAIEngine('/notebook-create', {
        sources: input.sources,
      });

      const notebook = await prisma.notebook.create({
        data: {
          sources: input.sources,
          status: result.notebook?.status || 'created',
        },
      });

      return notebook;
    },

    // Query notebook
    queryNotebook: async (_: unknown, { query }: { query: string }) => {
      console.log('Querying notebooks:', query);

      const result = await callAIEngine('/notebook-query', { query });
      return result.result || null;
    },

    // Generate theme
    generateTheme: async (_: unknown, { input }: { input: { brand: string } }) => {
      console.log('Generating theme for:', input.brand);

      const result = await callAIEngine('/generate-theme', {
        brand: input.brand,
      });

      return result.theme || {
        name: 'Generated Theme',
        colors: {},
        typography: {},
        spacing: {},
        borderRadius: {},
        shadows: {},
      };
    },

    // Generate component
    generateComponent: async (_: unknown, { input }: { input: { spec: string; type: string } }) => {
      console.log('Generating component:', input.type);

      const result = await callAIEngine('/generate-component', {
        spec: input.spec,
        type: input.type.toLowerCase(),
      });

      return {
        type: input.type,
        code: result.component?.code || '',
        types: result.component?.types || '',
        usage: result.component?.usage || '',
      };
    },

    // Deploy feature
    deployFeature: async (_: unknown, { buildId }: { buildId: string }) => {
      console.log('Deploying build:', buildId);

      const build = await prisma.build.findUnique({ where: { id: buildId } });

      if (!build) {
        return {
          success: false,
          url: null,
          error: 'Build not found',
        };
      }

      if (build.status !== 'COMPLETED') {
        return {
          success: false,
          url: null,
          error: 'Build is not completed',
        };
      }

      // Simulate deployment (in production, this would deploy to a preview environment)
      const previewUrl = `https://preview-${buildId}.swanybot.dev`;

      return {
        success: true,
        url: previewUrl,
        error: null,
      };
    },
  },
};
