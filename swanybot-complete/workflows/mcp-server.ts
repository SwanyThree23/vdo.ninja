/**
 * SwanyBot MCP Server
 * Model Context Protocol server for workflow automation
 */

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import axios from 'axios';

const AI_ENGINE_URL = process.env.AI_ENGINE_URL || 'http://localhost:8000';

// Tool definitions
const tools = [
  {
    name: 'execute_workflow',
    description: 'Execute a predefined workflow with given data',
    inputSchema: {
      type: 'object' as const,
      properties: {
        workflow_id: {
          type: 'string',
          description: 'The ID of the workflow to execute',
        },
        data: {
          type: 'object',
          description: 'Input data for the workflow',
        },
      },
      required: ['workflow_id'],
    },
  },
  {
    name: 'query_knowledge',
    description: 'Query the NotebookLM knowledge base for relevant context',
    inputSchema: {
      type: 'object' as const,
      properties: {
        query: {
          type: 'string',
          description: 'The search query',
        },
      },
      required: ['query'],
    },
  },
  {
    name: 'build_feature',
    description: 'Build a feature using AI code generation',
    inputSchema: {
      type: 'object' as const,
      properties: {
        spec: {
          type: 'string',
          description: 'The feature specification',
        },
        mode: {
          type: 'string',
          enum: ['yolo', 'extended', 'multi-agent'],
          description: 'Build mode',
        },
      },
      required: ['spec'],
    },
  },
];

// Create MCP server
const server = new Server(
  {
    name: 'swanybot-mcp',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// Handle list tools request
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return { tools };
});

// Handle tool calls
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  console.log(`Executing tool: ${name}`, args);

  try {
    switch (name) {
      case 'execute_workflow': {
        const { workflow_id, data } = args as { workflow_id: string; data?: Record<string, unknown> };

        const response = await axios.post(`${AI_ENGINE_URL}/wisprflow/execute`, {
          workflow_id,
          inputs: data || {},
        });

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(response.data, null, 2),
            },
          ],
        };
      }

      case 'query_knowledge': {
        const { query } = args as { query: string };

        const response = await axios.post(`${AI_ENGINE_URL}/notebook-query`, {
          query,
        });

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(response.data, null, 2),
            },
          ],
        };
      }

      case 'build_feature': {
        const { spec, mode = 'yolo' } = args as { spec: string; mode?: string };

        const response = await axios.post(`${AI_ENGINE_URL}/build`, {
          spec,
          mode,
        });

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(response.data, null, 2),
            },
          ],
        };
      }

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error(`Tool error (${name}):`, errorMessage);

    return {
      content: [
        {
          type: 'text',
          text: `Error executing ${name}: ${errorMessage}`,
        },
      ],
      isError: true,
    };
  }
});

// Start the server
async function main() {
  console.log('Starting SwanyBot MCP Server...');

  const transport = new StdioServerTransport();
  await server.connect(transport);

  console.log('SwanyBot MCP Server running');
}

main().catch((error) => {
  console.error('Server error:', error);
  process.exit(1);
});
