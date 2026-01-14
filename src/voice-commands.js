export class VoiceCommands {
  constructor() {
    this.recognition = null;
    this.isListening = false;
    this.initializeRecognition();
  }

  initializeRecognition() {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      this.recognition = new SpeechRecognition();
      this.recognition.continuous = false;
      this.recognition.interimResults = false;
      this.recognition.lang = 'en-US';
    }
  }

  isSupported() {
    return this.recognition !== null;
  }

  startListening(onResult, onError) {
    if (!this.recognition) {
      onError('Speech recognition not supported in this browser');
      return;
    }

    this.recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript.toLowerCase();
      this.isListening = false;
      this.processCommand(transcript, onResult);
    };

    this.recognition.onerror = (event) => {
      this.isListening = false;
      onError(event.error);
    };

    this.recognition.onend = () => {
      this.isListening = false;
    };

    try {
      this.recognition.start();
      this.isListening = true;
    } catch (error) {
      onError(error.message);
    }
  }

  processCommand(transcript, callback) {
    const commands = {
      'book appointment': () => ({ action: 'navigate', url: '/booking.html' }),
      'upload prescription': () => ({ action: 'navigate', url: '/prescription.html' }),
      'view services': () => ({ action: 'navigate', url: '/services.html' }),
      'contact us': () => ({ action: 'navigate', url: '/contact.html' }),
      'patient portal': () => ({ action: 'navigate', url: '/portal.html' }),
      'emergency': () => ({ action: 'call', number: 'tel:+234-XXX-XXX-XXXX' }),
    };

    for (const [command, action] of Object.entries(commands)) {
      if (transcript.includes(command)) {
        callback({ transcript, ...action() });
        return;
      }
    }

    callback({ transcript, action: 'unknown' });
  }

  stopListening() {
    if (this.recognition && this.isListening) {
      this.recognition.stop();
      this.isListening = false;
    }
  }
}

export const voiceCommands = new VoiceCommands();
