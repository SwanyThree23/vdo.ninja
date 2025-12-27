import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

export const SupabaseOps = {
  // Real-time stream updates
  subscribeToStreams: (callback) => {
    return supabase
      .channel('streams')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'streams'
      }, callback)
      .subscribe();
  },

  // Store AI agent results
  storeAgentResult: async (agentType, result) => {
    return await supabase
      .from('ai_agent_results')
      .insert({
        agent_type: agentType,
        result,
        created_at: new Date()
      });
  },

  // Query with RLS
  queryUserStreams: async (userId) => {
    return await supabase
      .from('streams')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
  },

  // Get single stream by ID
  getStream: async (streamId) => {
    return await supabase
      .from('streams')
      .select('*')
      .eq('id', streamId)
      .single();
  },

  // Update stream status
  updateStreamStatus: async (streamId, status) => {
    return await supabase
      .from('streams')
      .update({ status, updated_at: new Date() })
      .eq('id', streamId);
  },

  // Storage for clips
  uploadClip: async (file, path) => {
    return await supabase.storage
      .from('clips')
      .upload(path, file);
  },

  // Get clip URL
  getClipUrl: (path) => {
    return supabase.storage
      .from('clips')
      .getPublicUrl(path);
  },

  // Store chat message
  storeChatMessage: async (streamId, message) => {
    return await supabase
      .from('chat_messages')
      .insert({
        stream_id: streamId,
        platform: message.platform,
        username: message.username,
        content: message.content,
        timestamp: message.timestamp,
        metadata: message.metadata || {}
      });
  },

  // Get chat messages for stream
  getChatMessages: async (streamId, limit = 100) => {
    return await supabase
      .from('chat_messages')
      .select('*')
      .eq('stream_id', streamId)
      .order('timestamp', { ascending: false })
      .limit(limit);
  },

  // Store analytics event
  storeAnalyticsEvent: async (event) => {
    return await supabase
      .from('analytics_events')
      .insert({
        event_type: event.type,
        stream_id: event.streamId,
        data: event.data,
        timestamp: new Date()
      });
  },

  // Get analytics for stream
  getStreamAnalytics: async (streamId) => {
    return await supabase
      .from('analytics_events')
      .select('*')
      .eq('stream_id', streamId)
      .order('timestamp', { ascending: true });
  },

  // Subscribe to chat messages in real-time
  subscribeToChatMessages: (streamId, callback) => {
    return supabase
      .channel(`chat:${streamId}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'chat_messages',
        filter: `stream_id=eq.${streamId}`
      }, callback)
      .subscribe();
  },

  // Upsert user preferences
  upsertUserPreferences: async (userId, preferences) => {
    return await supabase
      .from('user_preferences')
      .upsert({
        user_id: userId,
        preferences,
        updated_at: new Date()
      });
  },

  // Get user preferences
  getUserPreferences: async (userId) => {
    return await supabase
      .from('user_preferences')
      .select('preferences')
      .eq('user_id', userId)
      .single();
  }
};

export default supabase;
