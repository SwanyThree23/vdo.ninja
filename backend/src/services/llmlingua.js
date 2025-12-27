import { mcpManager } from '../mcp/integrations.js';

export class LLMLinguaOptimizer {
  constructor() {
    this.defaultRatio = 0.5;
    this.cache = new Map();
  }

  async optimizePrompt(prompt, options = {}) {
    const llmlingua = mcpManager.getClient('llmlingua');

    const config = {
      text: prompt,
      ratio: options.targetRatio || this.defaultRatio,
      preserveKeywords: options.preserveKeywords !== false,
      method: options.method || 'selective'
    };

    const result = await llmlingua.callTool('compress_prompt', config);

    return {
      original: prompt,
      compressed: result.compressed,
      ratio: result.actualRatio,
      tokensSaved: result.tokensSaved,
      originalTokens: result.originalTokens,
      compressedTokens: result.compressedTokens
    };
  }

  async compressStreamContext(streamData, options = {}) {
    const llmlingua = mcpManager.getClient('llmlingua');

    // Convert stream data to string if needed
    const text = typeof streamData === 'string'
      ? streamData
      : JSON.stringify(streamData);

    // Check cache
    const cacheKey = this.getCacheKey(text, options);
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey);
    }

    const result = await llmlingua.callTool('compress_context', {
      text,
      ratio: options.ratio || this.defaultRatio,
      method: options.method || 'selective',
      preserveStructure: options.preserveStructure !== false
    });

    // Cache the result
    this.cache.set(cacheKey, result);

    return result;
  }

  async optimizeTokens(messages, maxTokens) {
    const llmlingua = mcpManager.getClient('llmlingua');

    return await llmlingua.callTool('optimize_tokens', {
      messages,
      targetTokens: maxTokens,
      preserveRecent: true,
      preserveSystem: true
    });
  }

  async batchCompress(texts, options = {}) {
    const llmlingua = mcpManager.getClient('llmlingua');

    const results = await Promise.all(
      texts.map(text => llmlingua.callTool('compress_context', {
        text,
        ratio: options.ratio || this.defaultRatio,
        method: options.method || 'selective'
      }))
    );

    return {
      compressed: results.map(r => r.compressed),
      totalTokensSaved: results.reduce((sum, r) => sum + (r.tokensSaved || 0), 0),
      avgRatio: results.reduce((sum, r) => sum + (r.actualRatio || 0), 0) / results.length
    };
  }

  async compressConversation(messages, options = {}) {
    const llmlingua = mcpManager.getClient('llmlingua');

    // Keep system messages and recent messages intact
    const systemMessages = messages.filter(m => m.role === 'system');
    const recentMessages = messages.slice(-3);
    const middleMessages = messages.slice(
      systemMessages.length,
      messages.length - 3
    );

    // Only compress middle messages
    if (middleMessages.length === 0) {
      return messages;
    }

    const compressedMiddle = await Promise.all(
      middleMessages.map(async (msg) => {
        const result = await llmlingua.callTool('compress_prompt', {
          text: msg.content,
          ratio: options.ratio || 0.6,
          preserveKeywords: true
        });
        return {
          ...msg,
          content: result.compressed
        };
      })
    );

    return [...systemMessages, ...compressedMiddle, ...recentMessages];
  }

  getCacheKey(text, options) {
    const optionsKey = JSON.stringify(options);
    return `${text.substring(0, 100)}_${optionsKey}`;
  }

  clearCache() {
    this.cache.clear();
  }

  setDefaultRatio(ratio) {
    this.defaultRatio = Math.max(0.1, Math.min(0.9, ratio));
  }

  async getCompressionStats(text) {
    const llmlingua = mcpManager.getClient('llmlingua');

    // Test different compression ratios
    const ratios = [0.3, 0.5, 0.7];
    const stats = await Promise.all(
      ratios.map(async (ratio) => {
        const result = await llmlingua.callTool('compress_context', {
          text,
          ratio,
          method: 'selective'
        });
        return {
          targetRatio: ratio,
          actualRatio: result.actualRatio,
          tokensSaved: result.tokensSaved,
          qualityScore: result.qualityScore || null
        };
      })
    );

    return {
      originalLength: text.length,
      stats,
      recommendedRatio: stats.find(s => s.qualityScore >= 0.8)?.targetRatio || 0.5
    };
  }
}

export default LLMLinguaOptimizer;
