export interface StudentProfile {
  name?: string;
  classLevel: string;
  board: string;
  state?: string;
  stream?: string;
  dailyStudyTime?: number;
  learningGoal?: string;
  preferredLanguage?: string;
}

export interface Topic {
  id: string;
  name: string;
  mastery: number;
  status: 'weak' | 'improving' | 'strong';
  timeRequired: number;
  reason?: string;
}

export interface DailyTask {
  id: string;
  topic: string;
  duration: number;
  reason: string;
  completed: boolean;
}

export interface WeeklyProgress {
  topicsImproved: number;
  streak: number;
  totalMinutes: number;
  weakTopicsFixed: string[];
}

export interface DiagnosticQuestion {
  id: string;
  question: string;
  options: string[];
  subject: string;
  difficulty: 'easy' | 'medium' | 'hard';
}
