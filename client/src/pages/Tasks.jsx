import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  CheckSquare, Square, Trash2, Calendar, AlertTriangle, 
  Plus, ArrowUpDown, Filter
} from 'lucide-react';

export const Tasks = () => {
  const { tasks, addTask, toggleTask, deleteTask } = useApp();
  
  // Form State
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [subject, setSubject] = useState('Computer Science');
  
  // Filter & Sort State
  const [activeTab, setActiveTab] = useState('active'); // 'all' | 'active' | 'completed'
  const [sortBy, setSortBy] = useState('dueDate'); // 'dueDate' | 'priority'
  const [subjectFilter, setSubjectFilter] = useState('All');

  // Available subjects from schedule/tasks to filter by
  const subjects = ['All', ...new Set(tasks.map(t => t.subject))];

  const handleAddTask = (e) => {
    e.preventDefault();
    if (!title) return;
    addTask(title, dueDate, priority, subject);
    setTitle('');
    setDueDate('');
  };

  const getPriorityWeight = (p) => {
    switch (p) {
      case 'High': return 3;
      case 'Medium': return 2;
      case 'Low': return 1;
      default: return 0;
    }
  };

  // Filter and Sort Tasks logic
  const processedTasks = tasks
    .filter(task => {
      // Tab Filter
      if (activeTab === 'active') return !task.completed;
      if (activeTab === 'completed') return task.completed;
      return true;
    })
    .filter(task => {
      // Subject Filter
      if (subjectFilter === 'All') return true;
      return task.subject === subjectFilter;
    })
    .sort((a, b) => {
      // Sort logic
      if (sortBy === 'dueDate') {
        return new Date(a.dueDate) - new Date(b.dueDate);
      }
      if (sortBy === 'priority') {
        return getPriorityWeight(b.priority) - getPriorityWeight(a.priority);
      }
      return 0;
    });

  const getPriorityBadgeColor = (p) => {
    switch (p) {
      case 'High':
        return 'text-red-600 bg-red-50 dark:bg-red-950/20 border-red-100 dark:border-red-900/30';
      case 'Medium':
        return 'text-amber-600 bg-amber-50 dark:bg-amber-950/20 border-amber-100 dark:border-amber-900/30';
      case 'Low':
        return 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20 border-emerald-100 dark:border-emerald-900/30';
      default:
        return 'text-slate-600 bg-slate-50 border-slate-100';
    }
  };

  return (
    <div className="space-y-8 font-sans">
      
      {/* Page Title */}
      <div>
        <h2 className="text-3xl font-extrabold font-display text-slate-800 dark:text-slate-100">Task Engine</h2>
        <p className="text-slate-500 dark:text-slate-400 mt-1">
          Organize your assignments, readings, and study tasks with ease.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* Form Panel (Left/Top) */}
        <div className="lg:col-span-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-neo space-y-5">
          <h3 className="text-lg font-bold font-display text-slate-800 dark:text-slate-100">Forge New Task</h3>
          
          <form onSubmit={handleAddTask} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase">Task Title</label>
              <input
                type="text"
                required
                placeholder="e.g. Read DBMS normal forms chapter"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/25 focus:border-violet-500 dark:text-slate-100"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-400 uppercase">Subject</label>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold focus:outline-none dark:text-slate-100 cursor-pointer"
                >
                  <option value="Computer Science">Computer Science</option>
                  <option value="Mathematics">Mathematics</option>
                  <option value="Physics">Physics</option>
                  <option value="Chemistry">Chemistry</option>
                  <option value="General">General</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-400 uppercase">Priority</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold focus:outline-none dark:text-slate-100 cursor-pointer"
                >
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase">Deadline Date</label>
              <input
                type="datetime-local"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold focus:outline-none dark:text-slate-100 cursor-pointer"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-xs font-bold shadow-lg shadow-violet-500/10 hover:shadow-violet-600/20 flex items-center justify-center gap-1.5 transition-all btn-bounce cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Forge Task (+50 XP)</span>
            </button>
          </form>
        </div>

        {/* Task List Panel (Right/Bottom) */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Filtering bar */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 rounded-3xl shadow-neo flex flex-col md:flex-row md:items-center justify-between gap-4">
            {/* Tabs */}
            <div className="flex gap-1.5 p-1 bg-slate-100/80 dark:bg-slate-800 rounded-2xl">
              {['all', 'active', 'completed'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-1.5 rounded-xl text-xs font-bold capitalize transition-all cursor-pointer ${
                    activeTab === tab 
                      ? 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 shadow-sm' 
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-700'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Sorting & Filter controls */}
            <div className="flex flex-wrap gap-3">
              {/* Subject dropdown filter */}
              <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 px-2.5 py-1.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300">
                <Filter className="w-3.5 h-3.5" />
                <select
                  value={subjectFilter}
                  onChange={(e) => setSubjectFilter(e.target.value)}
                  className="bg-transparent focus:outline-none cursor-pointer text-slate-600 dark:text-slate-300 font-bold"
                >
                  {subjects.map(sub => (
                    <option key={sub} value={sub}>{sub}</option>
                  ))}
                </select>
              </div>

              {/* Sort selector */}
              <button
                onClick={() => setSortBy(prev => prev === 'dueDate' ? 'priority' : 'dueDate')}
                className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-700/50 transition-all"
              >
                <ArrowUpDown className="w-3.5 h-3.5" />
                <span>Sort: {sortBy === 'dueDate' ? 'Deadline' : 'Priority'}</span>
              </button>
            </div>
          </div>

          {/* List display */}
          {processedTasks.length === 0 ? (
            <div className="py-16 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-neo">
              <CheckSquare className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
              <h4 className="text-md font-bold text-slate-700 dark:text-slate-300">No Tasks Found</h4>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 max-w-xs mx-auto">
                Clean desk! Create a task using the dashboard helper or sidebar module to begin scheduling.
              </p>
            </div>
          ) : (
            <div className="space-y-3.5">
              {processedTasks.map((task) => {
                const isOverdue = !task.completed && new Date(task.dueDate) < new Date();
                
                return (
                  <div 
                    key={task.id}
                    className={`p-4 rounded-3xl border bg-white dark:bg-slate-900 shadow-neo transition-all duration-150 flex items-start justify-between gap-4 border-slate-200 dark:border-slate-800 ${
                      task.completed ? 'opacity-60 bg-slate-50/50 dark:bg-slate-800/10' : ''
                    }`}
                  >
                    <div className="flex items-start gap-3.5 min-w-0">
                      {/* Interactive checkbox */}
                      <button
                        onClick={() => toggleTask(task.id)}
                        className={`mt-0.5 w-5 h-5 rounded-lg flex items-center justify-center border transition-all cursor-pointer ${
                          task.completed 
                            ? 'bg-violet-600 border-violet-600 text-white' 
                            : 'border-slate-300 dark:border-slate-700 hover:border-violet-500 bg-white dark:bg-slate-800'
                        }`}
                      >
                        {task.completed && <CheckSquare className="w-3.5 h-3.5 text-white fill-violet-600" />}
                      </button>

                      <div className="min-w-0">
                        <p className={`text-sm font-semibold text-slate-800 dark:text-slate-200 leading-snug ${
                          task.completed ? 'line-through text-slate-400 dark:text-slate-500' : ''
                        }`}>
                          {task.title}
                        </p>

                        <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 mt-2">
                          <span className="inline-block bg-slate-100 dark:bg-slate-800 text-[10px] text-slate-500 dark:text-slate-400 font-bold px-2 py-0.5 rounded-md">
                            {task.subject}
                          </span>
                          
                          {task.dueDate && (
                            <div className={`flex items-center gap-1 text-[10px] font-bold ${
                              isOverdue ? 'text-red-500' : 'text-slate-400 dark:text-slate-500'
                            }`}>
                              <Calendar className="w-3.5 h-3.5" />
                              <span>{new Date(task.dueDate).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}</span>
                              {isOverdue && <span className="flex items-center gap-0.5 bg-red-50 dark:bg-red-950/20 px-1 rounded"><AlertTriangle className="w-3 h-3 text-red-500" /> Overdue</span>}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3.5">
                      <span className={`text-[10px] font-black border uppercase px-2.5 py-0.5 rounded-md ${getPriorityBadgeColor(task.priority)}`}>
                        {task.priority}
                      </span>
                      <button
                        onClick={() => deleteTask(task.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-all cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

        </div>

      </div>
    </div>
  );
};
