import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Mic, CheckCircle2, XCircle, Loader2, Volume2, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface OralVivaOverlayProps {
    courseId: string;
    moduleId: string;
    moduleContext: string; // Transcript or summary to base questions on
    onComplete: () => void;
    onCancel?: () => void;
}

export function OralVivaOverlay({ courseId, moduleId, moduleContext, onComplete, onCancel }: OralVivaOverlayProps) {
    const [step, setStep] = useState<'intro' | 'question' | 'listening' | 'processing' | 'success' | 'fail'>('intro');
    const [question, setQuestion] = useState("");
    const [userAnswer, setUserAnswer] = useState("");
    const [feedback, setFeedback] = useState("");
    const [isSpeaking, setIsSpeaking] = useState(false);

    // Speech Recog Setup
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
                setUserAnswer(transcript);
                handleSubmit(transcript);
            };

            recognitionRef.current.onerror = (e: any) => {
                console.error("Speech error", e);
                setStep('question'); // Retry
            };
        }
    }, []);

    const speak = (text: string) => {
        setIsSpeaking(true);
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.onend = () => setIsSpeaking(false);
        window.speechSynthesis.speak(utterance);
    };

    const generateQuestion = async () => {
        setStep('processing');
        try {
            const res = await fetch('/api/viva/generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ context: moduleContext })
            });
            const data = await res.json();
            setQuestion(data.question);
            setStep('question');
            speak(data.question);
        } catch (e) {
            console.error(e);
            setQuestion("What was the main takeaway from this lesson?"); // Fallback
            setStep('question');
        }
    };

    const startListening = () => {
        setStep('listening');
        recognitionRef.current?.start();
    };

    const handleSubmit = async (answer: string) => {
        setStep('processing');
        try {
            const res = await fetch('/api/viva/verify', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    question,
                    answer,
                    context: moduleContext,
                    courseId,
                    moduleId
                })
            });
            const data = await res.json();

            if (data.passed) {
                setFeedback(data.feedback || "Great job! That's correct.");
                speak(data.feedback || "Great job!");
                setStep('success');
            } else {
                setFeedback(data.feedback || "Not quite. Try again.");
                speak(data.feedback || "Not quite. Try again.");
                setStep('fail');
            }
        } catch (e) {
            console.error(e);
            setStep('fail');
        }
    };

    return (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <AnimatePresence mode="wait">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="w-full max-w-lg"
                >
                    <Card className="bg-white/95 backdrop-blur-xl border-white/20 shadow-2xl overflow-hidden relative">
                        {/* Decorative Gradient Blob */}
                        <div className="absolute -top-20 -right-20 w-40 h-40 bg-purple-500/20 rounded-full blur-3xl"></div>
                        <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-blue-500/20 rounded-full blur-3xl"></div>

                        <div className="p-8 relative z-10 text-center space-y-6">

                            {step === 'intro' && (
                                <>
                                    <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <Mic className="h-8 w-8 text-blue-600" />
                                    </div>
                                    <h2 className="text-2xl font-bold text-gray-900">Oral Viva Required</h2>
                                    <p className="text-gray-600">
                                        To ensure you've mastered this module, please answer a quick question from the AI Tutor.
                                    </p>
                                    <div className="flex gap-3 justify-center pt-2">
                                        {onCancel && <Button variant="outline" onClick={onCancel}>Review Module</Button>}
                                        <Button className="bg-blue-600 hover:bg-blue-700 px-8" onClick={generateQuestion}>
                                            Start Viva <ArrowRight className="ml-2 h-4 w-4" />
                                        </Button>
                                    </div>
                                </>
                            )}

                            {(step === 'question' || step === 'listening') && (
                                <>
                                    <div className="text-sm font-semibold text-blue-600 uppercase tracking-wider mb-2">AI Tutor Asks</div>
                                    <h3 className="text-xl font-medium text-gray-800 leading-relaxed">
                                        "{question}"
                                    </h3>

                                    <div className="h-24 flex items-center justify-center">
                                        {step === 'listening' ? (
                                            <div className="flex items-center gap-1">
                                                {[1, 2, 3, 4, 5].map(i => (
                                                    <motion.div
                                                        key={i}
                                                        animate={{ height: [10, 40, 10] }}
                                                        transition={{ repeat: Infinity, duration: 0.8, delay: i * 0.1 }}
                                                        className="w-2 bg-red-500 rounded-full"
                                                    />
                                                ))}
                                                <span className="ml-3 text-red-500 font-bold animate-pulse">Listening...</span>
                                            </div>
                                        ) : (
                                            <Button size="lg" className="rounded-full w-16 h-16 bg-red-500 hover:bg-red-600 shadow-lg hover:scale-105 transition-all" onClick={startListening}>
                                                <Mic className="h-8 w-8 text-white" />
                                            </Button>
                                        )}
                                    </div>
                                    <p className="text-xs text-gray-400">Tap mic to speak your answer</p>
                                </>
                            )}

                            {step === 'processing' && (
                                <div className="py-10">
                                    <Loader2 className="h-10 w-10 text-blue-600 animate-spin mx-auto mb-4" />
                                    <p className="text-gray-500 font-medium">Analyzing your answer...</p>
                                </div>
                            )}

                            {step === 'success' && (
                                <>
                                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <CheckCircle2 className="h-8 w-8 text-green-600" />
                                    </div>
                                    <h2 className="text-2xl font-bold text-gray-900">Correct!</h2>
                                    <p className="text-gray-600">{feedback}</p>
                                    <Button className="bg-green-600 hover:bg-green-700 w-full mt-4" onClick={onComplete}>
                                        Continue to Next Module
                                    </Button>
                                </>
                            )}

                            {step === 'fail' && (
                                <>
                                    <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <XCircle className="h-8 w-8 text-red-600" />
                                    </div>
                                    <h2 className="text-2xl font-bold text-gray-900">Not Quite...</h2>
                                    <p className="text-gray-600 mb-4">{feedback}</p>
                                    <div className="flex gap-3 justify-center">
                                        <Button variant="outline" onClick={() => setStep('question')}>Try Again</Button>
                                        <Button variant="ghost" className="text-gray-500" onClick={onCancel}>Review Material</Button>
                                    </div>
                                </>
                            )}

                        </div>
                    </Card>
                </motion.div>
            </AnimatePresence>
        </div>
    );
}
