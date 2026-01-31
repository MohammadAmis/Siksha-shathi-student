import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ArrowLeft, Send, MessageCircle, CheckCircle2 } from 'lucide-react';
import { useApp } from '@/context/AppContext';

const emotionOptions = [
  { emoji: '😕', label: 'Confused', description: 'I don\'t understand' },
  { emoji: '😣', label: 'Frustrated', description: 'It feels very difficult' },
  { emoji: '😐', label: 'Stuck', description: 'Just need a little help' },
  { emoji: '🤔', label: 'Curious', description: 'I want to know more' },
];

export function HelpScreen() {
  const { setCurrentScreen } = useApp();
  const [selectedEmotion, setSelectedEmotion] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = () => {
    if (selectedEmotion || message.trim()) {
      setIsSubmitted(true);
    }
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center">
            <div className="w-20 h-20 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="h-10 w-10 text-success" />
            </div>
            <h2 className="text-2xl font-semibold text-foreground mb-3">
              Message Sent! 📨
            </h2>
            <p className="text-muted-foreground mb-6">
              Teacher will reply soon. Keep studying until then!
            </p>
            <Button onClick={() => setCurrentScreen('dashboard')} className="w-full">
              Go to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border">
        <div className="max-w-2xl mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setCurrentScreen('dashboard')}
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="font-semibold text-foreground">Need Help?</h1>
              <p className="text-sm text-muted-foreground">Talk to your teacher</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6 space-y-6">
        {/* Reassurance */}
        <div className="flex items-center gap-3 bg-primary/5 rounded-xl p-4 border border-primary/20">
          <MessageCircle className="h-6 w-6 text-primary flex-shrink-0" />
          <p className="text-sm text-foreground">
            Don't be shy to ask! Every question is important 😊
          </p>
        </div>

        {/* Emotion Selection */}
        <div>
          <h2 className="text-lg font-medium text-foreground mb-4">
            How are you feeling?
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {emotionOptions.map((emotion) => (
              <button
                key={emotion.label}
                onClick={() => setSelectedEmotion(emotion.label)}
                className={`p-4 rounded-xl border-2 text-left transition-all ${selectedEmotion === emotion.label
                  ? 'border-primary bg-primary/5'
                  : 'border-border bg-card hover:bg-muted/50'
                  }`}
              >
                <span className="text-3xl block mb-2">{emotion.emoji}</span>
                <span className="font-medium text-foreground block">{emotion.label}</span>
                <span className="text-sm text-muted-foreground">{emotion.description}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Message Input */}
        <div>
          <h2 className="text-lg font-medium text-foreground mb-4">
            What's the issue? (optional)
          </h2>
          <Textarea
            placeholder="Tell us what you didn't understand..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="min-h-[120px] bg-card border-border text-foreground"
          />
        </div>

        {/* Quick Topics */}
        <div>
          <h2 className="text-lg font-medium text-foreground mb-4">
            Or select a topic
          </h2>
          <div className="flex flex-wrap gap-2">
            {['Mole Concept', 'Quadratic Equations', 'Newton\'s Laws', 'Organic Chemistry'].map((topic) => (
              <button
                key={topic}
                onClick={() => setMessage(`I need help with "${topic}"`)}
                className="px-4 py-2 rounded-full bg-muted text-muted-foreground hover:bg-primary/10 hover:text-primary transition-colors text-sm"
              >
                {topic}
              </button>
            ))}
          </div>
        </div>

        {/* Submit Button */}
        <Button
          onClick={handleSubmit}
          disabled={!selectedEmotion && !message.trim()}
          className="w-full h-12"
          size="lg"
        >
          <Send className="mr-2 h-5 w-5" />
          Send to Teacher
        </Button>

        {/* Privacy Note */}
        <p className="text-center text-sm text-muted-foreground">
          🔒 Your message will only go to the teacher
        </p>
      </main>
    </div>
  );
}
