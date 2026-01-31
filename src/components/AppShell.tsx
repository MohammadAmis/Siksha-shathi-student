import { useApp } from '@/context/AppContext';
import { OnboardingScreen } from '@/components/screens/OnboardingScreen';
import { DiagnosticScreen } from '@/components/screens/DiagnosticScreen';
import { AnalysisScreen } from '@/components/screens/AnalysisScreen';
import { DashboardScreen } from '@/components/screens/DashboardScreen';
import { LearningScreen } from '@/components/screens/LearningScreen';
import { ProgressScreen } from '@/components/screens/ProgressScreen';
import { HelpScreen } from '@/components/screens/HelpScreen';
import { AuthScreen } from '@/components/screens/AuthScreen';

import { ModulePlayerScreen } from '@/components/screens/ModulePlayerScreen';
import { GoalsScreen } from '@/components/screens/GoalsScreen';

const screens: Record<string, React.ComponentType> = {
  login: AuthScreen,
  register: AuthScreen,
  onboarding: OnboardingScreen,
  diagnostic: DiagnosticScreen,
  analysis: AnalysisScreen,
  dashboard: DashboardScreen,
  learning: LearningScreen,
  progress: ProgressScreen,
  goals: GoalsScreen,
  help: HelpScreen,
  'module-player': ModulePlayerScreen,
};

export function AppShell() {
  const { currentScreen } = useApp();
  const ScreenComponent = screens[currentScreen] || OnboardingScreen;

  return <ScreenComponent />;
}
