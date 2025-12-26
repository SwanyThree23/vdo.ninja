/**
 * SwanyThree Pro LIVE - WebRTC Service
 * Handles peer connections, media streaming, and quality management
 */

export class WebRTCService {
  constructor() {
    this.peers = new Map();
    this.mediaStreams = new Map();
    this.qualityProfiles = {
      '480p': { width: 854, height: 480, bitrate: 1500000, fps: 30 },
      '720p': { width: 1280, height: 720, bitrate: 3000000, fps: 30 },
      '1080p': { width: 1920, height: 1080, bitrate: 6000000, fps: 30 },
      '1440p': { width: 2560, height: 1440, bitrate: 12000000, fps: 30 },
      '4k': { width: 3840, height: 2160, bitrate: 25000000, fps: 30 }
    };

    this.iceServers = [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' },
      { urls: 'stun:stun2.l.google.com:19302' },
      {
        urls: process.env.TURN_SERVER_URL,
        username: process.env.TURN_USERNAME,
        credential: process.env.TURN_CREDENTIAL
      }
    ].filter(s => s.urls);
  }

  getIceServers() {
    return this.iceServers;
  }

  getQualityProfile(quality) {
    return this.qualityProfiles[quality] || this.qualityProfiles['1080p'];
  }

  createPeerConnection(peerId, options = {}) {
    const config = {
      iceServers: this.getIceServers(),
      iceCandidatePoolSize: 10,
      bundlePolicy: 'max-bundle',
      rtcpMuxPolicy: 'require'
    };

    const peer = {
      id: peerId,
      config,
      quality: options.quality || '1080p',
      role: options.role || 'viewer',
      createdAt: Date.now(),
      stats: {
        bytesReceived: 0,
        bytesSent: 0,
        packetsLost: 0,
        jitter: 0
      }
    };

    this.peers.set(peerId, peer);
    return peer;
  }

  getPeer(peerId) {
    return this.peers.get(peerId);
  }

  removePeer(peerId) {
    const peer = this.peers.get(peerId);
    if (peer) {
      this.peers.delete(peerId);
      this.mediaStreams.delete(peerId);
    }
    return peer;
  }

  updatePeerStats(peerId, stats) {
    const peer = this.peers.get(peerId);
    if (peer) {
      peer.stats = { ...peer.stats, ...stats };
      peer.lastUpdate = Date.now();
    }
  }

  getMediaConstraints(quality) {
    const profile = this.getQualityProfile(quality);
    return {
      video: {
        width: { ideal: profile.width, max: profile.width },
        height: { ideal: profile.height, max: profile.height },
        frameRate: { ideal: profile.fps, max: 60 },
        facingMode: 'user'
      },
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
        sampleRate: 48000,
        channelCount: 2
      }
    };
  }

  getEncoderConfig(quality) {
    const profile = this.getQualityProfile(quality);
    return {
      maxBitrate: profile.bitrate,
      maxFramerate: profile.fps,
      degradationPreference: 'maintain-framerate',
      networkPriority: 'high',
      priority: 'high',
      codec: 'VP9',
      scalabilityMode: 'L3T3'
    };
  }

  generateSDP(type, quality) {
    const profile = this.getQualityProfile(quality);
    return {
      type,
      profile,
      codecs: ['VP9', 'VP8', 'H264', 'AV1'],
      extensions: [
        'urn:ietf:params:rtp-hdrext:sdes:mid',
        'urn:ietf:params:rtp-hdrext:sdes:rtp-stream-id',
        'urn:3gpp:video-orientation'
      ]
    };
  }

  calculateAdaptiveBitrate(stats) {
    const { packetsLost, jitter, bytesReceived } = stats;

    if (packetsLost > 5 || jitter > 30) {
      return 'decrease';
    } else if (packetsLost === 0 && jitter < 10) {
      return 'increase';
    }
    return 'stable';
  }

  getNextQualityLevel(currentQuality, direction) {
    const levels = ['480p', '720p', '1080p', '1440p', '4k'];
    const currentIndex = levels.indexOf(currentQuality);

    if (direction === 'increase' && currentIndex < levels.length - 1) {
      return levels[currentIndex + 1];
    } else if (direction === 'decrease' && currentIndex > 0) {
      return levels[currentIndex - 1];
    }
    return currentQuality;
  }

  getAllPeers() {
    return Array.from(this.peers.values());
  }

  getPeersByRoom(roomId) {
    return this.getAllPeers().filter(p => p.roomId === roomId);
  }

  getStats() {
    return {
      totalPeers: this.peers.size,
      totalStreams: this.mediaStreams.size,
      qualityDistribution: this.getQualityDistribution()
    };
  }

  getQualityDistribution() {
    const distribution = {};
    for (const peer of this.peers.values()) {
      distribution[peer.quality] = (distribution[peer.quality] || 0) + 1;
    }
    return distribution;
  }
}

export class StreamRecorder {
  constructor(streamId) {
    this.streamId = streamId;
    this.chunks = [];
    this.startTime = null;
    this.endTime = null;
  }

  start() {
    this.startTime = Date.now();
    this.chunks = [];
  }

  addChunk(chunk) {
    this.chunks.push({
      data: chunk,
      timestamp: Date.now()
    });
  }

  stop() {
    this.endTime = Date.now();
    return {
      streamId: this.streamId,
      duration: this.endTime - this.startTime,
      chunks: this.chunks.length
    };
  }

  getMetadata() {
    return {
      streamId: this.streamId,
      startTime: this.startTime,
      endTime: this.endTime,
      duration: this.endTime ? this.endTime - this.startTime : Date.now() - this.startTime,
      chunkCount: this.chunks.length
    };
  }
}

export class StreamAnalytics {
  constructor() {
    this.sessions = new Map();
  }

  startSession(streamId, userId) {
    const session = {
      streamId,
      userId,
      startTime: Date.now(),
      events: [],
      qualityChanges: [],
      bufferingEvents: 0
    };
    this.sessions.set(`${streamId}-${userId}`, session);
    return session;
  }

  recordEvent(streamId, userId, event) {
    const key = `${streamId}-${userId}`;
    const session = this.sessions.get(key);
    if (session) {
      session.events.push({
        type: event.type,
        timestamp: Date.now(),
        data: event.data
      });
    }
  }

  recordQualityChange(streamId, userId, fromQuality, toQuality) {
    const key = `${streamId}-${userId}`;
    const session = this.sessions.get(key);
    if (session) {
      session.qualityChanges.push({
        from: fromQuality,
        to: toQuality,
        timestamp: Date.now()
      });
    }
  }

  recordBuffering(streamId, userId) {
    const key = `${streamId}-${userId}`;
    const session = this.sessions.get(key);
    if (session) {
      session.bufferingEvents++;
    }
  }

  endSession(streamId, userId) {
    const key = `${streamId}-${userId}`;
    const session = this.sessions.get(key);
    if (session) {
      session.endTime = Date.now();
      session.duration = session.endTime - session.startTime;
      this.sessions.delete(key);
      return session;
    }
    return null;
  }

  getSessionStats(streamId, userId) {
    const key = `${streamId}-${userId}`;
    return this.sessions.get(key);
  }

  getAllActiveSessions() {
    return Array.from(this.sessions.values());
  }
}
