import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import {
    Play,
    CheckCircle2,
    Lock,
    FileText,
    ChevronRight,
    ArrowLeft,
    ShieldAlert,
    Clock
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Mic, PenTool, LayoutList } from "lucide-react";
import { AICopilot } from "@/components/features/AICopilot";
import { NotesPanel } from "@/components/features/NotesPanel";

import { OralVivaOverlay } from "@/components/features/OralVivaOverlay";

export function ModulePlayerScreen() {
    const { setCurrentScreen, selectedCourseId } = useApp();
    const courseId = selectedCourseId || '697cfd1182565992cf70a092'; // Fallback to Blockchain ID for safety if reload
    const [modules, setModules] = useState<any[]>([]);
    const [activeModule, setActiveModule] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("modules");
    const [showViva, setShowViva] = useState(false);

    // Quiz State
    const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});
    const [quizResult, setQuizResult] = useState<{ score: number, passed: boolean } | null>(null);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [questionTimeLeft, setQuestionTimeLeft] = useState(30);

    // Anti-Skip State
    const [videoProgress, setVideoProgress] = useState(0);
    const [canAdvance, setCanAdvance] = useState(false);
    const [timeLeft, setTimeLeft] = useState(0); // For text modules
    const videoRef = useRef<HTMLVideoElement>(null);

    useEffect(() => {
        fetchCourse();
    }, [courseId]);

    // Reset state when changing modules
    useEffect(() => {
        if (activeModule) {
            setCanAdvance(activeModule.isCompleted);
            setVideoProgress(0);
            setQuizAnswers({});
            setQuizResult(null);
            setCurrentQuestionIndex(0);
            setQuestionTimeLeft(30);

            if (activeModule.type === 'text' && !activeModule.isCompleted) {
                // Use DB duration or estimate (200 words/min)
                const estimated = activeModule.duration || Math.ceil((activeModule.content?.split(' ').length || 100) / 200 * 60);
                setTimeLeft(estimated);
            } else if (activeModule.type === 'quiz' && !activeModule.isCompleted) {
                setTimeLeft(activeModule.duration || 600); // Default 10 mins if missing
            } else {
                setTimeLeft(0);
            }
        }
    }, [activeModule]);

    useEffect(() => {
        let interval: NodeJS.Timeout;

        // Global Timer for Text
        if (activeModule?.type === 'text' && !canAdvance && timeLeft > 0) {
            interval = setInterval(() => {
                setTimeLeft((prev) => {
                    if (prev <= 1) {
                        setCanAdvance(true);
                        clearInterval(interval);
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        }

        // PER-QUESTION Timer for Quiz
        if (activeModule?.type === 'quiz' && !quizResult) {
            interval = setInterval(() => {
                setQuestionTimeLeft((prev) => {
                    if (prev <= 1) {
                        // Time's up for this question -> Auto Advance
                        handleNextQuestion();
                        return 30; // Reset for next
                    }
                    return prev - 1;
                });
            }, 1000);
        }

        return () => clearInterval(interval);
    }, [activeModule, canAdvance, timeLeft, quizResult, currentQuestionIndex]);

    const handleNextQuestion = () => {
        if (!activeModule?.questions) return;

        if (currentQuestionIndex < activeModule.questions.length - 1) {
            setCurrentQuestionIndex(prev => prev + 1);
            setQuestionTimeLeft(30);
        } else {
            // Last question - Auto Submit
            submitQuiz();
        }
    };

    const submitQuiz = () => {
        if (!activeModule?.questions) return;
        let correct = 0;
        activeModule.questions.forEach((q: any, idx: number) => {
            const answerKey = q.id || idx;
            if (quizAnswers[answerKey] === q.correctAnswer) correct++;
        });
        const score = (correct / activeModule.questions.length) * 100;
        setQuizResult({ score, passed: score >= 70 });
    };


    const fetchCourse = async () => {
        try {
            const res = await fetch(`/api/course/${courseId}`);
            const data = await res.json();
            if (data.modules && data.modules.length > 0) {
                let allModules = [...data.modules];

                // Normalize Quizzes into Modules if they exist separately
                if (data.quizzes && data.quizzes.length > 0) {
                    const normalizedQuizzes = data.quizzes.map((q: any) => ({
                        ...q,
                        _id: q._id || { $oid: `quiz-${Date.now()}` }, // Ensure ID
                        type: 'quiz',
                        duration: q.timeLimit ? q.timeLimit * 60 : 600, // Default 10m
                        isCompleted: false, // Track locally for now
                        isLocked: false
                    }));
                    allModules = [...allModules, ...normalizedQuizzes];
                }

                setModules(allModules);
                // Find first unlocked or Incomplete module
                const nextUp = allModules.find((m: any) => !m.isCompleted && !m.isLocked) || allModules[0];
                setActiveModule(nextUp);
                setCanAdvance(nextUp.isCompleted);
            }
            setLoading(false);
        } catch (e) {
            console.error("Failed to load modules", e);
        }
    };

    const handleTimeUpdate = () => {
        if (videoRef.current && activeModule?.type === 'video') {
            const progress = (videoRef.current.currentTime / videoRef.current.duration) * 100;
            setVideoProgress(progress);

            // Mark watch completion at 90%
            if (progress > 90 && !canAdvance) {
                setCanAdvance(true);
            }
        }
    };

    const preventSeeking = (e: any) => {
        // Simple anti-skip: if they try to seek ahead of what they've watched (tracked by state), revert.
        // (Simplified for this MVP: just disable controls or reset if jumping too far)
        // For now, let's rely on the "Next" button being disabled.
    };

    const handleModuleComplete = async () => {
        // Optimistic Update
        const updatedModules = modules.map(m =>
            m._id.$oid === activeModule._id.$oid ? { ...m, isCompleted: true } : m
        );
        // Unlock next
        const currentIndex = modules.findIndex(m => m._id.$oid === activeModule._id.$oid);
        if (currentIndex + 1 < modules.length) {
            updatedModules[currentIndex + 1].isLocked = false;
        }
        setModules(updatedModules);

        // Server Update
        await fetch('/api/progress/update', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                courseId: courseId,
                moduleId: activeModule._id.$oid
            })
        });

        // Move to Next
        if (currentIndex + 1 < modules.length) {
            setActiveModule(updatedModules[currentIndex + 1]);
        }
    };

    const formatTime = (seconds: number) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m}:${s < 10 ? '0' : ''}${s}`;
    };

    if (loading) return <div className="p-10 text-center">Loading Class...</div>;

    return (
        <div className="flex h-screen bg-gray-50 font-sans overflow-hidden">

            {/* Sidebar: Module List / AI / Notes */}
            <aside className="w-96 bg-white border-r border-gray-100 flex flex-col shadow-xl z-20 h-full">
                <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-white shrink-0">
                    <Button variant="ghost" size="sm" className="pl-0 hover:bg-transparent hover:text-blue-600" onClick={() => setCurrentScreen('progress')}>
                        <ArrowLeft className="mr-2 h-4 w-4" /> Back
                    </Button>
                    <div className="text-xs font-bold text-gray-400 uppercase tracking-wider">Course Player</div>
                </div>

                <Tabs defaultValue="modules" className="flex-1 flex flex-col overflow-hidden min-h-0 w-full" onValueChange={setActiveTab}>
                    <div className="px-4 pt-2">
                        <TabsList className="grid w-full grid-cols-3 bg-gray-100/80 p-1 rounded-xl">
                            <TabsTrigger value="modules" className="data-[state=active]:bg-white data-[state=active]:shadow-sm rounded-lg text-xs font-medium"><LayoutList className="h-3.5 w-3.5 mr-2" />Menu</TabsTrigger>
                            <TabsTrigger value="ai" className="data-[state=active]:bg-white data-[state=active]:shadow-sm rounded-lg text-xs font-medium"><Mic className="h-3.5 w-3.5 mr-2" />AI Tutor</TabsTrigger>
                            <TabsTrigger value="notes" className="data-[state=active]:bg-white data-[state=active]:shadow-sm rounded-lg text-xs font-medium"><PenTool className="h-3.5 w-3.5 mr-2" />Notes</TabsTrigger>
                        </TabsList>
                    </div>

                    <TabsContent value="modules" className="flex-1 flex-col overflow-hidden mt-0 hidden data-[state=active]:flex">
                        <div className="flex-1 overflow-y-auto p-4 space-y-3">
                            {/* Module List (Existing Logic) */}
                            <div className="mb-4">
                                <h3 className="font-bold text-lg text-gray-900 leading-tight mb-1">{activeModule?.title || 'Course Content'}</h3>
                                <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden mt-2">
                                    <div className="h-full bg-green-500 transition-all duration-500"
                                        style={{ width: `${(modules.filter(m => m.isCompleted).length / modules.length) * 100}%` }}></div>
                                </div>
                            </div>

                            {modules.map((module, idx) => (
                                <div
                                    key={idx}
                                    className={`p-3 rounded-xl border transition-all cursor-pointer ${activeModule?._id.$oid === module._id.$oid
                                        ? 'bg-blue-50 border-blue-200 ring-1 ring-blue-100'
                                        : module.isLocked
                                            ? 'bg-gray-50 border-gray-100 opacity-60 cursor-not-allowed'
                                            : 'bg-white border-gray-100 hover:border-gray-200'
                                        }`}
                                    onClick={() => !module.isLocked && setActiveModule(module)}
                                >
                                    <div className="flex items-start gap-3">
                                        <div className={`mt-0.5 p-1.5 rounded-lg ${module.isCompleted ? 'bg-green-100 text-green-600' :
                                            module.isLocked ? 'bg-gray-100 text-gray-400' :
                                                'bg-blue-100 text-blue-600'
                                            }`}>
                                            {module.isCompleted ? <CheckCircle2 className="h-3.5 w-3.5" /> :
                                                module.isLocked ? <Lock className="h-3.5 w-3.5" /> :
                                                    module.type === 'video' ? <Play className="h-3.5 w-3.5" /> : <FileText className="h-3.5 w-3.5" />}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h4 className={`text-sm font-semibold truncate ${activeModule?._id.$oid === module._id.$oid ? 'text-blue-900' : 'text-gray-700'}`}>
                                                {module.title}
                                            </h4>
                                            <p className="text-[10px] text-gray-500 mt-0.5">{Math.floor((module.duration || 60) / 60)}m • {module.type}</p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </TabsContent>

                    <TabsContent value="ai" className="flex-1 flex-col overflow-hidden mt-0 hidden data-[state=active]:flex h-full">
                        <AICopilot context={activeModule?.content || activeModule?.description || "General Course Query"} />
                    </TabsContent>

                    <TabsContent value="notes" className="flex-1 flex-col overflow-hidden mt-0 hidden data-[state=active]:flex h-full">
                        <NotesPanel moduleId={activeModule?._id.$oid} />
                    </TabsContent>
                </Tabs>
            </aside>

            {/* Main Content: Player */}
            <main className="flex-1 flex flex-col h-full overflow-hidden">
                <div className="flex-1 overflow-y-auto p-8">
                    <div className="max-w-4xl mx-auto">
                        <header className="mb-6">
                            <h1 className="text-3xl font-bold text-gray-900 mb-2">{activeModule?.title}</h1>
                            <div className="flex items-center gap-2 text-sm text-gray-500">
                                <span className="px-2 py-1 bg-gray-100 rounded text-gray-600 font-medium uppercase text-xs">{activeModule?.type}</span>
                                {activeModule?.isCompleted && <span className="text-green-600 flex items-center gap-1"><CheckCircle2 className="h-3 w-3" /> Completed</span>}
                            </div>
                        </header>

                        <Card className="overflow-hidden border-0 shadow-lg bg-black aspect-video relative group">
                            {activeModule?.type === 'video' ? (
                                <video
                                    ref={videoRef}
                                    src={activeModule.contentUrl}
                                    className="w-full h-full object-cover"
                                    controls
                                    onTimeUpdate={handleTimeUpdate}
                                    onSeeking={preventSeeking}
                                />
                            ) : activeModule?.type === 'quiz' ? (
                                <div className="w-full h-full bg-white p-10 overflow-y-auto relative flex flex-col">
                                    <div className="flex justify-between items-center mb-6">
                                        <div className="flex flex-col">
                                            <h3 className="text-xl font-bold text-gray-900">Quiz: {activeModule.title}</h3>
                                            <span className="text-sm text-gray-500">Question {currentQuestionIndex + 1} of {activeModule.questions?.length}</span>
                                        </div>
                                        {!quizResult && (
                                            <div className={`px-4 py-2 rounded-lg font-mono font-bold text-lg flex items-center gap-2 ${questionTimeLeft < 10 ? 'bg-red-100 text-red-600 animate-pulse' : 'bg-blue-50 text-blue-600'
                                                }`}>
                                                <Clock className="h-5 w-5" />
                                                00:{questionTimeLeft.toString().padStart(2, '0')}
                                            </div>
                                        )}
                                    </div>

                                    {!quizResult ? (
                                        <div className="flex-1 flex flex-col justify-center max-w-2xl mx-auto w-full">
                                            {activeModule.questions && activeModule.questions[currentQuestionIndex] && (
                                                <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300" key={currentQuestionIndex}>
                                                    <p className="text-xl font-medium text-gray-800 leading-relaxed">
                                                        {activeModule.questions[currentQuestionIndex].question || activeModule.questions[currentQuestionIndex].text}
                                                    </p>
                                                    <div className="grid gap-3">
                                                        {activeModule.questions[currentQuestionIndex].options.map((opt: string) => {
                                                            const qId = activeModule.questions[currentQuestionIndex].id || currentQuestionIndex;
                                                            return (
                                                                <label key={opt} className={`flex items-center p-4 rounded-xl border-2 cursor-pointer transition-all hover:border-blue-300 hover:bg-blue-50 ${quizAnswers[qId] === opt
                                                                    ? 'bg-blue-50 border-blue-500 ring-1 ring-blue-500'
                                                                    : 'border-gray-200'
                                                                    }`}>
                                                                    <div className={`w-5 h-5 rounded-full border-2 mr-4 flex items-center justify-center ${quizAnswers[qId] === opt ? 'border-blue-600 bg-blue-600' : 'border-gray-300'}`}>
                                                                        {quizAnswers[qId] === opt && <div className="w-2 h-2 bg-white rounded-full" />}
                                                                    </div>
                                                                    <input
                                                                        type="radio"
                                                                        name={`q-${qId}`}
                                                                        className="hidden"
                                                                        onChange={() => setQuizAnswers({ ...quizAnswers, [qId]: opt })}
                                                                        checked={quizAnswers[qId] === opt}
                                                                    />
                                                                    <span className="text-gray-700 font-medium text-lg">{opt}</span>
                                                                </label>
                                                            );
                                                        })}
                                                    </div>
                                                </div>
                                            )}

                                            <div className="mt-8 flex justify-end">
                                                <Button
                                                    className="px-8 py-6 text-lg bg-blue-600 hover:bg-blue-700 rounded-xl"
                                                    onClick={handleNextQuestion}
                                                >
                                                    {currentQuestionIndex < (activeModule.questions?.length || 0) - 1 ? (
                                                        <>Next Question <ChevronRight className="ml-2 h-5 w-5" /></>
                                                    ) : (
                                                        <>Submit Quiz <CheckCircle2 className="ml-2 h-5 w-5" /></>
                                                    )}
                                                </Button>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="text-center py-10 animate-in zoom-in duration-300">
                                            <div className={`inline-flex p-4 rounded-full mb-6 ${quizResult.passed ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                                                {quizResult.passed ? <CheckCircle2 className="h-12 w-12" /> : <ShieldAlert className="h-12 w-12" />}
                                            </div>
                                            <h3 className="text-2xl font-bold mb-2">
                                                {quizResult.passed ? "Excellent! Module Completed." : "Keep Trying!"}
                                            </h3>
                                            <p className="text-gray-500 mb-8">
                                                You scored {Math.round(quizResult.score)}%.
                                                {quizResult.passed ? " You've unlocked the next step." : " Minimum 70% required to proceed."}
                                            </p>
                                            <Button
                                                className={`px-8 ${quizResult.passed ? 'bg-green-600 hover:bg-green-700' : 'bg-gray-900'}`}
                                                onClick={() => {
                                                    if (quizResult.passed) {
                                                        setCanAdvance(true);
                                                        // Ideally call backend update here
                                                    } else {
                                                        // Retry logic
                                                        setQuizResult(null);
                                                        setCurrentQuestionIndex(0);
                                                        setQuizAnswers({});
                                                        setQuestionTimeLeft(30);
                                                    }
                                                }}
                                            >
                                                {quizResult.passed ? "Continue Learning" : "Retry Quiz"}
                                            </Button>
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div className="w-full h-full bg-white p-10 overflow-y-auto prose">
                                    <h3>Reading Material</h3>
                                    <p>{activeModule?.content}</p>

                                    {!activeModule?.isCompleted && (
                                        <div className={`mt-10 p-6 rounded-xl border flex items-center gap-4 transition-colors ${timeLeft > 0 ? 'bg-blue-50 border-blue-100' : 'bg-green-50 border-green-100'
                                            }`}>
                                            <div className={`p-3 rounded-full ${timeLeft > 0 ? 'bg-blue-100 text-blue-600' : 'bg-green-100 text-green-600'}`}>
                                                {timeLeft > 0 ? <ShieldAlert className="h-6 w-6" /> : <CheckCircle2 className="h-6 w-6" />}
                                            </div>
                                            <div>
                                                <h4 className={`font-bold ${timeLeft > 0 ? 'text-blue-900' : 'text-green-900'}`}>
                                                    {timeLeft > 0 ? 'Minimum Reading Time Required' : 'Reading Completed'}
                                                </h4>
                                                <p className={`text-sm ${timeLeft > 0 ? 'text-blue-700' : 'text-green-700'}`}>
                                                    {timeLeft > 0
                                                        ? `Please read carefully. Button unlocks in ${formatTime(timeLeft)}`
                                                        : "You have spent the required time on this module. You can now proceed."}
                                                </p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Anti-Skip Overlay (Video Only) */}
                            {!canAdvance && !activeModule?.isCompleted && activeModule?.type === 'video' && (
                                <div className="absolute top-4 right-4 bg-black/70 backdrop-blur-md text-white px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-2">
                                    <ShieldAlert className="h-3 w-3 text-yellow-400" />
                                    Watch to unlock
                                </div>
                            )}
                        </Card>

                    </div>
                </div >

                {/* Fixed Action Bar */}
                <div className="p-4 border-t border-gray-100 bg-white flex justify-between items-center shrink-0">
                    <div className="text-sm font-medium text-gray-500">
                        {activeModule?.type === 'video' && (
                            <span>Progress: {Math.round(videoProgress)}% required to unlock next</span>
                        )}
                    </div>

                    {
                        activeModule?.isCompleted && (
                            <Button
                                variant="outline"
                                className="mr-2"
                                onClick={() => setShowViva(true)}
                            >
                                Retake Viva
                            </Button>
                        )
                    }

                    <Button
                        size="lg"
                        className={`pl-8 pr-6 gap-2 ${(activeModule?.isCompleted || (activeModule?.type === 'video' ? canAdvance : timeLeft <= 0))
                            ? 'bg-blue-600 hover:bg-blue-700'
                            : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                            }`}
                        disabled={!(activeModule?.isCompleted || (activeModule?.type === 'video' ? canAdvance : timeLeft <= 0))}
                        onClick={() => {
                            if (!activeModule?.isCompleted) {
                                setShowViva(true);
                            } else {
                                handleModuleComplete();
                            }
                        }}
                    >
                        {!activeModule?.isCompleted ? 'Take Viva & Unlock' : (modules.findIndex(m => m._id?.$oid === activeModule?._id?.$oid) === modules.length - 1 ? 'Finish Course' : 'Next Module')}
                        <ChevronRight className="h-5 w-5" />
                    </Button>
                </div >

                {/* Oral Viva Overlay */}
                {
                    showViva && (
                        <OralVivaOverlay
                            courseId={courseId}
                            moduleId={activeModule?._id?.$oid}
                            moduleContext={activeModule?.content || activeModule?.description || "Course Module Content"}
                            onComplete={() => {
                                setShowViva(false);
                                handleModuleComplete();
                            }}
                            onCancel={() => setShowViva(false)}
                        />
                    )
                }
            </main >

        </div >
    );
}
