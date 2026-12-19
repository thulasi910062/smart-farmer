import React, { useRef, useState } from 'react';
import { Mic, MicOff, Volume2, Send, X, AlertTriangle, Loader2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { aiService } from '../services/aiService';
import { VoiceLanguage } from '../types';

interface ChatTurn {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  requiresConfirmation?: boolean;
  confirmationPrompt?: string;
}

const SAMPLE_PROMPTS: Record<VoiceLanguage, string[]> = {
  te: [
    'నా పొలానికి ఏ పంట అనుకూలంగా ఉంటుంది?',
    'టమాటా పంటకు ఎప్పుడు నీళ్లు పెట్టాలి?',
    'నా పంటకు ఏ సమస్య వచ్చింది?',
    'నా పంటను కొనుగోలు చేసే వాళ్ళు ఎవరు?',
    'నా ఆర్డర్ పరిస్థితి ఏమిటి?',
  ],
  en: [
    'Which crop suits red loamy soil in Warangal?',
    'When should I irrigate my tomato crop?',
    'How do I prevent whitefly damage safely?',
    'Who can buy my upcoming paddy harvest?',
    'What is the status of my order?',
  ],
  hi: [
    'मेरी जमीन के लिए कौन सी फसल सही रहेगी?',
    'टमाटर की फसल को कब पानी देना चाहिए?',
  ],
  ta: ['என் நிலத்திற்கு எந்த பயிர் பொருத்தமாக இருக்கும்?'],
  kn: ['ನನ್ನ ಹೊಲಕ್ಕೆ ಯಾವ ಬೆಳೆ ಸೂಕ್ತವಾಗಿದೆ?'],
};

const SPEECH_LOCALES: Record<VoiceLanguage, string> = {
  en: 'en-IN',
  te: 'te-IN',
  hi: 'hi-IN',
  ta: 'ta-IN',
  kn: 'kn-IN',
};

interface SpeechRecognitionEventLike {
  results: { [index: number]: { [index: number]: { transcript: string } } };
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

export const VoiceAssistantPanel: React.FC<{ embedded?: boolean; onClose?: () => void }> = ({
  embedded = false,
  onClose,
}) => {
  const { language, currentUser, listings, orders } = useApp();
  const [voiceLang, setVoiceLang] = useState<VoiceLanguage>(language);
  const [input, setInput] = useState('');
  const [listening, setListening] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatTurn[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text:
        language === 'te'
          ? 'నమస్కారం! నేను మీ స్మార్ట్ ఫార్మర్ సహాయకుడిని. మైక్ నొక్కి మాట్లాడండి లేదా కింద ఉన్న ప్రశ్నను ఎంచుకోండి.'
          : 'Welcome! I am the Smart Farmer voice assistant. Tap the microphone to speak or select a question below.',
    },
  ]);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const speakText = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = SPEECH_LOCALES[voiceLang];
    utterance.rate = 0.95;
    window.speechSynthesis.speak(utterance);
  };

  const toggleMic = () => {
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      setError(
        'Voice input is not supported in this browser. Please type your question or use Chrome/Edge.'
      );
      return;
    }

    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    setError(null);
    const rec = new SpeechRec();
    rec.lang = SPEECH_LOCALES[voiceLang];
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || '';
      setInput(transcript);
      if (transcript.trim()) {
        void sendMessage(transcript);
      }
    };
    rec.onerror = () => {
      setListening(false);
      setError('Could not capture voice audio. Check microphone permission or type below.');
    };
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
    setListening(true);
    rec.start();
  };

  const sendMessage = async (rawText?: string) => {
    const query = (rawText ?? input).trim();
    if (!query || loading) return;
    setInput('');
    setError(null);
    setMessages((prev) => [...prev, { id: `u-${Date.now()}`, role: 'user', text: query }]);
    setLoading(true);
    try {
      const contextSummary = `User role: ${currentUser?.role || 'guest'}. Active marketplace listings: ${listings.length}. Demo orders: ${orders.map((o) => `${o.id} (${o.cropName}, ${o.status})`).join(', ')}.`;
      const res = await aiService.askVoiceAssistant({
        message: query,
        language: voiceLang,
        userRole: currentUser?.role || 'farmer',
        contextSummary,
      });
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: res.reply,
          requiresConfirmation: res.requiresConfirmation,
          confirmationPrompt: res.confirmationPrompt,
        },
      ]);
      speakText(res.reply);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach AI assistant right now.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={`flex flex-col bg-white ${
        embedded
          ? 'rounded-xl border border-[#174D32]/15 h-[560px]'
          : 'rounded-2xl shadow-2xl border border-[#174D32]/15 w-[calc(100vw-2rem)] sm:w-[400px] h-[540px]'
      }`}
    >
      <div className="bg-[#174D32] text-white px-5 py-4 rounded-t-xl flex items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold">Smart Farmer Voice Assistant</h3>
          <p className="text-xs text-white/80">Powered by Gemini AI · Manual confirmation guard</p>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            aria-label="Close voice assistant"
            className="p-1.5 rounded-lg hover:bg-white/15 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Language selector */}
      <div className="px-4 py-2.5 border-b border-[#174D32]/10 flex items-center gap-1.5 overflow-x-auto bg-[#F5F4EC]/70">
        {(
          [
            ['te', 'తెలుగు'],
            ['en', 'English'],
            ['hi', 'हिन्दी'],
            ['ta', 'தமிழ்'],
            ['kn', 'ಕನ್ನಡ'],
          ] as [VoiceLanguage, string][]
        ).map(([code, label]) => (
          <button
            key={code}
            onClick={() => setVoiceLang(code)}
            className={`px-3 py-1 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              voiceLang === code
                ? 'bg-[#174D32] text-white'
                : 'bg-white text-[#526358] hover:text-[#174D32]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[88%] rounded-xl px-4 py-3 text-sm leading-relaxed ${
                m.role === 'user'
                  ? 'bg-[#174D32] text-white'
                  : 'bg-[#F5F4EC] text-[#17281E]'
              }`}
            >
              {m.text}
              {m.role === 'assistant' && (
                <div className="mt-2 pt-2 border-t border-[#174D32]/10 flex items-center justify-between gap-2">
                  <button
                    onClick={() => speakText(m.text)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#174D32] hover:underline cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" /> Read Aloud
                  </button>
                </div>
              )}
            </div>
            {m.requiresConfirmation && (
              <div className="mt-2 max-w-[88%] rounded-lg bg-[#FDF4E3] border border-[#E9A23B]/50 p-3 text-xs text-[#6B440B] flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#E9A23B]" />
                <div>
                  <span className="font-semibold block mb-0.5">Explicit Confirmation Required</span>
                  <span>
                    {m.confirmationPrompt ||
                      'Payments, digital agreements, and order cancellations require your manual review and button click on the respective page.'}
                  </span>
                </div>
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2 text-xs text-[#526358] px-2">
            <Loader2 className="w-4 h-4 animate-spin text-[#174D32]" /> Thinking...
          </div>
        )}
        {error && (
          <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
            {error}
          </div>
        )}

        {/* Quick prompts */}
        <div className="pt-2 flex flex-wrap gap-1.5">
          {SAMPLE_PROMPTS[voiceLang].map((prompt) => (
            <button
              key={prompt}
              onClick={() => void sendMessage(prompt)}
              className="text-left text-xs px-3 py-1.5 rounded-lg bg-[#EEF5E7] text-[#174D32] hover:bg-[#6EAA45]/25 transition-colors cursor-pointer"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>

      {/* Input */}
      <div className="p-3 border-t border-[#174D32]/12 flex items-center gap-2 bg-white rounded-b-xl">
        <button
          onClick={toggleMic}
          aria-label={listening ? 'Stop listening' : 'Speak question'}
          className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
            listening
              ? 'bg-red-600 text-white'
              : 'bg-[#6EAA45] text-white hover:bg-[#5B9138]'
          }`}
        >
          {listening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
        </button>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') void sendMessage();
          }}
          placeholder={
            voiceLang === 'te' ? 'ప్రశ్న టైప్ చేయండి లేదా మైక్ నొక్కండి...' : 'Type or tap mic to ask...'
          }
          className="flex-1 min-w-0 px-3 py-2.5 text-sm rounded-lg border border-[#174D32]/20 bg-[#F5F4EC]/50 focus:bg-white focus:outline-none focus:border-[#174D32]"
        />
        <button
          onClick={() => void sendMessage()}
          disabled={loading || !input.trim()}
          aria-label="Send message"
          className="w-11 h-11 rounded-lg bg-[#174D32] text-white flex items-center justify-center shrink-0 disabled:opacity-40 hover:bg-[#103824] cursor-pointer"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export const FloatingVoiceButton: React.FC = () => {
  const { voiceOpen, setVoiceOpen, language } = useApp();

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {voiceOpen ? (
        <VoiceAssistantPanel onClose={() => setVoiceOpen(false)} />
      ) : (
        <button
          onClick={() => setVoiceOpen(true)}
          className="flex items-center gap-2.5 px-5 py-3.5 rounded-full bg-[#174D32] text-white shadow-lg hover:bg-[#103824] transition-transform hover:-translate-y-0.5 cursor-pointer"
        >
          <Mic className="w-5 h-5 text-[#E9A23B]" />
          <span className="text-sm font-semibold whitespace-nowrap">
            {language === 'te' ? 'వాయిస్ సహాయకుడు' : 'Voice Assistant'}
          </span>
        </button>
      )}
    </div>
  );
};
