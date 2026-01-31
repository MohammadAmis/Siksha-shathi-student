import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  Calendar,
  Clock,
  TrendingUp,
  TrendingDown,
  Target,
  BookOpen,
  Zap,
  MessageCircle,
  CheckCircle2,
  Play,
  Flame,
  Award,
  ArrowRight,
  Star,
  LayoutDashboard,
  Library,
  Layers,
  BarChart,
  LogOut,
  Settings
} from 'lucide-react';
import { useApp } from '@/context/AppContext';

export function DashboardScreen() {
  const { topics, dailyTasks, setDailyTasks, weeklyProgress, setCurrentScreen, userName, streak, badges } = useApp();
  const [completedTasks, setCompletedTasks] = useState<string[]>([]);

  const weakTopics = topics.filter((t) => t.status === 'weak');
  const upcomingTopics = topics.filter((t) => t.status === 'improving' || t.status === 'weak');

  const toggleTaskComplete = (taskId: string) => {
    if (completedTasks.includes(taskId)) {
      setCompletedTasks(completedTasks.filter((id) => id !== taskId));
    } else {
      setCompletedTasks([...completedTasks, taskId]);
    }
  };

  return (
    <div className="flex h-screen bg-gray-50 text-gray-900 font-sans overflow-hidden">

      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-100 flex flex-col hidden md:flex">
        <div className="p-6">
          <div className="flex items-center gap-2 text-blue-600 mb-8">
            <div className="p-2 bg-blue-600 rounded-lg text-white">
              <BookOpen className="h-5 w-5" />
            </div>
            <span className="text-xl font-bold tracking-tight">SmartShiksha</span>
          </div>

          <div className="space-y-1">
            <p className="text-xs font-semibold text-gray-400 uppercase mb-4 px-3">Learning</p>
            <Button variant="ghost" className="w-full justify-start bg-blue-50 text-blue-600 font-medium">
              <LayoutDashboard className="mr-3 h-5 w-5" />
              Dashboard
            </Button>
            <Button variant="ghost" className="w-full justify-start text-gray-500 hover:text-blue-600 hover:bg-blue-50" onClick={() => setCurrentScreen('progress')}>
              <Library className="mr-3 h-5 w-5" />
              Courses
            </Button>
            <Button variant="ghost" className="w-full justify-start text-gray-500 hover:text-blue-600 hover:bg-blue-50" onClick={() => setCurrentScreen('goals')}>
              <Target className="mr-3 h-5 w-5" />
              Goals
            </Button>
            <Button variant="ghost" className="w-full justify-start text-gray-500 hover:text-blue-600 hover:bg-blue-50" onClick={() => setCurrentScreen('progress')}>
              <BarChart className="mr-3 h-5 w-5" />
              Progress
            </Button>
          </div>
        </div>

        <div className="mt-auto p-6 border-t border-gray-100">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 border border-gray-100 mb-4">
            <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-lg">
              👋
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-bold text-gray-900 truncate">Class 10 - CBSE</p>
              <p className="text-xs text-gray-500 truncate">Maharashtra</p>
            </div>
          </div>

          <Button variant="ghost" className="w-full justify-start text-red-500 hover:text-red-600 hover:bg-red-50">
            <LogOut className="mr-3 h-5 w-5" />
            Log Out
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-8">
        <header className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Welcome back!</h1>
            <p className="text-gray-500">Ready to learn today?</p>
          </div>
          <Button onClick={() => setCurrentScreen('learning')} className="bg-blue-600 hover:bg-blue-700 text-white rounded-full px-6 shadow-lg shadow-blue-600/20">
            Start Learning <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </header>

        {/* Stats Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between h-32 relative overflow-hidden group hover:border-blue-200 transition-all">
            <div className="flex justify-between items-start">
              <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
                <Target className="h-5 w-5" />
              </div>
              <span className="text-xs font-bold text-green-500 bg-green-50 px-2 py-1 rounded-full">+5%</span>
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">78%</div>
              <div className="text-sm text-gray-500">Mastery Score</div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between h-32 hover:border-green-200 transition-all">
            <div className="flex justify-between items-start">
              <div className="p-2 bg-green-50 rounded-lg text-green-600">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <span className="text-xs font-bold text-gray-400">60%</span>
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">3/5</div>
              <div className="text-sm text-gray-500">Daily Goal</div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between h-32 hover:border-orange-200 transition-all">
            <div className="flex justify-between items-start">
              <div className="p-2 bg-orange-50 rounded-lg text-orange-600">
                <Flame className="h-5 w-5" />
              </div>
              <span className="text-xs font-bold text-orange-500 bg-orange-50 px-2 py-1 rounded-full">Best: 15</span>
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">{streak} days</div>
              <div className="text-sm text-gray-500">Study Streak</div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between h-32 hover:border-purple-200 transition-all">
            <div className="flex justify-between items-start">
              <div className="p-2 bg-purple-50 rounded-lg text-purple-600">
                <Clock className="h-5 w-5" />
              </div>
              <span className="text-xs font-bold text-gray-400">Today</span>
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">8</div>
              <div className="text-sm text-gray-500">Due Revisions</div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Today's Plan */}
          <div className="lg:col-span-2 bg-white rounded-3xl border border-gray-100 shadow-sm p-6">
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-xl text-blue-600">
                  <BookOpen className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">Today's Plan</h2>
                  <p className="text-sm text-gray-500">3 topics to cover</p>
                </div>
              </div>
              <Button variant="outline" size="sm" className="rounded-full border-gray-200 text-gray-600">View All</Button>
            </div>

            <div className="space-y-6">
              {dailyTasks.map((task) => (
                <div key={task.id} className="group flex items-center justify-between p-2 hover:bg-gray-50 rounded-xl transition-colors cursor-pointer" onClick={() => toggleTaskComplete(task.id)}>
                  <div className="flex items-center gap-4">
                    <div className={`w-1 h-12 rounded-full ${completedTasks.includes(task.id) ? 'bg-green-500' : 'bg-blue-500'}`}></div>
                    <div>
                      <h3 className={`text-lg font-bold ${completedTasks.includes(task.id) ? 'text-gray-400 line-through' : 'text-gray-900'}`}>{task.topic}</h3>
                      <p className="text-sm text-gray-400">Science • {task.duration} min</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    {completedTasks.includes(task.id) ? (
                      <div className="flex items-center gap-2 text-green-600 font-bold bg-green-50 px-3 py-1 rounded-full">
                        <CheckCircle2 className="h-5 w-5" />
                        Done
                      </div>
                    ) : (
                      <>
                        <div className="text-right hidden sm:block">
                          <span className="text-sm font-bold text-gray-900">75%</span>
                          <div className="w-24 h-1.5 bg-gray-100 rounded-full mt-1">
                            <div className="h-full w-3/4 bg-blue-500 rounded-full"></div>
                          </div>
                        </div>
                        <Button size="icon" variant="ghost" className="text-gray-300 group-hover:text-blue-600">
                          <ArrowRight className="h-6 w-6" />
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Focus Areas */}
          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-red-100 rounded-xl text-red-500">
                <TrendingDown className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">Focus Areas</h2>
                <p className="text-sm text-gray-500">Need attention</p>
              </div>
            </div>

            <div className="space-y-6">
              {weakTopics.slice(0, 3).map((topic, i) => (
                <div key={topic.id}>
                  <div className="flex justify-between mb-2">
                    <span className="font-medium text-gray-700">{topic.name}</span>
                    <span className="text-sm font-bold text-gray-400">{topic.mastery}%</span>
                  </div>
                  <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${i === 0 ? 'bg-orange-500' : i === 1 ? 'bg-orange-400' : 'bg-red-400'}`}
                      style={{ width: `${topic.mastery}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <Button className="w-full mt-8 bg-gray-50 text-gray-600 hover:bg-gray-100 border border-gray-100 shadow-none">
              Start Remedial Session
            </Button>
          </div>
        </div>

        {/* Bottom Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4 hover:shadow-md transition-all cursor-pointer" onClick={() => setCurrentScreen('progress')}>
            <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
              <Library className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900">Courses</h3>
              <p className="text-sm text-gray-500">View all</p>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4 hover:shadow-md transition-all cursor-pointer">
            <div className="w-12 h-12 rounded-xl bg-teal-50 flex items-center justify-center text-teal-600">
              <Target className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900">Practice Test</h3>
              <p className="text-sm text-gray-500">10 questions</p>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4 hover:shadow-md transition-all cursor-pointer">
            <div className="w-12 h-12 rounded-xl bg-green-50 flex items-center justify-center text-green-600">
              <Clock className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900">Revision</h3>
              <p className="text-sm text-gray-500">8 topics</p>
            </div>
          </div>
        </div>

      </main>
    </div>
  );
}
