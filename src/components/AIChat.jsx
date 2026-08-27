import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Mic, 
  MicOff, 
  Volume2, 
  VolumeX, 
  Sparkles, 
  Send, 
  X, 
  RefreshCw,
  Sliders,
  Radio,
  User,
  Bot,
  Zap,
  Flame
} from 'lucide-react';

// Web Audio API chimes for luxury feedback
function playChime(type = 'activate') {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    const now = ctx.currentTime;

    if (type === 'activate') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, now);
      osc.frequency.exponentialRampToValueAtTime(1046.50, now + 0.3);
      gain.gain.setValueAtTime(0.01, now);
      gain.gain.linearRampToValueAtTime(0.1, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.4);
    } else if (type === 'listen') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(784, now);
      osc.frequency.exponentialRampToValueAtTime(1046.5, now + 0.15);
      gain.gain.setValueAtTime(0.01, now);
      gain.gain.linearRampToValueAtTime(0.08, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.22);
    }
  } catch {
    // Ignore audio context blocks
  }
}

export default function AIChat({
  cars = [],
  currentCar = null,
  onSelectCar,
  onConfigureCar,
  onBookTestDrive
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('chat'); // 'chat' | 'voice'
  const [voiceState, setVoiceState] = useState('idle'); // 'idle' | 'listening' | 'thinking' | 'speaking'
  const [isVoiceModelActive, setIsVoiceModelActive] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [selectedVoice, setSelectedVoice] = useState('Zephyr'); // Gemini voice profile
  
  const [liveTranscript, setLiveTranscript] = useState('');
  const [micPermissionError, setMicPermissionError] = useState(null);

  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      sender: 'ai',
      text: 'Greetings. I am Cipher, powered by Gemini Voice AI for TÎVØRĄ. Speak with me directly or ask any questions about our hypercar fleet, bespoke allocations, or circuit test drives.',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      source: 'gemini-voice'
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const messagesEndRef = useRef(null);
  const recognitionRef = useRef(null);
  const audioPlayerRef = useRef(null);
  const synthRef = useRef(typeof window !== 'undefined' ? window.speechSynthesis : null);
  const isListeningRef = useRef(false);
  const voiceStateRef = useRef('idle');

  useEffect(() => {
    voiceStateRef.current = voiceState;
  }, [voiceState]);

  // Auto-scroll chat to latest message
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, voiceState]);

  // Audio Player Cleanup
  const stopAllAudio = useCallback(() => {
    if (audioPlayerRef.current) {
      audioPlayerRef.current.pause();
      audioPlayerRef.current.currentTime = 0;
      audioPlayerRef.current = null;
    }
    if (synthRef.current) {
      try {
        synthRef.current.cancel();
      } catch {
        // Ignore
      }
    }
    setVoiceState('idle');
  }, []);

  // Play Gemini AI Audio Byte Stream or Fallback Synth
  const playAIAudio = useCallback((text, base64Audio, mimeType = 'audio/mp3', onEnded) => {
    if (isMuted) {
      if (onEnded) onEnded();
      return;
    }

    stopAllAudio();
    setVoiceState('speaking');

    // 1. If Gemini returned raw audio data (PCM/MP3/WAV)
    if (base64Audio) {
      try {
        const audioSrc = `data:${mimeType};base64,${base64Audio}`;
        const audio = new Audio(audioSrc);
        audioPlayerRef.current = audio;

        audio.onended = () => {
          audioPlayerRef.current = null;
          setVoiceState('idle');
          if (onEnded) onEnded();
        };

        audio.onerror = (e) => {
          console.warn("Gemini audio stream error, falling back to speech synthesis:", e);
          fallbackToSpeechSynthesis(text, onEnded);
        };

        const playPromise = audio.play();
        if (playPromise !== undefined) {
          playPromise.catch((err) => {
            console.warn("Audio autoplay blocked or failed:", err);
            fallbackToSpeechSynthesis(text, onEnded);
          });
        }
        return;
      } catch (err) {
        console.warn("Error playing base64 audio:", err);
      }
    }

    // 2. Client Speech Synthesis Fallback
    fallbackToSpeechSynthesis(text, onEnded);
  }, [isMuted, stopAllAudio]);

  const fallbackToSpeechSynthesis = (text, onEnded) => {
    if (!synthRef.current || isMuted) {
      setVoiceState('idle');
      if (onEnded) onEnded();
      return;
    }

    try {
      synthRef.current.cancel();
      const clean = (text || '')
        .replace(/[*_#`~[\]]/g, '')
        .replace(/https?:\/\/\S+/g, '')
        .trim();

      const utterance = new SpeechSynthesisUtterance(clean);
      utterance.rate = 1.0;
      utterance.pitch = 0.96;
      utterance.lang = 'en-US';

      const voices = synthRef.current.getVoices() || [];
      const luxuryVoice = voices.find(v => 
        v.lang.startsWith('en') && (
          v.name.includes('Google UK English Male') ||
          v.name.includes('Google US English') ||
          v.name.includes('Daniel') ||
          v.name.includes('Samantha') ||
          v.name.includes('Natural')
        )
      ) || voices[0];

      if (luxuryVoice) utterance.voice = luxuryVoice;

      utterance.onend = () => {
        setVoiceState('idle');
        if (onEnded) onEnded();
      };

      utterance.onerror = () => {
        setVoiceState('idle');
        if (onEnded) onEnded();
      };

      synthRef.current.speak(utterance);
    } catch {
      setVoiceState('idle');
      if (onEnded) onEnded();
    }
  };

  // Continuous speech recognition
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        isListeningRef.current = true;
        setVoiceState('listening');
        setMicPermissionError(null);
      };

      recognition.onresult = (event) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }

        const currentText = finalTranscript || interimTranscript;
        setLiveTranscript(currentText);

        if (finalTranscript.trim()) {
          recognition.stop();
          isListeningRef.current = false;
          handleSendQuery(finalTranscript.trim(), true);
        }
      };

      recognition.onerror = (event) => {
        isListeningRef.current = false;
        if (event.error === 'not-allowed' || event.error === 'permission-denied') {
          setMicPermissionError('Microphone permission blocked. Please enable it in browser settings.');
          setVoiceState('idle');
          setIsVoiceModelActive(false);
        } else {
          setVoiceState('idle');
        }
      };

      recognition.onend = () => {
        isListeningRef.current = false;
      };

      recognitionRef.current = recognition;
    } catch (err) {
      console.warn("Speech recognition setup error:", err);
    }

    return () => {
      if (recognitionRef.current) {
        try { recognitionRef.current.abort(); } catch {}
      }
    };
  }, []);

  const startVoiceInput = () => {
    stopAllAudio();
    setLiveTranscript('');
    setMicPermissionError(null);

    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {}

      setTimeout(() => {
        try {
          recognitionRef.current.start();
          playChime('listen');
          setVoiceState('listening');
          setIsVoiceModelActive(true);
        } catch {
          setVoiceState('listening');
        }
      }, 100);
    }
  };

  const toggleMicListening = () => {
    if (voiceState === 'listening') {
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch {}
      }
      setVoiceState('idle');
      setIsVoiceModelActive(false);
    } else {
      startVoiceInput();
    }
  };

  // Main Dispatcher to Gemini Backend AI Controller
  const handleSendQuery = async (queryText, triggeredByVoice = false) => {
    if (!queryText || !queryText.trim() || loading) return;

    const userText = queryText.trim();
    setLiveTranscript('');
    setVoiceState('thinking');
    setLoading(true);

    const newMsg = {
      id: Date.now().toString(),
      sender: 'user',
      text: userText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, newMsg]);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userText,
          requestedVoice: selectedVoice,
          history: messages.slice(-6).map(m => ({
            sender: m.sender,
            text: m.text
          })),
          currentCar: currentCar ? {
            brand: currentCar.brand,
            model: currentCar.model,
            price: currentCar.price,
            horsepower: currentCar.horsepower,
            acceleration: currentCar.acceleration,
            range: currentCar.range,
            topSpeed: currentCar.topSpeed,
            category: currentCar.category,
            color: currentCar.color
          } : null,
          inventory: cars.slice(0, 10).map(c => ({
            brand: c.brand,
            model: c.model,
            price: c.price,
            horsepower: c.horsepower,
            acceleration: c.acceleration,
            topSpeed: c.topSpeed,
            availability: c.availability
          }))
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();
      const replyText = data.reply || "I am at your service to discuss our hypercars, bespoke finishes, or private test drive bookings.";

      const aiMsg = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: replyText,
        audioData: data.audioData || null,
        mimeType: data.mimeType || 'audio/mp3',
        source: data.source || 'gemini-api',
        voiceName: data.voiceName || selectedVoice,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, aiMsg]);

      // Automatically speak the response out loud with Gemini Voice!
      playAIAudio(replyText, data.audioData, data.mimeType, () => {
        if (triggeredByVoice && isVoiceModelActive) {
          startVoiceInput();
        }
      });

    } catch (err) {
      console.warn("Gemini Chat Error, utilizing concierge intelligence:", err);
      const fallback = "The TÎVØRĄ Vision Chironex Hyper-GT features solid-state battery architecture with 1,450 horsepower and reaches sixty miles per hour in 1.75 seconds. Would you like to launch the configurator or reserve a VIP private test drive?";
      
      const fallbackMsg = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: fallback,
        source: 'atelier-concierge',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, fallbackMsg]);
      playAIAudio(fallback, null, 'audio/mp3', () => {
        if (triggeredByVoice && isVoiceModelActive) {
          startVoiceInput();
        }
      });
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = (e) => {
    e?.preventDefault();
    if (!input.trim() || loading) return;
    const text = input;
    setInput('');
    handleSendQuery(text, false);
  };

  const quickPrompts = [
    "Tell me about the Vision Chironex Hyper-GT",
    "How do I book a private circuit VIP test drive?",
    "Explain Paystack Escrow & financing protection",
    "Can I trade in my collector vehicle?",
    "What bespoke options can I configure?"
  ];

  return (
    <div className="fixed bottom-6 right-6 z-50">
      
      {/* FLOATING TRIGGER BUTTON */}
      {!isOpen && (
        <motion.button
          onClick={() => {
            setIsOpen(true);
            playChime('activate');
          }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="relative group p-1 rounded-full bg-gradient-to-r from-accent via-amber-200 to-accent shadow-[0_0_35px_rgba(212,175,55,0.45)] flex items-center gap-3 transition-all duration-300 border border-accent/60"
          title="Open Cipher Gemini AI Voice & Chat"
        >
          <span className="absolute -inset-1 rounded-full bg-accent/25 blur-md group-hover:bg-accent/40 transition-all animate-pulse pointer-events-none" />

          <div className="flex items-center gap-3 bg-[#080C19] hover:bg-[#0C1225] py-2 px-4 rounded-full transition-colors relative z-10">
            <div className="relative flex items-center justify-center">
              <span className="w-8 h-8 rounded-full bg-gradient-to-tr from-accent to-amber-200 flex items-center justify-center shadow-[0_0_15px_rgba(212,175,55,0.8)]">
                <Sparkles className="w-4 h-4 text-black animate-pulse" />
              </span>
              <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[#080C19] animate-ping" />
            </div>

            <div className="text-left pr-1">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold uppercase tracking-wider text-white">Cipher</span>
                <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-accent/20 text-accent border border-accent/40 font-mono">
                  Gemini Voice AI
                </span>
              </div>
              <p className="text-[10px] text-neutral/60 font-light">
                Live Voice & Intelligent Chat
              </p>
            </div>
          </div>
        </motion.button>
      )}

      {/* FULL CIPHER GEMINI ASSISTANT MODAL / PANEL */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="w-[95vw] sm:w-[460px] h-[640px] max-h-[92vh] bg-gradient-to-b from-[#090E1F]/98 via-[#060914]/98 to-[#04060C]/98 backdrop-blur-2xl border border-white/20 rounded-3xl shadow-[0_25px_60px_-15px_rgba(0,0,0,0.95),0_0_40px_rgba(212,175,55,0.25)] flex flex-col overflow-hidden text-white font-sans"
          >
            
            {/* TOP HEADER */}
            <div className="p-4 bg-white/[0.03] border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-accent via-amber-300 to-accent flex items-center justify-center shadow-[0_0_15px_rgba(212,175,55,0.6)]">
                    <Sparkles className="w-5 h-5 text-black" />
                  </div>
                  <span className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-[#090E1F] ${
                    voiceState === 'speaking' ? 'bg-amber-400 animate-ping' :
                    voiceState === 'listening' ? 'bg-emerald-400 animate-pulse' :
                    voiceState === 'thinking' ? 'bg-sky-400 animate-spin' : 'bg-emerald-500'
                  }`} />
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold tracking-wider text-white">Cipher</h3>
                    <span className="text-[9px] px-2 py-0.5 rounded-full bg-accent/15 text-accent border border-accent/30 uppercase tracking-widest font-mono">
                      Gemini 3.7
                    </span>
                  </div>
                  <p className="text-[10px] text-neutral/50 flex items-center gap-1.5 mt-0.5">
                    {voiceState === 'speaking' && <span className="text-accent flex items-center gap-1"><Volume2 className="w-3 h-3 animate-pulse" /> Speaking with Gemini Voice...</span>}
                    {voiceState === 'listening' && <span className="text-emerald-400 flex items-center gap-1"><Radio className="w-3 h-3 animate-pulse" /> Listening to you...</span>}
                    {voiceState === 'thinking' && <span className="text-sky-300 flex items-center gap-1"><RefreshCw className="w-3 h-3 animate-spin" /> Analyzing Telemetry...</span>}
                    {voiceState === 'idle' && <span className="text-neutral/40">Ready • Ask via Chat or Voice</span>}
                  </p>
                </div>
              </div>

              {/* Top Action Buttons */}
              <div className="flex items-center gap-1.5">
                
                {/* Voice Profile Selector */}
                <select
                  value={selectedVoice}
                  onChange={(e) => setSelectedVoice(e.target.value)}
                  className="bg-white/5 border border-white/10 text-neutral/70 hover:text-white rounded-lg px-2 py-1 text-[10px] outline-none focus:border-accent"
                  title="Select Gemini Voice Profile"
                >
                  <option value="Zephyr" className="bg-[#090E1F] text-white">Voice: Zephyr</option>
                  <option value="Puck" className="bg-[#090E1F] text-white">Voice: Puck</option>
                  <option value="Charon" className="bg-[#090E1F] text-white">Voice: Charon</option>
                  <option value="Kore" className="bg-[#090E1F] text-white">Voice: Kore</option>
                  <option value="Fenrir" className="bg-[#090E1F] text-white">Voice: Fenrir</option>
                </select>

                {/* Mute/Unmute Audio */}
                <button
                  onClick={() => {
                    if (!isMuted) stopAllAudio();
                    setIsMuted(!isMuted);
                  }}
                  className={`p-2 rounded-xl text-xs transition-colors border ${
                    isMuted ? 'bg-red-500/20 text-red-400 border-red-500/30' : 'bg-white/5 text-neutral/40 border-white/10 hover:text-white'
                  }`}
                  title={isMuted ? 'Unmute Audio' : 'Mute Audio'}
                >
                  {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                </button>

                {/* Close Button */}
                <button
                  onClick={() => {
                    stopAllAudio();
                    setIsOpen(false);
                  }}
                  className="p-2 rounded-xl bg-white/5 hover:bg-red-500/20 border border-white/10 text-neutral/40 hover:text-red-400 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* TAB SELECTOR: CHAT vs LIVE VOICE ORB */}
            <div className="grid grid-cols-2 p-1.5 bg-black/40 border-b border-white/10 text-xs">
              <button
                onClick={() => setActiveTab('chat')}
                className={`py-2 rounded-xl font-medium transition-all flex items-center justify-center gap-2 ${
                  activeTab === 'chat'
                    ? 'bg-accent/20 text-accent border border-accent/40 shadow-sm'
                    : 'text-neutral/40 hover:text-white'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Interactive Chat</span>
              </button>

              <button
                onClick={() => {
                  setActiveTab('voice');
                  startVoiceInput();
                }}
                className={`py-2 rounded-xl font-medium transition-all flex items-center justify-center gap-2 ${
                  activeTab === 'voice'
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm'
                    : 'text-neutral/40 hover:text-white'
                }`}
              >
                <Mic className="w-3.5 h-3.5" />
                <span>Live Voice Hub</span>
              </button>
            </div>

            {/* ERROR BANNER */}
            {micPermissionError && (
              <div className="bg-red-500/15 border-b border-red-500/30 px-4 py-2 text-[11px] text-red-300 flex items-center justify-between">
                <span>{micPermissionError}</span>
                <button onClick={startVoiceInput} className="underline font-bold hover:text-white ml-2">Retry</button>
              </div>
            )}

            {/* ---------------- MAIN VIEW 1: INTERACTIVE CHAT ---------------- */}
            {activeTab === 'chat' ? (
              <div className="flex-1 p-4 overflow-y-auto space-y-4 text-xs">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex gap-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    {msg.sender === 'ai' && (
                      <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-accent/30 to-amber-300/30 border border-accent/50 text-accent flex items-center justify-center shrink-0 mt-0.5 shadow-[0_0_10px_rgba(212,175,55,0.3)]">
                        <Sparkles className="w-4 h-4" />
                      </div>
                    )}

                    <div className={`max-w-[84%] space-y-1`}>
                      <div
                        className={`p-3.5 rounded-2xl leading-relaxed text-sm ${
                          msg.sender === 'user'
                            ? 'bg-accent text-black font-medium rounded-tr-none shadow-md'
                            : 'bg-white/5 border border-white/10 text-neutral/90 rounded-tl-none'
                        }`}
                      >
                        <p>{msg.text}</p>
                      </div>

                      {/* Message Footer: Timestamp, Voice Playback */}
                      <div className={`flex items-center gap-2 text-[10px] text-neutral/40 px-1 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <span>{msg.time}</span>
                        {msg.sender === 'ai' && (
                          <button
                            onClick={() => playAIAudio(msg.text, msg.audioData, msg.mimeType)}
                            className="hover:text-accent flex items-center gap-1 text-accent/80 transition-colors font-mono"
                          >
                            <Volume2 className="w-3 h-3" />
                            <span>Play Gemini Voice</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {msg.sender === 'user' && (
                      <div className="w-8 h-8 rounded-full bg-white/10 border border-white/20 text-neutral/70 flex items-center justify-center shrink-0 mt-0.5">
                        <User className="w-4 h-4" />
                      </div>
                    )}
                  </div>
                ))}

                {voiceState === 'thinking' && (
                  <div className="flex items-center gap-2 text-xs text-neutral/40 bg-white/5 p-3 rounded-2xl max-w-[70%] border border-white/10">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin text-accent" />
                    <span>Cipher is reasoning with Gemini 3.7...</span>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
            ) : (
              /* ---------------- MAIN VIEW 2: LIVE VOICE HUB ---------------- */
              <div className="flex-1 flex flex-col items-center justify-between p-6 relative overflow-hidden">
                
                {/* Voice Title Header */}
                <div className="text-center w-full z-10">
                  <span className="text-[10px] uppercase tracking-[0.25em] text-accent font-mono block mb-1">
                    Gemini Multimodal Live Voice
                  </span>
                  <h4 className="text-base font-semibold text-white">
                    {voiceState === 'listening' ? "Listening... speak naturally" :
                     voiceState === 'speaking' ? `Speaking in ${selectedVoice} Voice...` :
                     voiceState === 'thinking' ? "Synthesizing response..." :
                     "Tap Orb to Speak with Cipher"}
                  </h4>
                </div>

                {/* Animated Voice Orb Visualizer */}
                <div className="relative my-auto flex flex-col items-center justify-center z-10">
                  
                  {/* Outer Pulsing Waves */}
                  <motion.div
                    animate={{
                      scale: voiceState === 'listening' ? [1, 1.4, 1.1, 1.5, 1] :
                             voiceState === 'speaking' ? [1, 1.3, 1.05, 1.35, 1] :
                             voiceState === 'thinking' ? [1, 1.15, 1] : 1,
                      opacity: voiceState === 'idle' ? 0.15 : 0.5
                    }}
                    transition={{ repeat: Infinity, duration: 2.2, ease: 'easeInOut' }}
                    className="absolute w-56 h-56 rounded-full border border-accent/40 pointer-events-none"
                  />

                  <motion.div
                    animate={{
                      scale: voiceState === 'listening' ? [1, 1.25, 1] :
                             voiceState === 'speaking' ? [1, 1.2, 1] : 1,
                      opacity: voiceState === 'idle' ? 0.2 : 0.6
                    }}
                    transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
                    className="absolute w-44 h-44 rounded-full border border-emerald-400/40 pointer-events-none"
                  />

                  {/* Interactive Center Orb Button */}
                  <motion.button
                    onClick={toggleMicListening}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className={`relative w-28 h-28 rounded-full flex flex-col items-center justify-center cursor-pointer shadow-2xl transition-all duration-500 z-20 ${
                      voiceState === 'listening'
                        ? 'bg-gradient-to-tr from-emerald-600 via-teal-500 to-emerald-400 shadow-[0_0_50px_rgba(16,185,129,0.8)]'
                        : voiceState === 'speaking'
                        ? 'bg-gradient-to-tr from-accent via-amber-400 to-yellow-200 shadow-[0_0_50px_rgba(212,175,55,0.85)]'
                        : voiceState === 'thinking'
                        ? 'bg-gradient-to-tr from-sky-600 via-indigo-500 to-cyan-400 shadow-[0_0_50px_rgba(56,189,248,0.8)]'
                        : 'bg-gradient-to-tr from-white/20 via-white/5 to-white/15 border border-white/30 hover:border-accent shadow-[0_0_30px_rgba(255,255,255,0.15)]'
                    }`}
                  >
                    {voiceState === 'listening' ? (
                      <>
                        <Mic className="w-10 h-10 text-black animate-bounce" />
                        <span className="text-[9px] font-bold uppercase tracking-wider text-black mt-1">Listening</span>
                      </>
                    ) : voiceState === 'speaking' ? (
                      <>
                        <Volume2 className="w-10 h-10 text-black animate-pulse" />
                        <span className="text-[9px] font-bold uppercase tracking-wider text-black mt-1">Speaking</span>
                      </>
                    ) : voiceState === 'thinking' ? (
                      <>
                        <RefreshCw className="w-10 h-10 text-black animate-spin" />
                        <span className="text-[9px] font-bold uppercase tracking-wider text-black mt-1">Thinking</span>
                      </>
                    ) : (
                      <>
                        <Mic className="w-10 h-10 text-accent group-hover:scale-110 transition-transform" />
                        <span className="text-[9px] font-bold uppercase tracking-wider text-white mt-1">Tap to Talk</span>
                      </>
                    )}
                  </motion.button>

                  {/* Equalizer Frequency Graphic */}
                  <div className="flex items-center gap-1.5 mt-6 h-6">
                    {[40, 80, 100, 60, 90, 50, 95, 70, 40, 85, 55].map((height, i) => (
                      <motion.div
                        key={i}
                        animate={{
                          height: (voiceState === 'listening' || voiceState === 'speaking')
                            ? [`${height * 0.2}%`, `${height}%`, `${height * 0.3}%`]
                            : '20%'
                        }}
                        transition={{
                          repeat: Infinity,
                          duration: 0.7 + (i % 3) * 0.2,
                          ease: 'easeInOut'
                        }}
                        className={`w-1 rounded-full ${
                          voiceState === 'listening' ? 'bg-emerald-400' :
                          voiceState === 'speaking' ? 'bg-accent' :
                          voiceState === 'thinking' ? 'bg-sky-400' : 'bg-white/20'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                {/* Subtitle Card */}
                <div className="w-full bg-white/[0.04] border border-white/10 rounded-2xl p-3.5 text-center min-h-[70px] flex items-center justify-center z-10">
                  {liveTranscript ? (
                    <p className="text-xs text-emerald-300 font-medium italic">
                      "{liveTranscript}"
                    </p>
                  ) : messages.length > 0 ? (
                    <p className="text-xs text-neutral/80 line-clamp-3 leading-relaxed">
                      "{messages[messages.length - 1].text}"
                    </p>
                  ) : (
                    <p className="text-xs text-neutral/40">
                      Tap the orb or speak. Cipher will listen, generate with Gemini, and speak back.
                    </p>
                  )}
                </div>

              </div>
            )}

            {/* QUICK SUGGESTIONS CAROUSEL */}
            <div className="px-4 py-2 border-t border-white/10 bg-black/40 overflow-x-auto no-scrollbar flex items-center gap-2">
              <span className="text-[9px] uppercase tracking-widest text-neutral/50 font-mono shrink-0">
                Suggested:
              </span>
              {quickPrompts.map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendQuery(q, false)}
                  className="px-3 py-1 rounded-full bg-white/5 hover:bg-accent/20 border border-white/10 hover:border-accent/40 text-[11px] text-neutral/70 hover:text-white shrink-0 transition-all font-medium"
                >
                  {q}
                </button>
              ))}
            </div>

            {/* BOTTOM INPUT & CONTROLS */}
            <form onSubmit={handleFormSubmit} className="p-3.5 bg-black/90 border-t border-white/10 flex items-center gap-2">
              <button
                type="button"
                onClick={toggleMicListening}
                className={`p-2.5 rounded-xl transition-all border ${
                  voiceState === 'listening'
                    ? 'bg-emerald-500 text-black border-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.6)]'
                    : 'bg-white/5 hover:bg-white/10 text-neutral/40 hover:text-white border-white/10'
                }`}
                title={voiceState === 'listening' ? 'Stop Listening' : 'Speak to Cipher'}
              >
                <Mic className={`w-4 h-4 ${voiceState === 'listening' ? 'animate-pulse' : ''}`} />
              </button>

              <input
                type="text"
                value={input}
                onChange={e => setInput(e.target.value)}
                placeholder="Ask Cipher anything about TÎVØRĄ hypercars..."
                className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-xs text-white placeholder-neutral/40 outline-none focus:border-accent"
              />

              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="p-2.5 bg-accent text-black rounded-xl hover:bg-white transition-colors disabled:opacity-30 font-medium"
                title="Send query"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>

          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
