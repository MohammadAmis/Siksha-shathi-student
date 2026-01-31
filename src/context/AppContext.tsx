import React, { createContext, useContext, useState, ReactNode } from 'react';
import { StudentProfile, Topic, DailyTask, WeeklyProgress } from '@/types/student';

interface AppContextType {
  currentScreen: string;
  setCurrentScreen: (screen: string) => void;
  userId: string | null;
  setUserId: (id: string | null) => void;
  userName: string | null;
  setUserName: (name: string | null) => void;
  isAuthenticated: boolean;
  setIsAuthenticated: (auth: boolean) => void;
  studentProfile: StudentProfile | null;
  setStudentProfile: (profile: StudentProfile) => void;
  topics: Topic[];
  setTopics: (topics: Topic[]) => void;
  dailyTasks: DailyTask[];
  setDailyTasks: (tasks: DailyTask[]) => void;
  weeklyProgress: WeeklyProgress;
  setWeeklyProgress: (progress: WeeklyProgress) => void;
  diagnosticAnswers: Record<string, string>;
  setDiagnosticAnswers: (answers: Record<string, string>) => void;
  streak: number;
  setStreak: (streak: number) => void;
  badges: string[];
  setBadges: (badges: string[]) => void;
  selectedCourseId: string | null;
  setSelectedCourseId: (id: string | null) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const mockTopics: Topic[] = [
  { id: '1', name: 'Mole Concept', mastery: 35, status: 'weak', timeRequired: 7, reason: 'Was confused last time' },
  { id: '2', name: 'Quadratic Equations', mastery: 45, status: 'weak', timeRequired: 10, reason: 'Forgot the formula' },
  { id: '3', name: 'Photosynthesis', mastery: 78, status: 'strong', timeRequired: 5 },
  { id: '4', name: 'Newton\'s Laws', mastery: 60, status: 'improving', timeRequired: 8 },
  { id: '5', name: 'Organic Chemistry Basics', mastery: 40, status: 'weak', timeRequired: 12, reason: 'Didn\'t understand reactions' },
  { id: '6', name: 'Trigonometry', mastery: 82, status: 'strong', timeRequired: 6 },
  { id: '7', name: 'Cell Structure', mastery: 70, status: 'improving', timeRequired: 5 },
  { id: '8', name: 'Thermodynamics', mastery: 25, status: 'weak', timeRequired: 15, reason: 'Concepts unclear' },
];

const mockDailyTasks: DailyTask[] = [
  { id: '1', topic: 'Mole Concept', duration: 7, reason: 'Was confused last time', completed: false },
  { id: '2', topic: 'Quadratic Equations', duration: 10, reason: 'Formula practice is necessary', completed: false },
  { id: '3', topic: 'Newton\'s Laws', duration: 8, reason: 'Revise today', completed: false },
];

const mockWeeklyProgress: WeeklyProgress = {
  topicsImproved: 3,
  streak: 5,
  totalMinutes: 180,
  weakTopicsFixed: ['Algebra Basics', 'Chemical Bonding'],
};

export function AppProvider({ children }: { children: ReactNode }) {
  const [currentScreen, setCurrentScreen] = useState('login'); // Default to login
  const [userId, setUserId] = useState<string | null>(null);
  const [userName, setUserName] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [studentProfile, setStudentProfile] = useState<StudentProfile | null>(null);
  const [topics, setTopics] = useState<Topic[]>(mockTopics);
  const [dailyTasks, setDailyTasks] = useState<DailyTask[]>(mockDailyTasks);
  const [weeklyProgress, setWeeklyProgress] = useState<WeeklyProgress>(mockWeeklyProgress);
  const [diagnosticAnswers, setDiagnosticAnswers] = useState<Record<string, string>>({});
  const [streak, setStreak] = useState(0);
  const [badges, setBadges] = useState<string[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);

  return (
    <AppContext.Provider
      value={{
        currentScreen,
        setCurrentScreen,
        userId,
        setUserId,
        userName,
        setUserName,
        isAuthenticated,
        setIsAuthenticated,
        studentProfile,
        setStudentProfile,
        topics,
        setTopics,
        dailyTasks,
        setDailyTasks,
        weeklyProgress,
        setWeeklyProgress,
        diagnosticAnswers,
        setDiagnosticAnswers,
        streak,
        setStreak,
        badges,
        setBadges,
        selectedCourseId,
        setSelectedCourseId
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
