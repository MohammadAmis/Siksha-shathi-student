import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useApp } from '@/context/AppContext';
import { Loader2, ArrowRight } from 'lucide-react';

export function RegisterScreen() {
    const { setCurrentScreen, setUserId, setUserName, setIsAuthenticated } = useApp();
    const [loading, setLoading] = useState(false);
    const [anonLoading, setAnonLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: ''
    });

    const handleRegister = async () => {
        if (!formData.name || !formData.email || !formData.password) {
            alert("Please fill all fields");
            return;
        }

        setLoading(true);
        try {
            const response = await fetch('/api/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Registration failed');
            }

            // Success
            setUserId(data.userId);
            setUserName(data.name);
            setIsAuthenticated(true);
            setCurrentScreen('onboarding');

        } catch (error: any) {
            console.error('Registration error:', error);
            alert(error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleAnonymousLogin = async () => {
        setAnonLoading(true);
        try {
            const response = await fetch('/api/register-anonymous', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' }
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Anonymous login failed');
            }

            setUserId(data.userId);
            setUserName(data.name);
            setIsAuthenticated(true);
            setCurrentScreen('onboarding');

        } catch (error: any) {
            console.error('Anonymous login error:', error);
            alert(error.message);
        } finally {
            setAnonLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-black flex items-center justify-center p-4">
            <Card className="w-full max-w-md glass-card text-white border-0">
                <CardHeader>
                    <CardTitle className="text-3xl font-bold text-center bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-400">
                        Join Shiksha Saathi
                    </CardTitle>
                    <p className="text-center text-gray-300">
                        Create your AI-powered learning journey
                    </p>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="name" className="text-gray-200">Full Name</Label>
                        <Input
                            id="name"
                            placeholder="John Doe"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            className="bg-white/10 border-white/20 text-white placeholder:text-gray-400"
                        />
                    </div>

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
                        onClick={handleRegister}
                        disabled={loading || anonLoading}
                    >
                        {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                        Create Account
                        <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>

                    <div className="relative my-4">
                        <div className="absolute inset-0 flex items-center">
                            <span className="w-full border-t border-white/20" />
                        </div>
                        <div className="relative flex justify-center text-xs uppercase">
                            <span className="bg-transparent px-2 text-gray-400 font-medium">
                                Or start instantly
                            </span>
                        </div>
                    </div>

                    <Button
                        variant="outline"
                        className="w-full glass-button text-white hover:text-white hover:bg-white/20 border-white/30"
                        size="lg"
                        onClick={handleAnonymousLogin}
                        disabled={loading || anonLoading}
                    >
                        {anonLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                        Stay Anonymous & Start
                    </Button>

                    <div className="text-center mt-4">
                        <p className="text-sm text-gray-400">
                            Already have an account?{' '}
                            <button
                                onClick={() => setCurrentScreen('login')}
                                className="text-blue-400 hover:text-blue-300 hover:underline font-medium transition-colors"
                            >
                                Log In
                            </button>
                        </p>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
