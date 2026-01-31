import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useApp } from '@/context/AppContext';
import { Loader2, KeyRound } from 'lucide-react';

export function LoginScreen() {
    const { setCurrentScreen, setUserId, setUserName, setIsAuthenticated, setStudentProfile } = useApp();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        email: 'adimugeera@gmail.com',
        password: '11111111'
    });

    const handleLogin = async () => {
        if (!formData.email || !formData.password) {
            alert("Please fill all fields");
            return;
        }

        setLoading(true);
        try {
            const response = await fetch('/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Login failed');
            }

            // Success
            setUserId(data.userId);
            setUserName(data.name);
            setIsAuthenticated(true);

            if (data.profile) {
                setStudentProfile(data.profile);
                setCurrentScreen('dashboard'); // Go straight to Dashboard if profile exists
            } else {
                setCurrentScreen('onboarding'); // Setup profile if new user
            }

        } catch (error: any) {
            console.error('Login error:', error);
            alert(error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-black flex items-center justify-center p-4">
            <Card className="w-full max-w-md glass-card text-white border-0">
                <CardHeader>
                    <CardTitle className="text-3xl font-bold text-center bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-400">
                        Welcome Back
                    </CardTitle>
                    <p className="text-center text-gray-300">
                        Continue learning with Shiksha Saathi
                    </p>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="email" className="text-gray-200">Email Address</Label>
                        <Input
                            id="email"
                            type="email"
                            placeholder="john@example.com"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            className="bg-white/10 border-white/20 text-white placeholder:text-gray-400"
                        />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="password" className="text-gray-200">Password</Label>
                        <Input
                            id="password"
                            type="password"
                            placeholder="••••••••"
                            value={formData.password}
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            className="bg-white/10 border-white/20 text-white placeholder:text-gray-400"
                        />
                    </div>

                    <Button
                        className="w-full mt-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 border-0"
                        size="lg"
                        onClick={handleLogin}
                        disabled={loading}
                    >
                        {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <KeyRound className="mr-2 h-4 w-4" />}
                        Log In
                    </Button>

                    <div className="text-center mt-4">
                        <p className="text-sm text-gray-400">
                            Don't have an account?{' '}
                            <button
                                onClick={() => setCurrentScreen('register')}
                                className="text-blue-400 hover:text-blue-300 hover:underline font-medium transition-colors"
                            >
                                Sign Up
                            </button>
                        </p>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
