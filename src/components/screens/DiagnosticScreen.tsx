import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Slider } from '@/components/ui/slider';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Heart, CheckCircle2, ArrowRight, Loader2 } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { GeminiService } from '@/services/GeminiService';

export function DiagnosticScreen() {
  const { setCurrentScreen, diagnosticAnswers, setDiagnosticAnswers } = useApp();
  const [questions, setQuestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [confidence, setConfidence] = useState([3]);
  const [showFeedback, setShowFeedback] = useState(false);

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        setLoading(true);
        // Mixed topics for diagnostic
        const chemistry = await GeminiService.generateDiagnosticQuestions('Chemistry - Mole Concept', 'easy');
        const physics = await GeminiService.generateDiagnosticQuestions('Physics - Newton Laws', 'easy');
        // Combine them (just taking first 2 from each for quick demo)
        setQuestions([...chemistry.slice(0, 2), ...physics.slice(0, 2)]);
      } catch (error) {
        console.error(error);
        // Fallback or error state could be handled here
      } finally {
        setLoading(false);
      }
    };
    fetchQuestions();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-10 w-10 animate-spin mx-auto text-primary mb-4" />
          <p className="text-muted-foreground">Preparing your diagnostic test...</p>
        </div>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <p className="text-xl text-foreground font-semibold mb-2">Failed to load questions</p>
          <p className="text-muted-foreground mb-4">
            The AI service is currently busy or unavailable. Please try again in a few moments.
          </p>
          <Button onClick={() => window.location.reload()}>Try Again</Button>
        </div>
      </div>
    );
  }

  const question = questions[currentQuestion];
  const progress = ((currentQuestion + 1) / questions.length) * 100;

  const handleNext = () => {
    if (selectedAnswer) {
      setDiagnosticAnswers({
        ...diagnosticAnswers,
        [question.id]: selectedAnswer,
      });
    }

    setShowFeedback(true);
    setTimeout(() => {
      setShowFeedback(false);
      if (currentQuestion < questions.length - 1) {
        setCurrentQuestion(currentQuestion + 1);
        setSelectedAnswer(null);
        setConfidence([3]);
      } else {
        setCurrentScreen('analysis');
      }
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <div className="p-4 bg-card border-b border-border">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-foreground">
              Question {currentQuestion + 1} / {questions.length}
            </span>
            <span className="text-sm text-muted-foreground px-3 py-1 bg-muted rounded-full">
              {question.subject}
            </span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>
      </div>

      {/* Reassurance Banner */}
      <div className="max-w-2xl mx-auto w-full px-4 pt-4">
        <div className="flex items-center gap-3 bg-success/10 text-success rounded-xl p-3 mb-6">
          <Heart className="h-5 w-5 flex-shrink-0" />
          <p className="text-sm">No penalty for wrong answers • This test does not judge you</p>
        </div>
      </div>

      {/* Question Card */}
      <div className="flex-1 flex items-center justify-center p-4">
        <Card className="w-full max-w-2xl shadow-lg border-border">
          <CardContent className="p-6 md:p-8">
            {showFeedback ? (
              <div className="text-center py-12">
                <div className="w-20 h-20 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 className="h-10 w-10 text-success" />
                </div>
                <p className="text-xl font-medium text-foreground">Well done! 👏</p>
                <p className="text-muted-foreground mt-2">Let's move to the next question</p>
              </div>
            ) : (
              <>
                <h2 className="text-xl md:text-2xl font-semibold text-foreground mb-8 leading-relaxed">
                  {question.question}
                </h2>

                <RadioGroup
                  value={selectedAnswer || ''}
                  onValueChange={setSelectedAnswer}
                  className="space-y-3"
                >
                  {question.options.map((option, index) => (
                    <div key={index} className="relative">
                      <RadioGroupItem
                        value={option}
                        id={`option-${index}`}
                        className="peer sr-only"
                      />
                      <Label
                        htmlFor={`option-${index}`}
                        className="flex items-center gap-4 rounded-xl border-2 border-border bg-card p-4 cursor-pointer transition-all peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/5 hover:bg-muted/50"
                      >
                        <span className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-sm font-medium text-muted-foreground">
                          {String.fromCharCode(65 + index)}
                        </span>
                        <span className="text-foreground font-medium">{option}</span>
                      </Label>
                    </div>
                  ))}
                </RadioGroup>

                {/* Confidence Slider */}
                <div className="mt-8 p-4 bg-muted/30 rounded-xl">
                  <Label className="text-sm text-muted-foreground mb-4 block">
                    How sure were you? (optional)
                  </Label>
                  <div className="flex items-center gap-4">
                    <span className="text-sm text-muted-foreground">😕</span>
                    <Slider
                      value={confidence}
                      onValueChange={setConfidence}
                      max={5}
                      min={1}
                      step={1}
                      className="flex-1"
                    />
                    <span className="text-sm text-muted-foreground">😊</span>
                  </div>
                </div>

                <Button
                  onClick={handleNext}
                  disabled={!selectedAnswer}
                  className="w-full mt-6 h-12"
                  size="lg"
                >
                  <span>Next Question</span>
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
