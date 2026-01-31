import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
  ArrowLeft,
  Mic,
  MicOff,
  MessageSquare,
  X,
  Volume2,
  Minimize2,
  Maximize2,
  Loader2,
  Play,
  Settings
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { heyGenService } from '@/services/HeyGenService';

// Type definition for Web Speech API
const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

interface Interaction {
  role: 'user' | 'assistant';
  text: string;
}

export function LearningScreen() {
  const { setCurrentScreen, studentProfile } = useApp();
  const [isAvatarConnected, setIsAvatarConnected] = useState(false);
  const [interactions, setInteractions] = useState<Interaction[]>([]);
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [transcriptOpen, setTranscriptOpen] = useState(true);
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Personalization State
  const [language, setLanguage] = useState<'English' | 'Hinglish'>('English');
  const [style, setStyle] = useState<'Analogy-based' | 'Socratic' | 'Direct'>('Analogy-based');

  const mediaStreamRef = useRef<HTMLVideoElement>(null);
  const recognitionRef = useRef<any>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const transcriptBufferRef = useRef<string>("");

  // Initialize Avatar
  const handleConnectAvatar = async () => {
    if (mediaStreamRef.current) {
      try {
        await heyGenService.initializeAvatar(mediaStreamRef.current);
        setIsAvatarConnected(true);
        // Initial greeting
        const greeting = language === 'Hinglish'
          ? "Namaste! Main aapka AI Teacher hoon. Koi bhi sawal puchiye!"
          : "Hello! I'm your AI Teacher. Ask me anything about the topic!";
        setInteractions(prev => [...prev, { role: 'assistant', text: greeting }]);
        setTimeout(() => handleAIResponse(greeting), 1000);
      } catch (err: any) {
        console.error("Failed to connect avatar", err);
        alert("Avatar Error: " + err.message);
      }
    }
  };

  // Safe Avatar Stop
  const stopAvatar = async () => {
    try {
      await heyGenService.interrupt(); // CORRECT: Interrupt instead of stop
    } catch (e) {
      console.error("Error stopping avatar:", e);
    }
  };

  // Handle Voice Input
  useEffect(() => {
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = true; // Enable continuous listening
      recognition.interimResults = false;
      recognition.lang = language === 'Hinglish' ? 'en-IN' : 'en-US'; // Adjust accent

      recognition.onstart = () => {
        setIsListening(true);
        stopAvatar(); // INTERRUPT IMMEDIATELY
      };

      recognition.onend = () => {
        // If timeout is running, we are just waiting for the timer to fire.
        // If no timer, we truly stopped.
        if (!timeoutRef.current) {
          setIsListening(false);
        }
      };

      recognition.onresult = async (event: any) => {
        let newTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            newTranscript += event.results[i][0].transcript + ' ';
          }
        }

        if (newTranscript.trim()) {
          transcriptBufferRef.current += newTranscript;

          // Debounce 10s
          if (timeoutRef.current) clearTimeout(timeoutRef.current);

          // Show feedback that we are waiting
          console.log("Buffered:", transcriptBufferRef.current);

          timeoutRef.current = setTimeout(() => {
            const finalText = transcriptBufferRef.current.trim();
            if (finalText) {
              handleUserQuery(finalText);
            }
            transcriptBufferRef.current = "";
            timeoutRef.current = null;
            recognition.stop(); // Stop listening after sending
            setIsListening(false);
          }, 8000); // Reduced to 8s for snappier feel
        }
      };

      recognitionRef.current = recognition;
    }
  }, [language]); // Re-init if language changes

  const startListening = () => {
    if (recognitionRef.current && !isListening && !isProcessing) {
      try {
        recognitionRef.current.start();
      } catch (e) {
        console.error("Speech start error", e);
      }
    }
  };

  // Process Query
  const handleUserQuery = async (text: string) => {
    setInteractions(prev => [...prev, { role: 'user', text }]);
    setIsProcessing(true);

    try {
      const history = interactions.slice(-4); // Custom context logic if needed

      const response = await fetch('http://localhost:5000/api/ask-tutor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: text,
          history,
          grade: studentProfile?.classLevel || 'Class 10',
          board: studentProfile?.board || 'CBSE',
          language: language,
          style: style
        })
      });

      const data = await response.json();

      if (data.answer) {
        setInteractions(prev => [...prev, { role: 'assistant', text: data.answer }]);
        handleAIResponse(data.answer);
      }
    } catch (error) {
      console.error("AI Error:", error);
    } finally {
      setIsProcessing(false);
    }
  };

  // Speak Response
  const handleAIResponse = async (text: string) => {
    try {
      await heyGenService.speak(text);
    } catch (e) {
      console.error("Speech error", e);
    }
  };

  // Cleanup
  useEffect(() => {
    return () => {
      heyGenService.stop(); // Cleanup on unmount
    };
  }, []);

  return (
    <div className="h-screen bg-black flex relative overflow-hidden">

      {/* Main Video Area */}
      <div className={`relative transition-all duration-300 ${transcriptOpen ? 'w-2/3' : 'w-full'} h-full`}>

        {/* Header Overlay */}
        <div className="absolute top-0 left-0 right-0 p-6 z-20 flex justify-between items-start bg-gradient-to-b from-black/80 to-transparent">
          <Button variant="ghost" className="text-white hover:bg-white/10" onClick={() => setCurrentScreen('dashboard')}>
            <ArrowLeft className="mr-2 h-5 w-5" /> Back
          </Button>

          <div className="flex gap-2">
            {/* Settings Toggle */}
            <div className="relative">
              <Button variant="outline" size="sm" className="bg-black/40 border-white/20 text-white backdrop-blur-md" onClick={() => setSettingsOpen(!settingsOpen)}>
                <Settings className="mr-2 h-4 w-4" />
                {language} • {style.split('-')[0]}
              </Button>

              {settingsOpen && (
                <div className="absolute top-12 right-0 bg-gray-900 border border-gray-800 p-4 rounded-xl shadow-2xl w-64 z-50">
                  <h4 className="text-white font-bold mb-3 text-sm uppercase tracking-wider">Tutor Settings</h4>

                  <div className="mb-4">
                    <label className="text-gray-400 text-xs mb-2 block">Language</label>
                    <div className="flex gap-2">
                      {['English', 'Hinglish'].map(l => (
                        <button
                          key={l}
                          onClick={() => { setLanguage(l as any); setSettingsOpen(false); }}
                          className={`px-3 py-1.5 rounded-lg text-sm flex-1 ${language === l ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}
                        >
                          {l}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-gray-400 text-xs mb-2 block">Teaching Style</label>
                    <div className="flex flex-col gap-2">
                      {['Analogy-based', 'Socratic', 'Direct'].map(s => (
                        <button
                          key={s}
                          onClick={() => { setStyle(s as any); setSettingsOpen(false); }}
                          className={`px-3 py-2 rounded-lg text-sm text-left ${style === s ? 'bg-blue-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <Button variant="outline" size="icon" className="bg-black/20 border-white/20 text-white hover:bg-white/10" onClick={() => setTranscriptOpen(!transcriptOpen)}>
              {transcriptOpen ? <Maximize2 className="h-5 w-5" /> : <MessageSquare className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {/* Video Element */}
        <div className="w-full h-full flex items-center justify-center bg-gray-900">
          {!isAvatarConnected && (
            <div className="absolute z-10 text-center">
              <Button onClick={handleConnectAvatar} size="lg" className="rounded-full px-8 py-6 text-lg bg-blue-600 hover:bg-blue-700 shadow-xl shadow-blue-600/20">
                <Play className="mr-3 h-6 w-6" /> Start Session
              </Button>
              <p className="text-gray-400 mt-4 text-sm">Camera & Microphone permission required</p>
            </div>
          )}
          <video
            ref={mediaStreamRef}
            autoPlay
            playsInline
            className="w-full h-full object-cover"
          />
        </div>

        {/* Bottom Controls Overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-8 z-20 flex justify-center items-center bg-gradient-to-t from-black/90 to-transparent">
          <div className="relative group">
            {isListening && (
              <span className="absolute -inset-4 rounded-full bg-red-500/30 animate-ping"></span>
            )}
            <Button
              size="lg"
              className={`w-20 h-20 rounded-full border-4 shadow-2xl transition-all duration-300 ${isListening ? 'bg-red-600 border-red-400 hover:bg-red-700' :
                isProcessing ? 'bg-yellow-500 border-yellow-300' :
                  'bg-white/10 backdrop-blur-md border-white/20 hover:bg-white/20'
                }`}
              onClick={startListening}
              disabled={!isAvatarConnected || isProcessing}
            >
              {isProcessing ? (
                <Loader2 className="h-8 w-8 text-white animate-spin" />
              ) : isListening ? (
                <MicOff className="h-8 w-8 text-white animate-pulse" />
              ) : (
                <Mic className="h-8 w-8 text-white" />
              )}
            </Button>
            <div className="absolute top-24 left-1/2 -translate-x-1/2 whitespace-nowrap">
              <p className="text-white/80 text-sm font-medium drop-shadow-md">
                {isListening ? "Listening..." : isProcessing ? "Thinking..." : "Tap to Speak"}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Transcript Side Panel */}
      <div className={`fixed right-0 top-0 bottom-0 w-1/3 bg-gray-900 border-l border-gray-800 transition-transform duration-300 z-30 ${transcriptOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="flex flex-col h-full">
          <div className="p-4 border-b border-gray-800 flex justify-between items-center">
            <h3 className="text-white font-bold flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-blue-400" />
              Transcript
            </h3>
            <Button variant="ghost" size="icon" className="text-gray-400 hover:text-white" onClick={() => setTranscriptOpen(false)}>
              <X className="h-5 w-5" />
            </Button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {interactions.length === 0 ? (
              <div className="text-center text-gray-600 mt-20">
                <p>Start asking questions to see the transcript here.</p>
              </div>
            ) : (
              interactions.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] rounded-2xl p-4 ${msg.role === 'user'
                    ? 'bg-blue-600 text-white rounded-br-none'
                    : 'bg-gray-800 text-gray-200 rounded-bl-none'
                    }`}>
                    <p className="text-sm">{msg.text}</p>
                  </div>
                </div>
              ))
            )}
            {isProcessing && (
              <div className="flex justify-start">
                <div className="bg-gray-800 rounded-2xl p-4 rounded-bl-none flex gap-1">
                  <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"></span>
                  <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce delay-100"></span>
                  <span className="w-2 h-2 bg-gray-500 rounded-full animate-bounce delay-200"></span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

    </div>
  );
}
