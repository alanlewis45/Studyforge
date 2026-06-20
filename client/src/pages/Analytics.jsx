import React from 'react';
import { useApp } from '../context/AppContext';
import { 
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, 
  PieChart, Pie, Cell, Legend, LineChart, Line
} from 'recharts';
import { 
  BarChart3, Clock, CheckSquare, Award, 
  HelpCircle, ChevronRight, Sparkles, TrendingUp
} from 'lucide-react';

export const Analytics = () => {
  const { analytics, tasks, exams } = useApp();

  const SUBJECT_COLORS = {
    'Computer Science': '#3b82f6', // blue
    'Mathematics': '#8b5cf6',      // purple
    'Physics': '#ec4899',          // pink
    'Chemistry': '#f59e0b',        // amber
    'General': '#10b981'           // green
  };

  // Compile last 7 days study hours
  const getLast7DaysData = () => {
    const data = [];
    const now = new Date();
    
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(now.getDate() - i);
      const dateStr = d.toISOString().slice(0, 10);
      
      // Filter sessions on this day
      const daySessions = analytics?.studySessions?.filter(s => s.date === dateStr) || [];
      const totalMinutes = daySessions.reduce((sum, s) => sum + s.duration, 0);
      const hours = parseFloat((totalMinutes / 60).toFixed(1));
      
      // Format X-axis label (e.g. "Mon")
      const label = d.toLocaleDateString([], { weekday: 'short' });
      
      data.push({
        name: label,
        hours: hours
      });
    }
    return data;
  };

  // Compile subject distribution hours
  const getSubjectBreakdownData = () => {
    const map = {};
    analytics?.studySessions?.forEach(s => {
      const sub = s.subject || 'General';
      map[sub] = (map[sub] || 0) + s.duration;
    });

    return Object.keys(map).map(sub => ({
      name: sub,
      value: parseFloat((map[sub] / 60).toFixed(1))
    }));
  };

  // General Aggregations
  const totalStudyMins = analytics?.studySessions?.reduce((sum, s) => sum + s.duration, 0) || 0;
  const totalHours = (totalStudyMins / 60).toFixed(1);
  const completedTasksCount = tasks.filter(t => t.completed).length;

  const last7DaysData = getLast7DaysData();
  const subjectBreakdown = getSubjectBreakdownData();

  // Calculate Average daily hours
  const averageMins = totalStudyMins / 7;
  const averageHoursStr = (averageMins / 60).toFixed(1);

  // Dynamic Productivity Insights
  const getProductivityInsights = () => {
    const insights = [];
    if (totalHours > 15) {
      insights.push({
        title: "High Focus Capacity",
        desc: "Excellent study intensity! You've logged more than 15 focus hours this week. Remember to balance breaks to avoid burnout.",
        type: "positive"
      });
    } else {
      insights.push({
        title: "Build Focus Momentum",
        desc: "You have logged under 15 focus hours. Try triggering at least one 25-minute Pomodoro block every morning to build traction.",
        type: "neutral"
      });
    }

    // Syllabus coverage check
    const examCoverage = exams.map(e => {
      const completed = e.syllabus.filter(t => t.completed).length;
      const total = e.syllabus.length;
      return { title: e.title, percent: total > 0 ? (completed / total) * 100 : 0 };
    });

    const lowCoverageExams = examCoverage.filter(e => e.percent < 50);
    if (lowCoverageExams.length > 0) {
      insights.push({
        title: "Critical Syllabus Gaps",
        desc: `Your unit preparation for '${lowCoverageExams[0].title}' is under 50%. Focus on checking off chapters in the Exam Prep module.`,
        type: "warning"
      });
    } else {
      insights.push({
        title: "Syllabus Mastery on Track",
        desc: "All your scheduled exams show syllabus completion scores above 50%. Maintain reviewing via flashcards to keep retention high.",
        type: "positive"
      });
    }

    return insights;
  };

  const insights = getProductivityInsights();

  return (
    <div className="space-y-8 font-sans">
      
      {/* Title */}
      <div>
        <h2 className="text-3xl font-extrabold font-display text-slate-800 dark:text-slate-100 flex items-center gap-2.5">
          Productivity Analytics
        </h2>
        <p className="text-slate-500 dark:text-slate-400 mt-1">
          Review hours studied, subject distributions, and automated focus insights.
        </p>
      </div>

      {/* Aggregated widgets cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Total Hours Card */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-3xl shadow-neo flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-violet-100 dark:bg-violet-500/10 flex items-center justify-center text-violet-600">
            <Clock className="w-5.5 h-5.5" />
          </div>
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase">Weekly Study Time</p>
            <h4 className="text-xl font-black font-display text-slate-800 dark:text-slate-100 mt-0.5">{totalHours} Hours</h4>
            <span className="text-[10px] text-slate-400 font-semibold">{analytics?.studySessions?.length || 0} Total Sessions</span>
          </div>
        </div>

        {/* Completed Tasks Card */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-3xl shadow-neo flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-emerald-100 dark:bg-emerald-500/10 flex items-center justify-center text-emerald-600">
            <CheckSquare className="w-5.5 h-5.5" />
          </div>
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase">Completed Tasks</p>
            <h4 className="text-xl font-black font-display text-slate-800 dark:text-slate-100 mt-0.5">{completedTasksCount} items</h4>
            <span className="text-[10px] text-slate-400 font-semibold">Active: {tasks.filter(t => !t.completed).length} items remaining</span>
          </div>
        </div>

        {/* Avg Session Card */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-3xl shadow-neo flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-amber-100 dark:bg-amber-500/10 flex items-center justify-center text-amber-500">
            <TrendingUp className="w-5.5 h-5.5" />
          </div>
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase">Daily Avg Study</p>
            <h4 className="text-xl font-black font-display text-slate-800 dark:text-slate-100 mt-0.5">{averageHoursStr} Hours</h4>
            <span className="text-[10px] text-slate-400 font-semibold">Based on last 7 days</span>
          </div>
        </div>

      </div>

      {/* Graphs Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Hours Studied Bar Chart */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-neo">
          <h3 className="text-lg font-bold font-display text-slate-800 dark:text-slate-100 mb-5 flex items-center gap-2">
            <Clock className="w-5 h-5 text-violet-600" />
            Hours Studied (Last 7 Days)
          </h3>

          <div className="h-64 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={last7DaysData}>
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '12px', color: '#fff' }}
                  labelStyle={{ fontWeight: 'bold' }}
                />
                <Bar dataKey="hours" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Subject distribution Pie chart */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-neo">
          <h3 className="text-lg font-bold font-display text-slate-800 dark:text-slate-100 mb-5 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-violet-600" />
            Subject Study Distribution
          </h3>

          {subjectBreakdown.length === 0 ? (
            <div className="py-24 text-center text-slate-400 text-xs">
              No study session logged yet. Log Pomodoros to populate charts.
            </div>
          ) : (
            <div className="h-64 w-full flex flex-col sm:flex-row items-center justify-center gap-4">
              <div className="w-1/2 h-full text-xs">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={subjectBreakdown}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={75}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {subjectBreakdown.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={SUBJECT_COLORS[entry.name] || '#10b981'} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: '8px' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Legend list */}
              <div className="flex-1 space-y-2 max-w-xs">
                {subjectBreakdown.map((entry) => (
                  <div key={entry.name} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2 font-semibold text-slate-650 dark:text-slate-350">
                      <span 
                        className="w-3 h-3 rounded-full" 
                        style={{ backgroundColor: SUBJECT_COLORS[entry.name] || '#10b981' }}
                      ></span>
                      <span>{entry.name}</span>
                    </div>
                    <span className="font-extrabold text-slate-800 dark:text-slate-100">{entry.value}h</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

      </div>

      {/* Dynamic Insights Panel */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-neo space-y-5">
        <h3 className="text-lg font-bold font-display text-slate-800 dark:text-slate-100 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-violet-600 fill-violet-650/10" />
          Productivity Insights
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {insights.map((ins, i) => (
            <div 
              key={i}
              className={`p-4 rounded-2xl border flex items-start gap-3 bg-white dark:bg-slate-900 shadow-neo ${
                ins.type === 'warning' 
                  ? 'border-red-200/50 bg-red-50/10 dark:border-red-950/20' 
                  : ins.type === 'positive' 
                  ? 'border-emerald-200/50 bg-emerald-50/10 dark:border-emerald-950/20' 
                  : 'border-slate-150 dark:border-slate-800'
              }`}
            >
              <div className="mt-0.5">
                {ins.type === 'warning' && <span className="w-2.5 h-2.5 rounded-full bg-red-500 block"></span>}
                {ins.type === 'positive' && <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 block"></span>}
                {ins.type === 'neutral' && <span className="w-2.5 h-2.5 rounded-full bg-violet-500 block"></span>}
              </div>
              <div className="space-y-0.5">
                <h4 className="text-xs font-black text-slate-700 dark:text-slate-200">{ins.title}</h4>
                <p className="text-xs text-slate-450 dark:text-slate-500 leading-relaxed">{ins.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
};
