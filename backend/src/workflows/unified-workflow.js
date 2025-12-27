import { SuperAgent } from '../agents/super-agent.js';
import { SupabaseOps } from '../database/supabase.js';
import { SheetsAnalytics } from '../services/sheets-analytics.js';
import { NotebookLMService } from '../services/notebooklm.js';
import { LLMLinguaOptimizer } from '../services/llmlingua.js';
import { WisprflowSTT } from '../services/wisprflow-stt.js';

/**
 * Execute complete post-stream workflow
 * Processes stream data through all AI services and generates insights
 */
export async function executePostStreamWorkflow(streamId) {
  const agent = new SuperAgent();
  const sheets = new SheetsAnalytics();
  const notebook = new NotebookLMService();
  const optimizer = new LLMLinguaOptimizer();

  console.log(`Starting post-stream workflow for stream ${streamId}`);

  try {
    // 1. Get stream data from Supabase
    const { data: stream, error: streamError } = await SupabaseOps.getStream(streamId);
    if (streamError) throw new Error(`Failed to get stream: ${streamError.message}`);

    // 2. Get chat messages
    const { data: chatMessages } = await SupabaseOps.getChatMessages(streamId, 10000);

    // 3. Compress large context for AI processing
    const compressed = await optimizer.compressStreamContext({
      stream,
      chatMessages: chatMessages || []
    });

    // 4. Generate AI insights with Claude
    const insights = await agent.generateStreamInsights(streamId);

    // 5. Log metrics to Google Sheets
    await sheets.logStreamMetrics(streamId, {
      viewers: stream.peak_viewers || 0,
      revenue: stream.revenue || 0,
      chatMessages: chatMessages?.length || 0,
      highlights: stream.highlights_count || 0,
      peakViewers: stream.peak_viewers || 0,
      avgWatchTime: stream.avg_watch_time || 0
    });

    // 6. Store in NotebookLM for long-term knowledge
    const notebookResult = await notebook.createStreamNotebook(streamId, {
      transcript: compressed.result || '',
      chatLogs: chatMessages || [],
      metrics: {
        viewers: stream.peak_viewers,
        duration: stream.duration,
        engagement: stream.engagement_score
      }
    });

    // 7. Execute N8N post-processing automation
    await agent.executeAutomation('post-stream-cleanup', {
      streamId,
      insights
    });

    // 8. Store results
    await SupabaseOps.storeAgentResult('post-stream-workflow', {
      streamId,
      insights,
      notebookId: notebookResult.notebook?.id,
      processedAt: new Date().toISOString()
    });

    console.log(`Post-stream workflow completed for stream ${streamId}`);

    return {
      success: true,
      streamId,
      insights,
      notebookId: notebookResult.notebook?.id
    };

  } catch (error) {
    console.error(`Post-stream workflow failed for stream ${streamId}:`, error);
    return {
      success: false,
      streamId,
      error: error.message
    };
  }
}

/**
 * Real-time stream processing workflow
 * Handles live transcription, moderation, and analytics
 */
export async function executeRealTimeWorkflow(streamId, audioStream) {
  const agent = new SuperAgent();
  const stt = new WisprflowSTT();
  const sheets = new SheetsAnalytics();

  console.log(`Starting real-time workflow for stream ${streamId}`);

  // Start live transcription
  await stt.startLiveTranscription(audioStream, {
    language: 'en',
    diarization: true
  });

  // Handle transcripts
  stt.on('transcript', async (transcript) => {
    // Store transcript
    await SupabaseOps.storeAgentResult('live-transcript', {
      streamId,
      ...transcript
    });

    // Check for voice commands
    if (transcript.isFinal && transcript.text.toLowerCase().includes('scene')) {
      await agent.executeAutomation('scene-switch', {
        streamId,
        command: transcript.text
      });
    }
  });

  // Handle final transcripts for highlight detection
  stt.on('final', async (transcript) => {
    // Check for potential highlights based on audio levels, chat activity, etc.
    const highlightScore = await detectHighlightMoment(streamId, transcript);
    if (highlightScore > 0.7) {
      await SupabaseOps.storeAgentResult('highlight-marker', {
        streamId,
        timestamp: transcript.timestamp,
        score: highlightScore,
        context: transcript.text
      });
    }
  });

  return {
    stt,
    stop: () => {
      stt.stop();
      console.log(`Real-time workflow stopped for stream ${streamId}`);
    }
  };
}

/**
 * Content generation workflow
 * Creates social media content from stream data
 */
export async function executeContentGenerationWorkflow(streamId) {
  const agent = new SuperAgent();
  const notebook = new NotebookLMService();

  console.log(`Starting content generation for stream ${streamId}`);

  // Get stream data
  const { data: stream } = await SupabaseOps.getStream(streamId);

  // Generate report from notebook
  const report = await notebook.generateStreamReport(streamId);

  // Generate content for each platform
  const platforms = ['twitter', 'youtube', 'tiktok', 'instagram'];
  const content = {};

  for (const platform of platforms) {
    content[platform] = await agent.generateSocialContent({
      title: stream.title,
      description: stream.description,
      highlights: report.highlights
    }, platform);
  }

  // Store generated content
  await SupabaseOps.storeAgentResult('generated-content', {
    streamId,
    content,
    generatedAt: new Date().toISOString()
  });

  return content;
}

/**
 * Analytics aggregation workflow
 * Combines data from multiple sources for comprehensive analytics
 */
export async function executeAnalyticsWorkflow(dateRange) {
  const sheets = new SheetsAnalytics();
  const notebook = new NotebookLMService();

  console.log(`Starting analytics workflow for date range: ${JSON.stringify(dateRange)}`);

  // Get weekly summary from sheets
  const summary = await sheets.getWeeklySummary();

  // Get all stream IDs for the period
  const { data: streams } = await SupabaseOps.queryUserStreams(null);
  const streamIds = streams
    ?.filter(s => {
      const date = new Date(s.created_at);
      return date >= new Date(dateRange.start) && date <= new Date(dateRange.end);
    })
    .map(s => s.id) || [];

  // Create content calendar based on insights
  const contentCalendar = await notebook.createContentCalendar(streamIds);

  return {
    summary,
    streamCount: streamIds.length,
    contentCalendar,
    generatedAt: new Date().toISOString()
  };
}

/**
 * Chat moderation workflow
 * Real-time chat moderation with AI
 */
export async function executeModerationWorkflow(streamId, message) {
  const agent = new SuperAgent();

  // Moderate content
  const result = await agent.moderateContent(message.content);

  // Store moderation result
  await SupabaseOps.storeAgentResult('moderation', {
    streamId,
    messageId: message.id,
    username: message.username,
    result,
    processedAt: new Date().toISOString()
  });

  // Take action if content is not safe
  if (!result.isSafe) {
    await agent.executeAutomation('moderation-action', {
      streamId,
      messageId: message.id,
      action: result.category === 'spam' ? 'delete' : 'timeout',
      reason: result.reason
    });
  }

  return result;
}

/**
 * Helper function to detect highlight moments
 */
async function detectHighlightMoment(streamId, transcript) {
  // Get recent analytics events
  const { data: events } = await SupabaseOps.getStreamAnalytics(streamId);

  // Simple scoring based on:
  // - Chat activity spike
  // - Keywords in transcript
  // - Audio level (if available)

  const recentEvents = events?.slice(-10) || [];
  const chatActivity = recentEvents.filter(e => e.event_type === 'chat').length;

  const highlightKeywords = [
    'wow', 'amazing', 'incredible', 'omg', 'no way',
    'clutch', 'win', 'victory', 'epic', 'insane'
  ];

  const hasHighlightKeyword = highlightKeywords.some(
    kw => transcript.text.toLowerCase().includes(kw)
  );

  let score = 0;
  score += Math.min(chatActivity / 10, 0.3);
  score += hasHighlightKeyword ? 0.4 : 0;
  score += transcript.confidence > 0.9 ? 0.1 : 0;

  return Math.min(score, 1);
}

export default {
  executePostStreamWorkflow,
  executeRealTimeWorkflow,
  executeContentGenerationWorkflow,
  executeAnalyticsWorkflow,
  executeModerationWorkflow
};
