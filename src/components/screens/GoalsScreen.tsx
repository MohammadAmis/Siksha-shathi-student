import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
    CheckCircle2,
    Target,
    BookOpen,
    LayoutDashboard,
    Library,
    BarChart,
    LogOut,
    Plus,
    Trash2,
    Calendar,
    Clock,
    Sun
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useToast } from "@/components/ui/use-toast";

interface Todo {
    id: string;
    text: string;
    completed: boolean;
}

export function GoalsScreen() {
    const { setCurrentScreen } = useApp();
    const { toast } = useToast();
    const [todos, setTodos] = useState<Todo[]>(() => {
        const saved = localStorage.getItem('shiksha-goals-todos');
        return saved ? JSON.parse(saved) : [
            { id: '1', text: 'Complete Blockchain Module 1', completed: false },
            { id: '2', text: 'Review Mathematics Notes', completed: true },
        ];
    });
    const [newTodo, setNewTodo] = useState('');
    const [courses, setCourses] = useState<any[]>([]);

    useEffect(() => {
        localStorage.setItem('shiksha-goals-todos', JSON.stringify(todos));
    }, [todos]);

    // Fetch courses for Schedule
    useEffect(() => {
        const fetchCourses = async () => {
            try {
                const res = await fetch('/api/courses');
                const data = await res.json();
                if (Array.isArray(data)) setCourses(data);
            } catch (e) {
                console.error(e);
            }
        };
        fetchCourses();
    }, []);

    const addTodo = () => {
        if (!newTodo.trim()) {
            toast({
                title: "Empty Task",
                description: "Please write a task first.",
                variant: "destructive",
            });
            return;
        }
        const task: Todo = {
            id: Date.now().toString(),
            text: newTodo,
            completed: false
        };
        setTodos([task, ...todos]);
        setNewTodo('');
        toast({
            title: "Task Added!",
            description: "Go crush your goals! 🚀",
        });
    };

    const toggleTodo = (id: string) => {
        setTodos(todos.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
    };

    const deleteTodo = (id: string) => {
        setTodos(todos.filter(t => t.id !== id));
    };

    // Derived Schedule (Mock Logic for MVP: Just listing first module of each course)
    const schedule = courses.slice(0, 3).map((course, idx) => ({
        id: course._id?.$oid || course._id,
        time: `${9 + idx}:00 AM`,
        title: course.title,
        task: `Module ${idx + 1}: Introduction`,
        duration: '45m'
    }));

    return (
        <div className="flex h-screen bg-gray-50 text-gray-900 font-sans overflow-hidden">
            {/* Sidebar (Consistent) */}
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
                        <Button variant="ghost" className="w-full justify-start text-gray-500 hover:text-blue-600 hover:bg-blue-50" onClick={() => setCurrentScreen('learning')}>
                            <Library className="mr-3 h-5 w-5" />
                            Courses
                        </Button>
                        <Button variant="ghost" className="w-full justify-start bg-blue-50 text-blue-600 font-medium">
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
                        <h1 className="text-2xl font-bold text-gray-900">Weekly Goals</h1>
                        <p className="text-gray-500">Plan your success, one step at a time.</p>
                    </div>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

                    {/* To-Do List Section */}
                    <section className="space-y-6">
                        <div className="flex items-center justify-between">
                            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                                <Target className="h-5 w-5 text-blue-500" />
                                My To-Do List
                            </h2>
                            <span className="text-sm text-gray-500 font-medium">
                                {todos.filter(t => t.completed).length}/{todos.length} Completed
                            </span>
                        </div>

                        <Card className="p-4 border-gray-100 shadow-sm bg-white">
                            <div className="flex gap-2 mb-4">
                                <Input
                                    placeholder="Add a new task..."
                                    value={newTodo}
                                    onChange={(e) => setNewTodo(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && addTodo()}
                                    className="border-gray-200"
                                />
                                <Button onClick={addTodo} size="icon" className="bg-blue-600 hover:bg-blue-700 shrink-0">
                                    <Plus className="h-5 w-5" />
                                </Button>
                            </div>

                            <div className="space-y-2">
                                {todos.length === 0 && (
                                    <p className="text-center text-gray-400 py-8 text-sm">No tasks yet. Add one above!</p>
                                )}
                                {todos.map(todo => (
                                    <div key={todo.id} className="group flex items-center justify-between p-3 rounded-lg border border-gray-50 hover:border-gray-100 hover:bg-gray-50 transition-all cursor-pointer" onClick={() => toggleTodo(todo.id)}>
                                        <div className="flex items-center gap-3 overflow-hidden">
                                            <button
                                                className={`p-1 rounded-full border transition-all ${todo.completed ? 'bg-green-500 border-green-500 text-white' : 'border-gray-300 text-transparent hover:border-blue-400'}`}
                                            >
                                                <CheckCircle2 className="h-4 w-4" />
                                            </button>
                                            <span className={`text-sm truncate ${todo.completed ? 'text-gray-400 line-through' : 'text-gray-700'}`}>
                                                {todo.text}
                                            </span>
                                        </div>
                                        <button
                                            onClick={(e) => { e.stopPropagation(); deleteTodo(todo.id); }}
                                            className="text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    </div>
                                ))}

                                {todos.some(t => t.completed) && (
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="w-full mt-4 text-xs text-gray-400 hover:text-red-500 hover:bg-red-50"
                                        onClick={() => setTodos(todos.filter(t => !t.completed))}
                                    >
                                        Clear Completed
                                    </Button>
                                )}
                            </div>
                        </Card>
                    </section>

                    {/* Course Schedule Section */}
                    <section className="space-y-6">
                        <div className="flex items-center justify-between">
                            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                                <Calendar className="h-5 w-5 text-purple-500" />
                                Today's Schedule
                            </h2>
                            <div className="text-xs font-bold px-2 py-1 bg-purple-50 text-purple-700 rounded-md">
                                {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
                            </div>
                        </div>

                        <div className="relative border-l-2 border-gray-100 ml-3 space-y-8 pl-8 py-2">
                            {schedule.length === 0 && (
                                <p className="text-gray-400 text-sm">No courses scheduled. Enroll in a course to see your plan!</p>
                            )}

                            {schedule.map((item, idx) => (
                                <div key={idx} className="relative group">
                                    <div className="absolute -left-[41px] top-0 w-5 h-5 bg-white border-2 border-purple-500 rounded-full group-hover:bg-purple-500 transition-colors"></div>
                                    <div className="flex items-start gap-4">
                                        <div className="w-16 pt-0.5 text-xs font-bold text-gray-400">{item.time}</div>
                                        <Card className="flex-1 p-4 border-l-4 border-l-purple-500 border-t-0 border-r-0 border-b-0 shadow-sm bg-white hover:shadow-md transition-shadow">
                                            <h4 className="font-bold text-blue-900 text-sm mb-1">{item.title}</h4>
                                            <p className="text-xs text-gray-600 mb-2">{item.task}</p>
                                            <div className="flex items-center gap-1 text-[10px] text-gray-400 font-medium">
                                                <Clock className="h-3 w-3" />
                                                {item.duration}
                                            </div>
                                        </Card>
                                    </div>
                                </div>
                            ))}

                            {/* Lunch Idea? */}
                            <div className="relative group">
                                <div className="absolute -left-[41px] top-0 w-5 h-5 bg-white border-2 border-gray-300 rounded-full"></div>
                                <div className="flex items-start gap-4">
                                    <div className="w-16 pt-0.5 text-xs font-bold text-gray-400">1:00 PM</div>
                                    <div className="flex-1 p-3 rounded-lg bg-yellow-50/50 border border-yellow-100 flex items-center gap-3">
                                        <Sun className="h-4 w-4 text-yellow-500" />
                                        <span className="text-xs text-gray-600 font-medium">Lunch Break & Review</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                </div>
            </main>
        </div>
    );
}
