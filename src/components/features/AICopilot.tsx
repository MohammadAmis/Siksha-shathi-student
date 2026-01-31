import { useState, useEffect, useRef } from 'react';
import { Button } from "@/components/ui/button";
import { Mic, Send, Volume2, StopCircle, Bot } from "lucide-react";

interface Message {
    role: 'user' | 'assistant';
    content: string;
}

export function AICopilot({ context }: { context: string }) {
    const [messages, setMessages] = useState<Message[]>([
        { role: 'assistant', content: "Hi! I'm your AI Tutor. Ask me anything about this lesson!" }
    ]);
    const [input, setInput] = useState("");
    const [isListening, setIsListening] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const recognitionRef = useRef<any>(null);

    useEffect(() => {
        if ('webkitSpeechRecognition' in window) {
            const SpeechRecognition = (window as any).webkitSpeechRecognition;
            recognitionRef.current = new SpeechRecognition();
            recognitionRef.current.continuous = false;
            recognitionRef.current.interimResults = false;
            recognitionRef.current.lang = 'en-US';

            recognitionRef.current.onresult = (event: any) => {
                const transcript = event.results[0][0].transcript;
                setInput(transcript);
                handleSend(transcript); // Auto-send on voice
            };

            recognitionRef.current.onend = () => setIsListening(false);
        }
    }, []);

    const speak = (text: string) => {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.onstart = () => setIsSpeaking(true);
        utterance.onend = () => setIsSpeaking(false);
        window.speechSynthesis.speak(utterance);
    };

    const stopSpeaking = () => {
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
    };

    const toggleListening = () => {
        if (isListening) {
            recognitionRef.current?.stop();
        } else {
            recognitionRef.current?.start();
            setIsListening(true);
        }
    };

    const handleSend = async (text: string = input) => {
        if (!text.trim()) return;

        // Add User Message
        const newMsgs = [...messages, { role: 'user', content: text } as Message];
        setMessages(newMsgs);
        setInput("");

        try {
            // Call API
            const res = await fetch('/api/ask-tutor', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    query: text,
                    history: newMsgs.slice(-5), // Send recent context
                    context: context // Send slide context
                })
            });
            const data = await res.json();

            const aiResponse = data.answer || "I'm having trouble thinking right now.";
            setMessages(prev => [...prev, { role: 'assistant', content: aiResponse }]);

            // Auto-speak response
            speak(aiResponse);

        } catch (e) {
            console.error(e);
            setMessages(prev => [...prev, { role: 'assistant', content: "Sorry, connection error." }]);
        }
    };

    return (
        <div className="flex flex-col h-full bg-gray-50 relative">
            <div className="flex-1 overflow-y-auto p-4 pb-20">
                <div className="space-y-4">
                    {messages.map((m, i) => (
                        <div key={i} className={`flex gap-3 ${m.role === 'user' ? 'flex-row-reverse' : ''}`}>
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${m.role === 'assistant' ? 'bg-indigo-100' : 'bg-gray-200'}`}>
                                {m.role === 'assistant' ? <Bot className="h-5 w-5 text-indigo-600" /> : <div className="font-bold text-xs text-gray-600">You</div>}
                            </div>
                            <div className={`p-3 rounded-2xl text-sm max-w-[85%] ${m.role === 'assistant' ? 'bg-white border border-gray-100 shadow-sm text-gray-700 rounded-tl-none' : 'bg-indigo-600 text-white rounded-tr-none'
                                }`}>
                                {m.content}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="absolute bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-100 shadow-[0_-2px_10px_rgba(0,0,0,0.03)] z-10">
                {isSpeaking && (
                    <div className="mb-2 flex items-center justify-between text-xs text-indigo-600 bg-indigo-50 p-2 rounded-lg animate-in slide-in-from-bottom-2 fade-in duration-300">
                        <span className="flex items-center gap-2"><Volume2 className="h-3 w-3 animate-pulse" /> AI Speaking...</span>
                        <button onClick={stopSpeaking} className="font-bold hover:underline">Stop</button>
                    </div>
                )}

                <div className="flex gap-2 items-center">
                    <Button
                        variant={isListening ? "destructive" : "outline"}
                        size="icon"
                        className="rounded-full shrink-0 transition-all duration-300"
                        onClick={toggleListening}
                    >
                        <Mic className={`h-4 w-4 ${isListening ? 'animate-pulse' : ''}`} />
                    </Button>
                    <input
                        className="flex-1 bg-gray-100 border-0 rounded-full px-4 h-10 text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all placeholder:text-gray-400"
                        placeholder="Ask doubt..."
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                    />
                    <Button size="icon" className="rounded-full bg-indigo-600 hover:bg-indigo-700 shrink-0 transition-colors shadow-sm" onClick={() => handleSend()}>
                        <Send className="h-4 w-4" />
                    </Button>
                </div>
            </div>
        </div>
    );
}
