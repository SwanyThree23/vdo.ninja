import { mcpManager } from '../mcp/integrations.js';

export class NotebookLMService {
  constructor() {
    this.notebooks = new Map();
  }

  async createStreamNotebook(streamId, streamData) {
    const notebook = mcpManager.getClient('notebookLM');

    // Create notebook
    const nb = await notebook.callTool('create_notebook', {
      title: `Stream ${streamId} Knowledge Base`,
      description: 'Comprehensive stream analytics and insights'
    });

    this.notebooks.set(streamId, nb.id);

    // Add stream transcript
    await notebook.callTool('add_source', {
      notebookId: nb.id,
      title: 'Stream Transcript',
      content: streamData.transcript,
      type: 'text'
    });

    // Add chat logs
    await notebook.callTool('add_source', {
      notebookId: nb.id,
      title: 'Chat Analysis',
      content: JSON.stringify(streamData.chatLogs),
      type: 'json'
    });

    // Add metrics
    if (streamData.metrics) {
      await notebook.callTool('add_source', {
        notebookId: nb.id,
        title: 'Stream Metrics',
        content: JSON.stringify(streamData.metrics),
        type: 'json'
      });
    }

    // Generate insights
    const insights = await notebook.callTool('generate_summary', {
      notebookId: nb.id
    });

    return { notebook: nb, insights };
  }

  async queryNotebook(notebookId, question) {
    const notebook = mcpManager.getClient('notebookLM');

    return await notebook.callTool('ask_question', {
      notebookId,
      question
    });
  }

  async getNotebookInsights(notebookId) {
    const notebook = mcpManager.getClient('notebookLM');

    return await notebook.callTool('get_insights', {
      notebookId
    });
  }

  async addSourceToNotebook(notebookId, source) {
    const notebook = mcpManager.getClient('notebookLM');

    return await notebook.callTool('add_source', {
      notebookId,
      title: source.title,
      content: source.content,
      type: source.type || 'text'
    });
  }

  async generateStreamReport(streamId) {
    const notebookId = this.notebooks.get(streamId);
    if (!notebookId) {
      throw new Error(`Notebook not found for stream ${streamId}`);
    }

    const notebook = mcpManager.getClient('notebookLM');

    // Generate comprehensive report
    const questions = [
      'What were the key highlights of this stream?',
      'What topics generated the most engagement?',
      'What was the overall sentiment of the chat?',
      'What recommendations would you make for future streams?'
    ];

    const answers = await Promise.all(
      questions.map(q => notebook.callTool('ask_question', {
        notebookId,
        question: q
      }))
    );

    return {
      streamId,
      notebookId,
      highlights: answers[0],
      engagement: answers[1],
      sentiment: answers[2],
      recommendations: answers[3],
      generatedAt: new Date().toISOString()
    };
  }

  async createContentCalendar(streamIds) {
    const notebook = mcpManager.getClient('notebookLM');

    // Create a master notebook for content planning
    const masterNb = await notebook.callTool('create_notebook', {
      title: 'Content Calendar',
      description: 'Multi-stream content planning and insights'
    });

    // Add insights from each stream notebook
    for (const streamId of streamIds) {
      const streamNotebookId = this.notebooks.get(streamId);
      if (streamNotebookId) {
        const insights = await this.getNotebookInsights(streamNotebookId);
        await notebook.callTool('add_source', {
          notebookId: masterNb.id,
          title: `Stream ${streamId} Insights`,
          content: JSON.stringify(insights),
          type: 'json'
        });
      }
    }

    // Generate content calendar recommendations
    return await notebook.callTool('ask_question', {
      notebookId: masterNb.id,
      question: 'Based on all stream insights, what content should be planned for the next week? Include optimal streaming times, topic suggestions, and engagement strategies.'
    });
  }

  getNotebookId(streamId) {
    return this.notebooks.get(streamId);
  }
}

export default NotebookLMService;
