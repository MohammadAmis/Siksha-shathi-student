import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { Shield, BookOpen, Clock, Target, Languages, GraduationCap } from 'lucide-react';
import { useApp } from '@/context/AppContext';

const classOptions = ['Class 8', 'Class 9', 'Class 10', 'Class 11', 'Class 12', '1st Year', '2nd Year', '3rd Year', '4th Year'];
const boardOptions = ['CBSE', 'ICSE', 'State Board', 'IB', 'University'];
const streamOptions = ['Science (PCM)', 'Science (PCB)', 'Commerce', 'Arts', 'Engineering', 'Medical'];
const studyTimeOptions = [
  { value: '15', label: '15 minutes' },
  { value: '30', label: '30 minutes' },
  { value: '60', label: '1 hour' },
  { value: '90', label: '1.5 hours' },
];
const goalOptions = [
  { value: 'board', label: 'Board Exam' },
  { value: 'jee', label: 'JEE / NEET' },
  { value: 'skills', label: 'Learn Skills' },
  { value: 'curiosity', label: 'Just Exploring' },
];
const languageOptions = ['Hindi', 'English', 'Hinglish'];

export function OnboardingScreen() {
  const { setCurrentScreen, setStudentProfile, userId } = useApp();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    classLevel: '',
    board: '',
    stream: '',
    dailyStudyTime: '',
    learningGoal: '',
    preferredLanguage: ''
  });

  const handleNext = async () => {
    if (step === 1) {
      setStep(2);
    } else {
      const profile = {
        ...formData,
        dailyStudyTime: parseInt(formData.dailyStudyTime),
      };

      setStudentProfile(profile);

      // Save to Backend if userId exists
      if (userId) {
        try {
          await fetch('/api/save-profile', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId, profile })
          });
        } catch (error) {
          console.error("Failed to save profile:", error);
          // Proceed anyway? Or alert? Let's proceed for now but log it.
        }
      }

      setCurrentScreen('dashboard');
    }
  };

  const isStep1Valid = formData.classLevel && formData.board && formData.stream;
  const isStep2Valid = formData.dailyStudyTime && formData.learningGoal && formData.preferredLanguage;

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-black flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        {/* Privacy Banner */}
        <div className="mb-6 flex items-center gap-3 bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/10 shadow-sm text-white">
          <Shield className="h-5 w-5 text-blue-400 flex-shrink-0" />
          <p className="text-sm text-gray-200">
            We don't need your name or phone 😊 Just info for learning
          </p>
        </div>

        {/* Progress */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2 text-white">
            <span className="text-sm font-medium">Step {step} of 2</span>
            <span className="text-sm text-gray-300">{step === 1 ? 'Basic Info' : 'Preferences'}</span>
          </div>
          <Progress value={step * 50} className="h-2 bg-white/10" />
        </div>

        <Card className="shadow-2xl border-0 glass-card text-white">
          <CardHeader className="text-center pb-4">
            <CardTitle className="text-2xl font-semibold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-400">
              {step === 1 ? 'Tell us about yourself' : 'Study Preferences'}
            </CardTitle>
            <CardDescription className="text-gray-300">
              {step === 1 ? 'Which class are you in?' : 'Set your goals and time'}
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            {step === 1 ? (
              <>
                <div className="space-y-2">
                  <Label className="flex items-center gap-2 text-gray-200">
                    <GraduationCap className="h-4 w-4 text-blue-400" />
                    Class / Year
                  </Label>
                  <Select value={formData.classLevel} onValueChange={(v) => setFormData({ ...formData, classLevel: v })}>
                    <SelectTrigger className="bg-white/10 border-white/20 text-white placeholder:text-gray-400">
                      <SelectValue placeholder="Select Class" />
                    </SelectTrigger>
                    <SelectContent>
                      {classOptions.map((opt) => (
                        <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="flex items-center gap-2 text-gray-200">
                    <BookOpen className="h-4 w-4 text-blue-400" />
                    Board / University
                  </Label>
                  <Select value={formData.board} onValueChange={(v) => setFormData({ ...formData, board: v })}>
                    <SelectTrigger className="bg-white/10 border-white/20 text-white placeholder:text-gray-400">
                      <SelectValue placeholder="Select Board" />
                    </SelectTrigger>
                    <SelectContent>
                      {boardOptions.map((opt) => (
                        <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="flex items-center gap-2 text-gray-200">
                    <Target className="h-4 w-4 text-blue-400" />
                    Stream
                  </Label>
                  <Select value={formData.stream} onValueChange={(v) => setFormData({ ...formData, stream: v })}>
                    <SelectTrigger className="bg-white/10 border-white/20 text-white placeholder:text-gray-400">
                      <SelectValue placeholder="Select Stream" />
                    </SelectTrigger>
                    <SelectContent>
                      {streamOptions.map((opt) => (
                        <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </>
            ) : (
              <>
                <div className="space-y-3">
                  <Label className="flex items-center gap-2 text-gray-200">
                    <Clock className="h-4 w-4 text-blue-400" />
                    Daily Study Time
                  </Label>
                  <RadioGroup
                    value={formData.dailyStudyTime}
                    onValueChange={(v) => setFormData({ ...formData, dailyStudyTime: v })}
                    className="grid grid-cols-2 gap-3"
                  >
                    {studyTimeOptions.map((opt) => (
                      <div key={opt.value} className="relative">
                        <RadioGroupItem value={opt.value} id={`time-${opt.value}`} className="peer sr-only" />
                        <Label
                          htmlFor={`time-${opt.value}`}
                          className="flex items-center justify-center rounded-xl border border-white/20 bg-white/5 p-4 cursor-pointer transition-all peer-data-[state=checked]:border-blue-400 peer-data-[state=checked]:bg-blue-500/20 hover:bg-white/10 text-white"
                        >
                          <span className="font-medium text-white">{opt.label}</span>
                        </Label>
                      </div>
                    ))}
                  </RadioGroup>
                </div>

                <div className="space-y-3">
                  <Label className="flex items-center gap-2 text-gray-200">
                    <Target className="h-4 w-4 text-blue-400" />
                    Your Goal
                  </Label>
                  <RadioGroup
                    value={formData.learningGoal}
                    onValueChange={(v) => setFormData({ ...formData, learningGoal: v })}
                    className="grid grid-cols-2 gap-3"
                  >
                    {goalOptions.map((opt) => (
                      <div key={opt.value} className="relative">
                        <RadioGroupItem value={opt.value} id={`goal-${opt.value}`} className="peer sr-only" />
                        <Label
                          htmlFor={`goal-${opt.value}`}
                          className="flex items-center justify-center rounded-xl border border-white/20 bg-white/5 p-4 cursor-pointer transition-all peer-data-[state=checked]:border-blue-400 peer-data-[state=checked]:bg-blue-500/20 hover:bg-white/10 text-white"
                        >
                          <span className="font-medium text-white">{opt.label}</span>
                        </Label>
                      </div>
                    ))}
                  </RadioGroup>
                </div>

                <div className="space-y-2">
                  <Label className="flex items-center gap-2 text-gray-200">
                    <Languages className="h-4 w-4 text-blue-400" />
                    Preferred Language
                  </Label>
                  <Select value={formData.preferredLanguage} onValueChange={(v) => setFormData({ ...formData, preferredLanguage: v })}>
                    <SelectTrigger className="bg-white/10 border-white/20 text-white placeholder:text-gray-400">
                      <SelectValue placeholder="Select Language" />
                    </SelectTrigger>
                    <SelectContent>
                      {languageOptions.map((opt) => (
                        <SelectItem key={opt} value={opt}>{opt}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </>
            )}

            <div className="flex gap-3 pt-4">
              {step === 2 && (
                <Button
                  variant="outline"
                  onClick={() => setStep(1)}
                  className="flex-1 glass-button text-white border-white/30 hover:bg-white/20"
                >
                  Back
                </Button>
              )}
              <Button
                onClick={handleNext}
                disabled={step === 1 ? !isStep1Valid : !isStep2Valid}
                className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 border-0"
              >
                {step === 1 ? 'Next' : 'Create Profile'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
