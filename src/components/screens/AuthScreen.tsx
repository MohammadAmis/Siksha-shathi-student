import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useApp } from '@/context/AppContext';
import { Loader2, ArrowRight, BookOpen, Shield, GraduationCap } from 'lucide-react';

export function AuthScreen() {
    const { setCurrentScreen, setUserId, setUserName, setIsAuthenticated, setStudentProfile } = useApp();
    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState<'signup' | 'login'>('signup');

    // Registration State
    const [regData, setRegData] = useState({
        name: '',
        email: '',
        password: '',
        grade: '',
        board: '',
        state: ''
    });

    // Login State (Placeholder for now, or Email/Pass)
    const [loginData, setLoginData] = useState({
        email: 'adimugeera@gmail.com',
        password: '11111111'
    });

    const handleRegister = async () => {
        if (!regData.name || !regData.email || !regData.password || !regData.grade || !regData.board || !regData.state) {
            alert("Please fill all fields to create your secure profile.");
            return;
        }

        setLoading(true);
        try {
            const response = await fetch('/api/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(regData)
            });

            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Registration failed');

            setUserId(data.userId);
            setUserName(data.name); // This will be the pseudonym
            setIsAuthenticated(true);

            // If profile is returned, set it
            if (data.profile) {
                setStudentProfile({
                    name: data.name,
                    classLevel: data.profile.grade,
                    board: data.profile.board,
                    state: data.profile.state,
                    stream: 'Science', // Default or derived
                    dailyStudyTime: 60
                });
            }

            setCurrentScreen('dashboard');

        } catch (error: any) {
            alert(error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleLogin = async () => {
        if (!loginData.email || !loginData.password) {
            alert("Please enter email and password");
            return;
        }

        setLoading(true);
        try {
            const response = await fetch('/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(loginData)
            });

            const data = await response.json();
            if (!response.ok) throw new Error(data.error || 'Login failed');

            setUserId(data.userId);
            setUserName(data.name);
            setIsAuthenticated(true);
            if (data.profile) setStudentProfile(data.profile);

            setCurrentScreen('dashboard');
        } catch (error: any) {
            alert(error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen">
            {/* Left Side - Branding */}
            <div className="hidden lg:flex w-1/2 bg-blue-600 relative overflow-hidden flex-col justify-between p-12 text-white">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800" />

                {/* Abstract Pattern */}
                <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl translate-x-1/2 -translate-y-1/2" />
                <div className="absolute bottom-0 left-0 w-96 h-96 bg-indigo-500/30 rounded-full blur-3xl -translate-x-1/2 translate-y-1/2" />

                <div className="relative z-10">
                    <div className="flex items-center gap-3 text-2xl font-bold mb-2">
                        <div className="p-2 bg-white/20 rounded-lg backdrop-blur-md">
                            <BookOpen className="h-6 w-6" />
                        </div>
                        SmartShiksha
                    </div>
                </div>

                <div className="relative z-10 max-w-lg">
                    <h1 className="text-5xl font-bold mb-6 leading-tight">
                        Privacy-First <br />
                        <span className="text-blue-200">Learning Journey</span>
                    </h1>
                    <p className="text-blue-100 text-lg mb-8 leading-relaxed">
                        Your real identity is safe. We assign a unique Avatar Name for all public interactions.
                    </p>

                    <div className="space-y-4">
                        <div className="flex items-start gap-4 p-4 bg-white/10 rounded-xl backdrop-blur-sm border border-white/10">
                            <Shield className="h-6 w-6 text-blue-300 mt-1" />
                            <div>
                                <h3 className="font-bold text-lg">Identity Protection</h3>
                                <p className="text-blue-200 text-sm">We collect your details but you are represented by a secure, alternate identity.</p>
                            </div>
                        </div>

                        <div className="flex items-start gap-4 p-4 bg-white/10 rounded-xl backdrop-blur-sm border border-white/10">
                            <GraduationCap className="h-6 w-6 text-blue-300 mt-1" />
                            <div>
                                <h3 className="font-bold text-lg">Academic Identity Only</h3>
                                <p className="text-blue-200 text-sm">Grade, board, and state shape your learning path.</p>
                            </div>
                        </div>

                        <div className="flex items-start gap-4 p-4 bg-white/10 rounded-xl backdrop-blur-sm border border-white/10">
                            <BookOpen className="h-6 w-6 text-blue-300 mt-1" />
                            <div>
                                <h3 className="font-bold text-lg">AI-Powered Personalization</h3>
                                <p className="text-blue-200 text-sm">Adaptive learning paths tailored to your unique style.</p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="relative z-10 text-sm text-blue-200/60">
                    © 2026 SmartShiksha AI. Ensuring student privacy.
                </div>
            </div>

            {/* Right Side - Auth Forms */}
            <div className="w-full lg:w-1/2 bg-white flex items-center justify-center p-8">
                <div className="w-full max-w-md space-y-8">

                    {/* Simplified Tab Switcher */}
                    <div className="flex bg-gray-100 p-1 rounded-xl mb-8">
                        <button
                            onClick={() => setActiveTab('signup')}
                            className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all ${activeTab === 'signup'
                                ? 'bg-white text-blue-600 shadow-sm'
                                : 'text-gray-500 hover:text-gray-700'
                                }`}
                        >
                            Sign Up
                        </button>
                        <button
                            onClick={() => setActiveTab('login')}
                            className={`flex-1 py-2.5 text-sm font-semibold rounded-lg transition-all ${activeTab === 'login'
                                ? 'bg-white text-blue-600 shadow-sm'
                                : 'text-gray-500 hover:text-gray-700'
                                }`}
                        >
                            Log In
                        </button>
                    </div>

                    {activeTab === 'signup' ? (
                        <div className="space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
                            <div className="text-center mb-8">
                                <h2 className="text-3xl font-bold text-gray-900">Start Learning!</h2>
                                <p className="text-gray-500 mt-2">Create your secure profile.</p>
                            </div>

                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <Label className="text-gray-700 font-medium">Full Name (Private)</Label>
                                    <Input
                                        placeholder="John Doe"
                                        className="h-12 bg-gray-50 border-gray-200"
                                        value={regData.name}
                                        onChange={(e) => setRegData({ ...regData, name: e.target.value })}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label className="text-gray-700 font-medium">Email Address</Label>
                                    <Input
                                        type="email"
                                        placeholder="john@example.com"
                                        className="h-12 bg-gray-50 border-gray-200"
                                        value={regData.email}
                                        onChange={(e) => setRegData({ ...regData, email: e.target.value })}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label className="text-gray-700 font-medium">Password</Label>
                                    <Input
                                        type="password"
                                        placeholder="••••••••"
                                        className="h-12 bg-gray-50 border-gray-200"
                                        value={regData.password}
                                        onChange={(e) => setRegData({ ...regData, password: e.target.value })}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label className="text-gray-700 font-medium">Grade / Class</Label>
                                    <Select
                                        value={regData.grade}
                                        onValueChange={(val) => setRegData({ ...regData, grade: val })}
                                    >
                                        <SelectTrigger className="h-12 bg-gray-50 border-gray-200 focus:ring-blue-500">
                                            <SelectValue placeholder="Select your grade" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {[9, 10, 11, 12].map(g => (
                                                <SelectItem key={g} value={g.toString()}>Class {g}</SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label className="text-gray-700 font-medium">Education Board</Label>
                                        <Select
                                            value={regData.board}
                                            onValueChange={(val) => setRegData({ ...regData, board: val })}
                                        >
                                            <SelectTrigger className="h-12 bg-gray-50 border-gray-200 focus:ring-blue-500">
                                                <SelectValue placeholder="Select" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="CBSE">CBSE</SelectItem>
                                                <SelectItem value="ICSE">ICSE</SelectItem>
                                                <SelectItem value="State">State</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>

                                    <div className="space-y-2">
                                        <Label className="text-gray-700 font-medium">State / Region</Label>
                                        <Select
                                            value={regData.state}
                                            onValueChange={(val) => setRegData({ ...regData, state: val })}
                                        >
                                            <SelectTrigger className="h-12 bg-gray-50 border-gray-200 focus:ring-blue-500">
                                                <SelectValue placeholder="Select" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="Delhi">Delhi</SelectItem>
                                                <SelectItem value="Maharashtra">Maharashtra</SelectItem>
                                                <SelectItem value="Karnataka">Karnataka</SelectItem>
                                                <SelectItem value="Tamil Nadu">Tamil Nadu</SelectItem>
                                                <SelectItem value="Other">Other</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>
                            </div>

                            <Button
                                className="w-full h-12 text-lg bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-600/20"
                                onClick={handleRegister}
                                disabled={loading}
                            >
                                {loading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : null}
                                Create Secure Account
                                <ArrowRight className="ml-2 h-5 w-5" />
                            </Button>
                        </div>
                    ) : (
                        <div className="space-y-6 animate-in fade-in slide-in-from-left-4 duration-300">
                            <div className="text-center mb-8">
                                <h2 className="text-3xl font-bold text-gray-900">Welcome Back!</h2>
                                <p className="text-gray-500 mt-2">Enter your credentials to continue.</p>
                            </div>

                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <Label className="text-gray-700">Email Address</Label>
                                    <Input
                                        type="email"
                                        placeholder="Enter your email"
                                        className="h-12 bg-gray-50 border-gray-200"
                                        value={loginData.email}
                                        onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-gray-700">Password</Label>
                                    <Input
                                        type="password"
                                        placeholder="••••••••"
                                        className="h-12 bg-gray-50 border-gray-200"
                                        value={loginData.password}
                                        onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                                    />
                                </div>
                            </div>

                            <Button
                                className="w-full h-12 text-lg bg-gray-900 hover:bg-gray-800"
                                onClick={handleLogin}
                                disabled={loading}
                            >
                                {loading && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
                                Log In
                            </Button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
