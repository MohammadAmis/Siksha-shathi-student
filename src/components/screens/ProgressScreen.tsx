import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import {
  TrendingUp,
  Flame,
  Clock,
  Trophy,
  BookOpen,
  LayoutDashboard,
  Library,
  Layers,
  BarChart,
  Target,
  LogOut,
  Award
} from 'lucide-react';
import { useApp } from '@/context/AppContext';

const weeklyData = [
  { day: 'Mon', minutes: 35, completed: true },
  { day: 'Tue', minutes: 42, completed: true },
  { day: 'Wed', minutes: 28, completed: true },
  { day: 'Thu', minutes: 45, completed: true },
  { day: 'Fri', minutes: 38, completed: true },
  { day: 'Sat', minutes: 0, completed: false },
  { day: 'Sun', minutes: 0, completed: false },
];

export function ProgressScreen() {
  const { setCurrentScreen, weeklyProgress, streak, setSelectedCourseId, userId } = useApp();
  const [courses, setCourses] = useState<any[]>([]);
  const [enrolledCourses, setEnrolledCourses] = useState<Set<string>>(new Set());
  const [error, setError] = useState<string | null>(null);
  const [joiningId, setJoiningId] = useState<string | null>(null);

  // Fetch courses from MongoDB
  useEffect(() => {
    const fetchCourses = async () => {
      try {
        console.log("Fetching courses...");
        const res = await fetch('/api/courses');
        if (!res.ok) throw new Error(`API Error: ${res.status}`);

        const data = await res.json();
        console.log("Courses data:", data);

        if (Array.isArray(data) && data.length > 0) {
          setCourses(data);
          setError(null);
        } else {
          setCourses([]);
          setError("No courses found in database.");
        }
      } catch (e: any) {
        console.error("Failed to fetch courses", e);
        setError(e.message || "Failed to load courses");
        // Do NOT fall back to dummy data so we know if it fails
      }
    };
    fetchCourses();
  }, []);

  const handleJoinCourse = async (courseId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!userId) {
      alert("Please log in to join courses.");
      return;
    }
    setJoiningId(courseId);
    try {
      const res = await fetch('/api/enroll', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, courseId })
      });
      const data = await res.json();
      if (data.message === "Successfully enrolled" || data.message.includes("Already")) {
        setEnrolledCourses(prev => new Set(prev).add(courseId));
      }
    } catch (err) {
      console.error("Enrollment failed", err);
    } finally {
      setJoiningId(null);
    }
  };



  return (
    <div className="flex h-screen bg-gray-50 text-gray-900 font-sans overflow-hidden">

      {/* Sidebar (Consistent with Dashboard) */}
      <aside className="w-64 bg-white border-r border-gray-100 flex flex-col hidden md:flex">
        <div className="p-6">
          <div className="flex items-center gap-2 text-blue-600 mb-8 cursor-pointer" onClick={() => setCurrentScreen('dashboard')}>
            <div className="p-2 bg-blue-600 rounded-lg text-white">
              <BookOpen className="h-5 w-5" />
            </div>
            <span className="text-xl font-bold tracking-tight">SmartShiksha</span>
          </div>

          <div className="space-y-1">
            <p className="text-xs font-semibold text-gray-400 uppercase mb-4 px-3">Learning</p>
            <Button variant="ghost" className="w-full justify-start text-gray-500 hover:text-blue-600 hover:bg-blue-50" onClick={() => setCurrentScreen('dashboard')}>
              <LayoutDashboard className="mr-3 h-5 w-5" />
              Dashboard
            </Button>
            <Button variant="ghost" className="w-full justify-start text-gray-500 hover:text-blue-600 hover:bg-blue-50">
              <Library className="mr-3 h-5 w-5" />
              Courses
            </Button>
            <Button variant="ghost" className="w-full justify-start text-gray-500 hover:text-blue-600 hover:bg-blue-50" onClick={() => setCurrentScreen('goals')}>
              <Target className="mr-3 h-5 w-5" />
              Goals
            </Button>
            <Button variant="ghost" className="w-full justify-start bg-blue-50 text-blue-600 font-medium">
              <BarChart className="mr-3 h-5 w-5" />
              Progress
            </Button>
          </div>
        </div>

        <div className="mt-auto p-6 border-t border-gray-100">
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
            <h1 className="text-2xl font-bold text-gray-900">Your Progress</h1>
            <p className="text-gray-500">Track your learning journey</p>
          </div>
          <div className="flex gap-3">
            <div className="px-4 py-2 bg-white rounded-full border border-gray-200 shadow-sm flex items-center gap-2">
              <Flame className="h-5 w-5 text-orange-500 fill-orange-500" />
              <span className="font-bold text-gray-700">{streak} Day Streak</span>
            </div>
          </div>
        </header>

        {/* Top Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
            <div className="p-3 bg-green-50 rounded-xl text-green-600">
              <TrendingUp className="h-6 w-6" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">{weeklyProgress.topicsImproved}</div>
              <div className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Topics Improved</div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
            <div className="p-3 bg-purple-50 rounded-xl text-purple-600">
              <Clock className="h-6 w-6" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">{weeklyProgress.totalMinutes}m</div>
              <div className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Study Time</div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
            <div className="p-3 bg-yellow-50 rounded-xl text-yellow-600">
              <Trophy className="h-6 w-6" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">Top 5%</div>
              <div className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Class Rank</div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Left Column: Subject Cards & Chart */}
          <div className="lg:col-span-2 space-y-8">

            {/* Registered Courses */}
            <section>
              <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Library className="h-5 w-5 text-blue-500" />
                Registered Courses
              </h2>
              {error && (
                <div className="p-4 mb-4 bg-red-50 text-red-600 rounded-xl border border-red-200">
                  <p className="font-bold">Error Loading Courses</p>
                  <p className="text-sm">{error}</p>
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {courses.map((course, idx) => {
                  const title = course.title || course.name || 'Untitled Course';
                  const subject = course.subject || 'General';
                  const description = course.description || '';
                  const status = course.status || 'active';
                  const id = course._id?.$oid || course._id;


                  // Deterministic Color Mapping based on Subject
                  const subjectColors: Record<string, string> = {
                    'Physics': 'from-blue-500 to-blue-600',
                    'Chemistry': 'from-purple-500 to-purple-600',
                    'Maths': 'from-orange-500 to-orange-600',
                    'Biolog': 'from-green-500 to-green-600',
                    'Social': 'from-red-500 to-red-600',
                    'English': 'from-indigo-500 to-indigo-600',
                    'Computer': 'from-teal-500 to-teal-600',
                    'Blockchain': 'from-slate-700 to-slate-800'
                  };

                  let colorClass = 'from-blue-500 to-blue-600';
                  // Find matching color key
                  const matchedKey = Object.keys(subjectColors).find(key => subject.includes(key) || title.includes(key));
                  if (matchedKey) {
                    colorClass = subjectColors[matchedKey];
                  } else {
                    // Fallback cycle
                    const colors = [
                      'from-pink-500 to-pink-600',
                      'from-cyan-500 to-cyan-600',
                      'from-fuchsia-500 to-fuchsia-600'
                    ];
                    colorClass = colors[idx % colors.length];
                  }

                  // Default mastery if 0
                  const avgMastery = course.avgMastery || 0;

                  return (
                    <div
                      key={idx}
                      className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${colorClass} p-5 text-white shadow-lg transition-transform hover:-translate-y-1 cursor-pointer`}
                      onClick={() => {
                        const id = course._id?.$oid || course._id;
                        if (id) {
                          setSelectedCourseId(id);
                          setCurrentScreen('module-player');
                        }
                      }}
                    >
                      <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl"></div>

                      <div className="relative z-10">
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex-1 pr-2">
                            <h3 className="text-lg font-bold leading-tight mb-1 line-clamp-2" title={title}>{title}</h3>
                            <p className="text-xs text-white/80 uppercase tracking-wide font-semibold">{subject}</p>
                            {status === 'draft' && <span className="inline-block mt-1 px-2 py-0.5 rounded text-[10px] bg-white/20 text-white font-bold">DRAFT</span>}
                          </div>
                          <div className="p-1.5 bg-white/20 rounded-lg backdrop-blur-sm shrink-0">
                            <BookOpen className="h-4 w-4 text-white" />
                          </div>
                        </div>

                        {description && (
                          <p className="text-xs text-white/70 mb-3 line-clamp-2 h-8 leading-4">
                            {description}
                          </p>
                        )}

                        <div className="flex items-end gap-2 mb-1">
                          <span className="text-3xl font-bold">{avgMastery}%</span>
                          <span className="text-xs text-white/80 mb-1.5">Mastery</span>
                        </div>

                        <div className="h-1.5 w-full bg-black/20 rounded-full overflow-hidden mb-4">
                          <div className="h-full bg-white/90 rounded-full" style={{ width: `${avgMastery}%` }}></div>
                        </div>

                        <Button
                          className={`w-full ${enrolledCourses.has(id || '') ? 'bg-white/20 hover:bg-white/30 text-white' : 'bg-white text-blue-600 hover:bg-gray-100'}`}
                          disabled={joiningId === id}
                          onClick={(e) => {
                            if (!enrolledCourses.has(id || '')) {
                              handleJoinCourse(id || '', e);
                            } else {
                              e.stopPropagation();
                              setSelectedCourseId(id || '');
                              setCurrentScreen('module-player');
                            }
                          }}
                        >
                          {joiningId === id ? 'Joining...' : enrolledCourses.has(id || '') ? 'Continue Learning' : 'Join Course'}
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Activity Chart (Static Placeholder for valid JSX) */}
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-bold text-gray-900">Learning Activity</h2>
                <select className="text-sm border-none bg-gray-50 rounded-lg p-2 font-medium text-gray-600">
                  <option>This Week</option>
                </select>
              </div>
              <div className="h-64 flex items-end justify-between px-4">
                {weeklyData.map((d, i) => (
                  <div key={i} className="flex flex-col items-center gap-2 group">
                    <div className="w-12 bg-blue-100 rounded-t-xl relative overflow-hidden group-hover:bg-blue-200 transition-colors" style={{ height: `${(d.minutes / 60) * 100}%` }}>
                      <div className="absolute bottom-0 w-full bg-blue-500 opacity-20 h-1/2"></div>
                    </div>
                    <span className="text-xs font-bold text-gray-400">{d.day}</span>
                  </div>
                ))}
              </div>
            </div>


          </div>

          {/* Right Column: Achievements & Motivation */}
          <div className="space-y-8">
            <div className="bg-gradient-to-br from-indigo-900 to-indigo-800 rounded-3xl p-6 text-white relative overflow-hidden">
              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-white/10 rounded-lg backdrop-blur-md">
                    <Award className="h-6 w-6 text-yellow-300" />
                  </div>
                  <h3 className="font-bold text-lg">Daily Wisdom</h3>
                </div>
                <p className="text-indigo-100 text-sm leading-relaxed mb-6">
                  "Success is not final, failure is not fatal: it is the courage to continue that counts."
                </p>
                <div className="flex items-center gap-2 text-xs font-bold text-indigo-300">
                  <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                  Active Session
                </div>
              </div>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}
