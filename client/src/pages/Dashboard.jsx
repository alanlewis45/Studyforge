import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Flame, Award, BookOpen, Clock, AlertCircle, 
  Calendar, CheckCircle, Music, Play, Pause, RefreshCw, Volume2
} from 'lucide-react';

const QUOTES = [
  { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
  { text: "It always seems impossible until it's done.", author: "Nelson Mandela" },
  { text: "Believe you can and you're halfway there.", author: "Theodore Roosevelt" },
  { text: "You don't have to be perfect to be amazing.", author: "Anonymous" },
  { text: "Focus on progress, not perfection.", author: "Bill Gates" },
  { text: "Ninety percent of success is showing up.", author: "Woody Allen" },
  { text: "There are no shortcuts to any place worth going.", author: "Beverly Sills" }
];

const TRACKS = [
  { name: 'Lofi Study Beats', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' },
  { name: 'Rainy Cafe Ambient', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3' },
  { name: 'White Noise Focus', url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3' }
];

export const Dashboard = ({ setActiveTab }) => {
  const { user, tasks, exams, schedule, analytics, toggleHabit } = useApp();
  
  // Quote State
  const [quote, setQuote] = useState(QUOTES[0]);
  const [quoteFade, setQuoteFade] = useState(false);

  // Audio State
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTrack, setCurrentTrack] = useState(0);
  const [volume, setVolume] = useState(0.5);
  const audioRef = useRef(null);

  const rotateQuote = () => {
    setQuoteFade(true);
    setTimeout(() => {
      const idx = Math.floor(Math.random() * QUOTES.length);
      setQuote(QUOTES[idx]);
      setQuoteFade(false);
    }, 350);
  };

  // Audio Controller
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  const togglePlayMusic = () => {
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().catch(err => console.log('Audio autoplay blocked by browser', err));
      setIsPlaying(true);
    }
  };

  const changeTrack = (idx) => {
    setIsPlaying(false);
    setCurrentTrack(idx);
    // Let HTML5 audio update track source
    setTimeout(() => {
      if (audioRef.current) {
        audioRef.current.load();
        audioRef.current.play().catch(e => console.log(e));
        setIsPlaying(true);
      }
    }, 100);
  };

  // Calculations
  const incompleteTasks = tasks.filter(t => !t.completed);
  const highPriorityTasks = incompleteTasks.filter(t => t.priority === 'High');
  
  // Hours studied (Convert database duration minutes to hours)
  const totalStudyMinutes = analytics?.studySessions?.reduce((acc, s) => acc + s.duration, 0) || 0;
  const hoursStudied = (totalStudyMinutes / 60).toFixed(1);

  // Upcoming classes for today
  const getTodayDay = () => {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return days[new Date().getDay()];
  };
  const todayClasses = schedule.filter(s => s.day === getTodayDay());

  return (
    <div className="space-y-8 font-sans">
      
      {/* 1. Header & Quick stats */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-extrabold font-display text-slate-800 dark:text-slate-100 flex items-center gap-2">
            Hey, {user?.name || 'Student'}! 👋
          </h2>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Welcome back to your desk. Here is your study layout for today.
          </p>
        </div>

        {/* Level & Streak Stats Grid */}
        <div className="flex gap-4">
          <div className="flex items-center gap-3 bg-white dark:bg-slate-900 px-5 py-3.5 rounded-2xl border border-slate-200 dark:border-slate-800/80 shadow-neo">
            <div className="w-10 h-10 rounded-xl bg-orange-100 dark:bg-orange-500/10 flex items-center justify-center text-orange-500">
              <Flame className="w-5 h-5 fill-orange-500" />
            </div>
            <div>
              <p className="text-xs text-slate-400 font-semibold uppercase">Streak</p>
              <h4 className="text-md font-extrabold font-display text-slate-800 dark:text-slate-200">{user?.streak || 0} Days</h4>
            </div>
          </div>

          <div className="flex items-center gap-3 bg-white dark:bg-slate-900 px-5 py-3.5 rounded-2xl border border-slate-200 dark:border-slate-800/80 shadow-neo">
            <div className="w-10 h-10 rounded-xl bg-violet-100 dark:bg-violet-500/10 flex items-center justify-center text-violet-600">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-slate-400 font-semibold uppercase">Score</p>
              <h4 className="text-md font-extrabold font-display text-slate-800 dark:text-slate-200">{user?.xp || 0} XP</h4>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Grid Dashboard Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Columns (Col Span 2) */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Daily Progress Tracker Ring Card */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-neo flex flex-col md:flex-row items-center gap-6">
            <div className="relative w-32 h-32 flex-shrink-0 flex items-center justify-center">
              {/* Circular progress SVG */}
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="64"
                  cy="64"
                  r="52"
                  className="stroke-slate-100 dark:stroke-slate-800 fill-transparent"
                  strokeWidth="8"
                />
                <circle
                  cx="64"
                  cy="64"
                  r="52"
                  className="stroke-violet-600 fill-transparent"
                  strokeWidth="8"
                  strokeDasharray={2 * Math.PI * 52}
                  strokeDashoffset={2 * Math.PI * 52 * (1 - Math.min(1, totalStudyMinutes / 240))}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute flex flex-col items-center justify-center">
                <span className="text-2xl font-black font-display text-violet-600 dark:text-violet-400">{Math.round((totalStudyMinutes / 240) * 100)}%</span>
                <span className="text-[10px] uppercase font-bold text-slate-400">Daily Goal</span>
              </div>
            </div>
            
            <div className="space-y-3 flex-1 text-center md:text-left">
              <span className="inline-block bg-violet-100 dark:bg-violet-500/10 text-violet-600 px-2.5 py-1 rounded-full text-xs font-bold">
                Focus Goal
              </span>
              <h3 className="text-xl font-bold font-display text-slate-800 dark:text-slate-100">
                You have studied {hoursStudied} hours today
              </h3>
              <p className="text-sm text-slate-400 dark:text-slate-500">
                Your standard goal is 4 hours (240 mins) of focus study per day. Use the Pomodoro timer to rack up focus sessions!
              </p>
              <div className="flex justify-center md:justify-start gap-3 pt-1">
                <button 
                  onClick={() => setActiveTab('flashcards')} 
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700/80 rounded-xl text-xs font-bold btn-bounce shadow-neo cursor-pointer"
                >
                  Review Flashcards
                </button>
                <button 
                  onClick={() => setActiveTab('aiassistant')} 
                  className="px-4 py-2 bg-violet-600 text-white hover:bg-violet-700 rounded-xl text-xs font-bold btn-bounce shadow-md shadow-violet-600/10 cursor-pointer"
                >
                  Ask AI Doubt
                </button>
              </div>
            </div>
          </div>

          {/* Today's Schedule Card */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-neo">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="text-lg font-bold font-display text-slate-800 dark:text-slate-100 flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-violet-600" />
                  Today's Classes & Sessions
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">Classes loaded from your planner.</p>
              </div>
              <button 
                onClick={() => setActiveTab('planner')} 
                className="text-xs font-bold text-violet-600 dark:text-violet-400 hover:underline"
              >
                Open Planner
              </button>
            </div>

            {todayClasses.length === 0 ? (
              <div className="py-8 text-center bg-slate-50 dark:bg-slate-800/20 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl">
                <p className="text-sm text-slate-400 dark:text-slate-500">No classes scheduled for today ({getTodayDay()}).</p>
                <button 
                  onClick={() => setActiveTab('planner')}
                  className="mt-3 px-3.5 py-1.5 bg-violet-50 dark:bg-violet-500/10 text-violet-600 dark:text-violet-400 text-xs font-bold rounded-xl border border-violet-100 dark:border-violet-500/20 hover:bg-violet-100 transition-all btn-bounce cursor-pointer"
                >
                  + Add Class
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {todayClasses.map((item) => (
                  <div 
                    key={item.id}
                    className="p-4 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-start gap-3 bg-white dark:bg-slate-900 shadow-neo transition-all hover:scale-[1.01]"
                  >
                    <div 
                      className="w-1.5 h-12 rounded-full"
                      style={{ backgroundColor: item.color }}
                    ></div>
                    <div className="min-w-0">
                      <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200 truncate">{item.title}</h4>
                      <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">{item.startTime} - {item.endTime}</p>
                      <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider mt-1">{item.location || 'Online'}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Tasks checklist */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-neo">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-bold font-display text-slate-800 dark:text-slate-100 flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-emerald-500" />
                  Urgent Task Checklist
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">High priority items requiring attention.</p>
              </div>
              <button 
                onClick={() => setActiveTab('tasks')} 
                className="text-xs font-bold text-violet-600 dark:text-violet-400 hover:underline"
              >
                Go to Tasks
              </button>
            </div>

            {highPriorityTasks.length === 0 ? (
              <div className="p-5 text-center bg-slate-50 dark:bg-slate-800/10 rounded-2xl border border-slate-100 dark:border-slate-800/60">
                <p className="text-sm text-slate-400 dark:text-slate-500">✨ All high priority tasks completed! Good job.</p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {highPriorityTasks.slice(0, 3).map((task) => (
                  <div 
                    key={task.id}
                    className="flex items-center justify-between p-3.5 bg-slate-50/50 dark:bg-slate-800/30 border border-slate-200/50 dark:border-slate-800/60 rounded-xl"
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-2.5 h-2.5 rounded-full bg-red-500"></span>
                      <span className="text-sm font-semibold text-slate-700 dark:text-slate-300 truncate max-w-sm md:max-w-md">{task.title}</span>
                    </div>
                    <span className="text-[10px] font-bold text-red-600 bg-red-50 dark:bg-red-950/20 px-2 py-0.5 rounded-md border border-red-100 dark:border-red-900/30">
                      HIGH
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* Right Sidebar Columns (Col Span 1) */}
        <div className="space-y-8">
          
          {/* Upcoming Exams Countdown */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-neo">
            <h3 className="text-lg font-bold font-display text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-violet-600" />
              Exam Countdown
            </h3>
            
            {exams.length === 0 ? (
              <div className="py-6 text-center text-slate-400 text-sm">
                No upcoming exams added.
                <button 
                  onClick={() => setActiveTab('examprep')}
                  className="block mx-auto mt-2 text-xs text-violet-500 font-bold hover:underline"
                >
                  Add an exam date
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {exams.map((exam) => {
                  const daysLeft = Math.ceil((new Date(exam.date) - new Date()) / (1000 * 60 * 60 * 24));
                  const isOverdue = daysLeft < 0;

                  return (
                    <div 
                      key={exam.id}
                      className="p-3.5 bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 rounded-2xl flex items-center justify-between"
                    >
                      <div className="min-w-0 flex-1 pr-2">
                        <h4 className="text-xs font-black font-display text-slate-700 dark:text-slate-300 truncate">{exam.title}</h4>
                        <p className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold uppercase mt-0.5">{exam.subject}</p>
                      </div>
                      
                      <div className="flex-shrink-0 text-right">
                        {isOverdue ? (
                          <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500">Finished</span>
                        ) : (
                          <div className="bg-violet-50 dark:bg-violet-950/20 px-3 py-1 rounded-xl text-center border border-violet-100 dark:border-violet-900/30">
                            <span className="block text-sm font-black font-display text-violet-600 dark:text-violet-400">{daysLeft}</span>
                            <span className="block text-[8px] uppercase font-black text-slate-400">days left</span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Habit Tracker list */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-neo">
            <h3 className="text-lg font-bold font-display text-slate-800 dark:text-slate-100 mb-4 flex items-center gap-2">
              <Award className="w-5 h-5 text-violet-600" />
              Daily Habit Tracker
            </h3>
            
            <div className="space-y-3.5">
              {analytics?.habits?.map((habit) => {
                const todayStr = new Date().toISOString().slice(0, 10);
                const isChecked = !!habit.history[todayStr];

                return (
                  <div 
                    key={habit.id}
                    className="flex items-center justify-between p-3 rounded-2xl border border-slate-100 dark:border-slate-800/80 bg-white dark:bg-slate-900 shadow-neo"
                  >
                    <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{habit.name}</span>
                    <button
                      onClick={() => toggleHabit(habit.id)}
                      className={`w-7 h-7 rounded-xl flex items-center justify-center transition-all border ${
                        isChecked 
                          ? 'bg-emerald-500 border-emerald-500 text-white' 
                          : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-transparent'
                      }`}
                    >
                      <CheckCircle className="w-4 h-4 text-white" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Background Music player widget */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-neo">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold font-display text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <Music className="w-5 h-5 text-violet-600" />
                Focus Ambient Player
              </h3>
              <Volume2 className="w-4 h-4 text-slate-400" />
            </div>

            <audio 
              ref={audioRef}
              src={TRACKS[currentTrack].url}
              loop
            />

            <div className="bg-slate-50 dark:bg-slate-800/40 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-3.5">
              <div className="text-center">
                <span className="text-[10px] uppercase font-bold text-slate-400">Currently Streaming</span>
                <p className="text-xs font-extrabold text-slate-700 dark:text-slate-200 mt-0.5 truncate">
                  {TRACKS[currentTrack].name}
                </p>
              </div>

              <div className="flex justify-center items-center gap-4">
                <button
                  onClick={togglePlayMusic}
                  className="w-10 h-10 rounded-full bg-violet-600 hover:bg-violet-700 text-white flex items-center justify-center shadow-lg shadow-violet-500/10 cursor-pointer btn-bounce"
                >
                  {isPlaying ? <Pause className="w-4 h-4 fill-white" /> : <Play className="w-4 h-4 fill-white ml-0.5" />}
                </button>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[10px] text-slate-400 font-bold">Vol</span>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={volume}
                  onChange={(e) => setVolume(parseFloat(e.target.value))}
                  className="w-full h-1 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-violet-600"
                />
              </div>
            </div>

            {/* Quick Track Switcher */}
            <div className="mt-3.5 space-y-1">
              {TRACKS.map((t, idx) => (
                <button
                  key={t.name}
                  onClick={() => changeTrack(idx)}
                  className={`w-full text-left px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-between border ${
                    currentTrack === idx 
                      ? 'bg-violet-50 dark:bg-violet-950/20 text-violet-600 dark:text-violet-400 border-violet-100 dark:border-violet-900/30' 
                      : 'border-transparent text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <span>{t.name}</span>
                  {currentTrack === idx && isPlaying && <span className="w-1.5 h-1.5 rounded-full bg-violet-500 animate-ping"></span>}
                </button>
              ))}
            </div>
          </div>

          {/* Motivational Quote block */}
          <div className="bg-gradient-to-br from-violet-600 to-indigo-700 rounded-3xl p-6 text-white relative overflow-hidden shadow-xl shadow-violet-500/10">
            <div className="absolute top-[-20%] right-[-20%] w-32 h-32 bg-white/10 rounded-full blur-xl"></div>
            <div className="relative z-10 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">Inspiration</span>
                <button 
                  onClick={rotateQuote}
                  className="p-1 rounded-lg hover:bg-white/10 text-white/80 hover:text-white transition-all"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className={`transition-opacity duration-300 min-h-[60px] ${quoteFade ? 'opacity-0' : 'opacity-100'}`}>
                <p className="text-sm font-semibold italic leading-relaxed">
                  "{quote.text}"
                </p>
                <p className="text-[11px] text-indigo-200 mt-2 font-bold">— {quote.author}</p>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
