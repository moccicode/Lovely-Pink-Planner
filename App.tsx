
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { supabase } from './supabaseClient';
import { Todo, Category, CATEGORIES, ViewMode, Scope, SCOPES } from './types';
import { getLovelyMotivation } from './geminiService';
import { 
  Heart, Plus, Trash2, CheckCircle2, Circle, Sparkles, 
  Calendar as CalendarIcon, List, Search, ChevronLeft, ChevronRight,
  Briefcase, User, Filter, RefreshCw, Loader2, Star
} from 'lucide-react';

export default function App() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [newTask, setNewTask] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category>('daily');
  const [selectedScope, setSelectedScope] = useState<'personal' | 'public'>('personal');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterScope, setFilterScope] = useState<Scope>('all');
  
  const [motivation, setMotivation] = useState('오늘도 너의 하루를 응원해! 🎀');
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Calendar State
  const [currentMonth, setCurrentMonth] = useState(new Date(2026, 0, 1));

  const fetchTodos = useCallback(async (showLoader = true) => {
    if (showLoader) setLoading(true);
    try {
      const { data, error } = await supabase
        .from('todos')
        .select('*')
        .order('due_date', { ascending: true });

      if (error) throw error;
      setTodos(data || []);
    } catch (error) {
      console.error('Error fetching todos:', error);
    } finally {
      if (showLoader) setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTodos();
  }, [fetchTodos]);

  const updateMotivation = useCallback(async () => {
    setIsRefreshing(true);
    const incompleteCount = todos.filter(t => !t.is_completed).length;
    const message = await getLovelyMotivation(incompleteCount);
    setMotivation(message);
    setIsRefreshing(false);
  }, [todos]);

  const addTodo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.trim() || isAdding) return;

    setIsAdding(true);
    try {
      const { data, error } = await supabase
        .from('todos')
        .insert([{ 
          task: newTask, 
          category: selectedCategory,
          scope: selectedScope,
          due_date: selectedDate,
          is_completed: false 
        }])
        .select();

      if (error) throw error;

      if (data && data.length > 0) {
        setTodos(prev => [...prev, data[0]].sort((a, b) => a.due_date.localeCompare(b.due_date)));
      } else {
        await fetchTodos(false);
      }
      
      setNewTask('');
      updateMotivation();
    } catch (err: any) {
      console.error('Add failed:', err);
    } finally {
      setIsAdding(false);
    }
  };

  const toggleTodo = async (id: string, isCompleted: boolean) => {
    const { error } = await supabase
      .from('todos')
      .update({ is_completed: !isCompleted })
      .eq('id', id);

    if (!error) {
      setTodos(prev => prev.map(t => t.id === id ? { ...t, is_completed: !isCompleted } : t));
    }
  };

  const deleteTodo = async (id: string) => {
    const { error } = await supabase
      .from('todos')
      .delete()
      .eq('id', id);

    if (!error) {
      setTodos(prev => prev.filter(t => t.id !== id));
    }
  };

  const filteredTodos = useMemo(() => {
    return todos.filter(t => {
      const matchesSearch = t.task.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesScope = filterScope === 'all' || t.scope === filterScope;
      return matchesSearch && matchesScope;
    });
  }, [todos, searchQuery, filterScope]);

  const calendarDays = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const startOffset = new Date(year, month, 1).getDay();
    const days = [];
    for (let i = 0; i < startOffset; i++) days.push(null);
    for (let d = 1; d <= daysInMonth; d++) days.push(new Date(year, month, d));
    return days;
  }, [currentMonth]);

  return (
    <div className="min-h-screen p-4 md:p-10 flex flex-col items-center relative overflow-x-hidden">
      {/* Background Decor */}
      <div className="fixed top-20 -left-10 text-pink-100 floating opacity-50 select-none -z-10"><Heart size={120} fill="currentColor" /></div>
      <div className="fixed bottom-20 -right-10 text-pink-100 floating opacity-50 select-none -z-10" style={{ animationDelay: '1s' }}><Sparkles size={100} fill="currentColor" /></div>

      {/* Main Header Card */}
      <header className="w-full max-w-5xl mb-12 relative">
        <div className="flex flex-col items-center">
            <div className="relative mb-6">
                <div className="absolute inset-0 bg-pink-200 blur-xl opacity-30 animate-pulse"></div>
                <div className="relative bg-white px-8 py-3 rounded-2xl shadow-lg border-b-4 border-pink-100 flex items-center gap-3">
                    <Heart className="text-pink-400 fill-pink-400 animate-bounce" size={24} />
                    <span className="text-pink-500 font-black text-xl tracking-tighter">PINK DIARY 2026</span>
                    <Heart className="text-pink-400 fill-pink-400 animate-bounce" style={{ animationDelay: '0.2s' }} size={24} />
                </div>
            </div>
            
            <div className="relative group w-full max-w-2xl">
                <div className="absolute -inset-1 bg-gradient-to-r from-pink-300 to-purple-300 rounded-3xl blur opacity-20 group-hover:opacity-40 transition duration-1000"></div>
                <div className="relative bg-white/70 backdrop-blur-md p-5 rounded-3xl border border-white shadow-sm flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4 flex-1">
                        <div className="bg-pink-100 p-2 rounded-2xl"><Sparkles className="text-pink-500" size={20} /></div>
                        <p className="text-gray-700 font-bold text-base leading-snug">{motivation}</p>
                    </div>
                    <button 
                        onClick={updateMotivation} 
                        disabled={isRefreshing}
                        className={`p-3 rounded-2xl bg-white hover:bg-pink-50 text-pink-400 shadow-sm transition-all press-effect ${isRefreshing ? 'animate-spin' : ''}`}
                    >
                        <RefreshCw size={20} />
                    </button>
                </div>
            </div>
        </div>
      </header>

      {/* Main Content Layout */}
      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-10">
        
        {/* Left Panel: Creation & Filters */}
        <aside className="lg:col-span-4 space-y-8">
          {/* Add Form */}
          <section className="lovely-card p-8 rounded-[2.5rem] shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4"><Star className="text-pink-200 fill-pink-200" size={20} /></div>
            <h3 className="text-xl font-black text-gray-800 mb-6 flex items-center gap-2">
              <Plus className="text-pink-500" /> 오늘 할 일
            </h3>
            
            <form onSubmit={addTodo} className="space-y-5">
              <div className="space-y-2">
                <label className="text-xs font-black text-pink-400 ml-1 uppercase">Task Title</label>
                <input
                    type="text"
                    value={newTask}
                    onChange={(e) => setNewTask(e.target.value)}
                    placeholder="무엇을 이뤄볼까요? ✨"
                    className="w-full p-4 bg-white/50 border-2 border-pink-50 rounded-2xl focus:border-pink-300 focus:ring-0 outline-none text-gray-700 font-bold transition-all placeholder:text-gray-300"
                    disabled={isAdding}
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-black text-pink-400 ml-1 uppercase">Category</label>
                <div className="flex gap-2 overflow-x-auto pb-2 cute-scrollbar">
                    {CATEGORIES.map(cat => (
                    <button
                        key={cat.value}
                        type="button"
                        onClick={() => setSelectedCategory(cat.value)}
                        className={`flex-shrink-0 px-4 py-2 rounded-2xl text-xs font-black transition-all press-effect border-2 ${
                        selectedCategory === cat.value 
                            ? 'bg-pink-400 text-white border-pink-400 shadow-lg shadow-pink-100' 
                            : 'bg-white text-gray-400 border-pink-50 hover:border-pink-100'
                        }`}
                    >
                        {cat.icon} {cat.label}
                    </button>
                    ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedScope('personal')}
                  className={`flex items-center justify-center gap-2 py-3 rounded-2xl text-sm font-black border-2 transition-all press-effect ${
                    selectedScope === 'personal' 
                        ? 'bg-purple-400 text-white border-purple-400 shadow-lg shadow-purple-100' 
                        : 'bg-white text-gray-400 border-pink-50'
                  }`}
                >
                  <User size={16} /> PRIVATE
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedScope('public')}
                  className={`flex items-center justify-center gap-2 py-3 rounded-2xl text-sm font-black border-2 transition-all press-effect ${
                    selectedScope === 'public' 
                        ? 'bg-blue-400 text-white border-blue-400 shadow-lg shadow-blue-100' 
                        : 'bg-white text-gray-400 border-pink-50'
                  }`}
                >
                  <Briefcase size={16} /> WORK
                </button>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-black text-pink-400 ml-1 uppercase">Due Date</label>
                <input 
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="w-full p-4 bg-white/50 border-2 border-pink-50 rounded-2xl text-sm text-gray-600 font-black focus:border-pink-300 outline-none transition-all"
                />
              </div>

              <button 
                type="submit" 
                disabled={isAdding || !newTask.trim()}
                className="w-full bg-gradient-to-br from-pink-400 to-rose-400 hover:from-pink-500 hover:to-rose-500 disabled:opacity-50 text-white font-black py-4 rounded-2xl shadow-xl shadow-pink-100 transition-all press-effect flex items-center justify-center gap-2 mt-2"
              >
                {isAdding ? <Loader2 className="animate-spin" size={20} /> : '일정 추가하기 ✨'}
              </button>
            </form>
          </section>

          {/* Search & Filter */}
          <section className="lovely-card p-8 rounded-[2.5rem] shadow-lg">
            <div className="relative mb-6">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-pink-300" size={20} />
                <input 
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="검색할 할 일을 입력해봐요.."
                    className="w-full pl-12 pr-4 py-4 bg-white/50 border-2 border-pink-50 rounded-2xl text-sm focus:border-pink-300 outline-none font-bold transition-all"
                />
            </div>
            <div className="flex flex-col gap-2">
                {SCOPES.map(s => (
                    <button
                        key={s.value}
                        onClick={() => setFilterScope(s.value)}
                        className={`flex items-center justify-between px-5 py-3 rounded-2xl text-sm font-black transition-all press-effect ${
                            filterScope === s.value ? 'bg-pink-50 text-pink-600' : 'text-gray-400 hover:bg-white'
                        }`}
                    >
                        <span className="flex items-center gap-3">
                            <div className={`w-2 h-2 rounded-full ${s.value === 'all' ? 'bg-pink-400' : s.value === 'personal' ? 'bg-purple-400' : 'bg-blue-400'}`}></div>
                            {s.label}
                        </span>
                        {filterScope === s.value && <Heart size={14} className="fill-pink-400 text-pink-400" />}
                    </button>
                ))}
            </div>
          </section>
        </aside>

        {/* Right Panel: View Content */}
        <main className="lg:col-span-8">
            <div className="lovely-card rounded-[3rem] shadow-2xl overflow-hidden flex flex-col min-h-[700px]">
                {/* View Controls */}
                <div className="px-8 py-6 border-b border-pink-50 flex items-center justify-between bg-white/50 sticky top-0 z-20">
                    <div className="flex bg-pink-50/50 p-1.5 rounded-2xl border border-pink-50">
                        <button 
                            onClick={() => setViewMode('list')}
                            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-black transition-all press-effect ${viewMode === 'list' ? 'bg-white text-pink-500 shadow-md' : 'text-gray-400'}`}
                        >
                            <List size={18} /> LIST
                        </button>
                        <button 
                            onClick={() => setViewMode('calendar')}
                            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-black transition-all press-effect ${viewMode === 'calendar' ? 'bg-white text-pink-500 shadow-md' : 'text-gray-400'}`}
                        >
                            <CalendarIcon size={18} /> CALENDAR
                        </button>
                    </div>

                    {viewMode === 'calendar' && (
                        <div className="flex items-center gap-5">
                            <button onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1))} className="p-2 hover:bg-pink-50 rounded-xl text-pink-400 transition-colors"><ChevronLeft /></button>
                            <span className="font-black text-gray-800 text-lg tracking-tight min-w-[140px] text-center">
                                {currentMonth.getFullYear()}. {String(currentMonth.getMonth() + 1).padStart(2, '0')}
                            </span>
                            <button onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1))} className="p-2 hover:bg-pink-50 rounded-xl text-pink-400 transition-colors"><ChevronRight /></button>
                        </div>
                    )}
                </div>

                {/* List Content */}
                <div className="flex-1 p-8 cute-scrollbar overflow-y-auto">
                    {loading ? (
                        <div className="h-full flex flex-col items-center justify-center">
                            <div className="relative mb-4">
                                <Heart className="w-16 h-16 text-pink-200 fill-pink-100 animate-ping absolute inset-0" />
                                <Heart className="w-16 h-16 text-pink-400 fill-pink-400 relative z-10" />
                            </div>
                            <p className="text-pink-400 font-black italic text-lg">기억하는 중...</p>
                        </div>
                    ) : viewMode === 'list' ? (
                        <div className="space-y-4">
                            {filteredTodos.length === 0 ? (
                                <div className="text-center py-24 flex flex-col items-center opacity-30">
                                    <div className="bg-pink-50 p-8 rounded-full mb-6"><Sparkles size={60} className="text-pink-300" /></div>
                                    <p className="text-gray-500 font-black text-xl">오늘은 아직 깨끗한 하루예요! 🌸</p>
                                    <p className="text-gray-400 font-bold mt-2">새로운 할 일을 추가해서 하루를 채워보세요.</p>
                                </div>
                            ) : (
                                filteredTodos.map(todo => (
                                    <div key={todo.id} className={`group flex items-center justify-between p-5 rounded-[1.5rem] border-2 transition-all hover:translate-x-1 ${todo.is_completed ? 'bg-gray-50 border-gray-100 opacity-60' : 'bg-white border-pink-50 hover:border-pink-200 shadow-sm'}`}>
                                        <div className="flex items-center gap-5">
                                            <button 
                                                onClick={() => toggleTodo(todo.id, todo.is_completed)} 
                                                className={`transition-all press-effect ${todo.is_completed ? 'text-pink-400' : 'text-pink-200 hover:text-pink-400'}`}
                                            >
                                                {todo.is_completed ? <CheckCircle2 size={30} className="fill-pink-50" /> : <Circle size={30} strokeWidth={1.5} />}
                                            </button>
                                            <div className="flex flex-col">
                                                <div className="flex items-center gap-3">
                                                    <span className={`text-lg font-black tracking-tight ${todo.is_completed ? 'line-through text-gray-400 font-bold' : 'text-gray-800'}`}>{todo.task}</span>
                                                    <span className={`text-[10px] px-3 py-1 rounded-full text-white font-black tracking-wider uppercase ${todo.scope === 'public' ? 'bg-blue-400 shadow-lg shadow-blue-50' : 'bg-purple-400 shadow-lg shadow-purple-50'}`}>
                                                        {todo.scope === 'public' ? 'Work' : 'Home'}
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-3 mt-1">
                                                    <div className="flex items-center gap-1 text-pink-400 font-black text-xs bg-pink-50/50 px-2 py-0.5 rounded-lg">
                                                        <CalendarIcon size={12} />
                                                        {todo.due_date}
                                                    </div>
                                                    <span className="text-xs text-gray-400 font-bold bg-gray-100 px-2 py-0.5 rounded-lg">
                                                        {CATEGORIES.find(c => c.value === todo.category)?.label}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                        <button 
                                            onClick={() => deleteTodo(todo.id)} 
                                            className="text-gray-200 hover:text-rose-400 p-3 transition-all opacity-0 group-hover:opacity-100"
                                        >
                                            <Trash2 size={20} />
                                        </button>
                                    </div>
                                ))
                            )}
                        </div>
                    ) : (
                        /* Calendar Grid */
                        <div className="grid grid-cols-7 gap-3">
                            {['SUN','MON','TUE','WED','THU','FRI','SAT'].map((d, i) => (
                                <div key={d} className={`text-center text-xs font-black py-2 rounded-lg ${i === 0 ? 'text-rose-400 bg-rose-50/50' : i === 6 ? 'text-blue-400 bg-blue-50/50' : 'text-gray-400 bg-gray-50/50'}`}>{d}</div>
                            ))}
                            {calendarDays.map((date, idx) => {
                                if (!date) return <div key={`empty-${idx}`} className="aspect-square bg-pink-50/10 rounded-2xl"></div>;
                                const dateStr = date.toISOString().split('T')[0];
                                const dayTodos = filteredTodos.filter(t => t.due_date === dateStr);
                                const isToday = new Date().toISOString().split('T')[0] === dateStr;

                                return (
                                    <div key={dateStr} className={`aspect-square p-3 border-2 border-pink-50 rounded-3xl relative overflow-hidden group hover:border-pink-200 transition-all ${isToday ? 'bg-pink-100/30 border-pink-200 shadow-inner' : 'bg-white'}`}>
                                        <span className={`text-sm font-black ${isToday ? 'text-pink-600' : date.getDay() === 0 ? 'text-rose-400' : date.getDay() === 6 ? 'text-blue-400' : 'text-gray-600'}`}>
                                            {date.getDate()}
                                        </span>
                                        <div className="mt-2 flex flex-wrap gap-1">
                                            {dayTodos.slice(0, 4).map(t => (
                                                <div 
                                                    key={t.id} 
                                                    className={`w-2 h-2 rounded-full ${t.is_completed ? 'bg-gray-200' : t.scope === 'public' ? 'bg-blue-400' : 'bg-purple-400'} shadow-sm`}
                                                ></div>
                                            ))}
                                            {dayTodos.length > 4 && <div className="text-[8px] font-black text-pink-400">+{dayTodos.length - 4}</div>}
                                        </div>
                                        {isToday && <div className="absolute top-1 right-1"><Heart size={8} className="text-pink-500 fill-pink-500" /></div>}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
                
                <div className="bg-pink-100/30 py-4 text-center">
                    <p className="text-[10px] font-black text-pink-300 tracking-[0.2em] uppercase">Made with love • Every moment counts</p>
                </div>
            </div>
        </main>
      </div>
    </div>
  );
}
