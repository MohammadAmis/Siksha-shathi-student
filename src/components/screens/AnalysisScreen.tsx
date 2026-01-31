import { useEffect, useState } from 'react';
import { Brain, Search, Calendar, Sparkles } from 'lucide-react';
import { useApp } from '@/context/AppContext';

const steps = [
  { icon: Search, text: 'Reviewing your answers...' },
  { icon: Brain, text: 'Identifying strong and weak topics...' },
  { icon: Calendar, text: 'Preparing today\'s plan...' },
  { icon: Sparkles, text: 'Almost done!' },
];

export function AnalysisScreen() {
  const { setCurrentScreen } = useApp();
  const [currentStep, setCurrentStep] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const stepInterval = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev < steps.length - 1) {
          return prev + 1;
        }
        return prev;
      });
    }, 1200);

    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev < 100) {
          return prev + 2;
        }
        return prev;
      });
    }, 80);

    const timeout = setTimeout(() => {
      setCurrentScreen('dashboard');
    }, 4500);

    return () => {
      clearInterval(stepInterval);
      clearInterval(progressInterval);
      clearTimeout(timeout);
    };
  }, [setCurrentScreen]);

  const CurrentIcon = steps[currentStep].icon;

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="text-center max-w-md">
        {/* Animated Icon */}
        <div className="relative mb-8">
          <div className="w-32 h-32 rounded-full bg-primary/10 flex items-center justify-center mx-auto animate-pulse">
            <CurrentIcon className="h-16 w-16 text-primary" />
          </div>
          {/* Orbiting dots */}
          <div className="absolute inset-0 animate-spin" style={{ animationDuration: '3s' }}>
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-primary/30" />
          </div>
          <div className="absolute inset-0 animate-spin" style={{ animationDuration: '4s', animationDirection: 'reverse' }}>
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-accent" />
          </div>
        </div>

        {/* Text */}
        <h2 className="text-2xl font-semibold text-foreground mb-3">
          AI Analysis
        </h2>
        <p className="text-lg text-muted-foreground mb-8 transition-all duration-300">
          {steps[currentStep].text}
        </p>

        {/* Progress Bar */}
        <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
          <div
            className="h-full bg-primary transition-all duration-100 rounded-full"
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Trust Message */}
        <p className="mt-8 text-sm text-muted-foreground">
          🔒 Your data is safe and will only be used for your learning
        </p>
      </div>
    </div>
  );
}
