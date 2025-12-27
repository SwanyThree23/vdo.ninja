import { mcpManager } from '../mcp/integrations.js';
import { EventEmitter } from 'events';

export class WisprflowSTT extends EventEmitter {
  constructor() {
    super();
    this.isListening = false;
    this.currentStream = null;
    this.transcriptBuffer = [];
  }

  async startLiveTranscription(audioStream, options = {}) {
    this.isListening = true;
    const wisprflow = mcpManager.getClient('wisprflow');

    const defaultOptions = {
      language: 'en',
      streaming: true,
      diarization: true,
      punctuation: true,
      profanityFilter: false
    };

    const config = { ...defaultOptions, ...options };

    this.currentStream = await wisprflow.callTool('real_time_stt', config);

    this.currentStream.on('transcript', (data) => {
      const transcript = {
        text: data.text,
        confidence: data.confidence,
        speaker: data.speaker,
        timestamp: Date.now(),
        isFinal: data.isFinal || false
      };

      this.transcriptBuffer.push(transcript);
      this.emit('transcript', transcript);

      // Emit final transcripts separately
      if (transcript.isFinal) {
        this.emit('final', transcript);
      }
    });

    this.currentStream.on('error', (error) => {
      this.emit('error', error);
    });

    this.currentStream.on('end', () => {
      this.isListening = false;
      this.emit('end', this.transcriptBuffer);
    });

    audioStream.pipe(this.currentStream);
    return this.currentStream;
  }

  async transcribeFile(audioUrl, options = {}) {
    const wisprflow = mcpManager.getClient('wisprflow');

    const result = await wisprflow.callTool('transcribe_audio', {
      url: audioUrl,
      language: options.language || 'en',
      diarization: options.diarization !== false,
      timestamps: options.timestamps !== false,
      format: options.format || 'json'
    });

    return {
      text: result.text,
      segments: result.segments,
      speakers: result.speakers,
      duration: result.duration,
      language: result.detected_language
    };
  }

  async translateTranscript(text, targetLanguage) {
    const wisprflow = mcpManager.getClient('wisprflow');

    return await wisprflow.callTool('translation', {
      text,
      targetLanguage,
      sourceLanguage: 'auto'
    });
  }

  async getSpeakerDiarization(audioUrl) {
    const wisprflow = mcpManager.getClient('wisprflow');

    return await wisprflow.callTool('speaker_diarization', {
      url: audioUrl,
      minSpeakers: 1,
      maxSpeakers: 10
    });
  }

  stop() {
    this.isListening = false;
    if (this.currentStream) {
      this.currentStream.end();
      this.currentStream = null;
    }
  }

  getBuffer() {
    return [...this.transcriptBuffer];
  }

  clearBuffer() {
    this.transcriptBuffer = [];
  }

  getFullTranscript() {
    return this.transcriptBuffer
      .filter(t => t.isFinal)
      .map(t => t.text)
      .join(' ');
  }

  getSpeakerTranscripts() {
    const speakers = {};
    this.transcriptBuffer
      .filter(t => t.isFinal && t.speaker)
      .forEach(t => {
        if (!speakers[t.speaker]) {
          speakers[t.speaker] = [];
        }
        speakers[t.speaker].push({
          text: t.text,
          timestamp: t.timestamp
        });
      });
    return speakers;
  }
}

export default WisprflowSTT;
