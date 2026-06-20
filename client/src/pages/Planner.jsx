import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Calendar as CalendarIcon, Clock, MapPin, Plus, Trash2, 
  ChevronLeft, ChevronRight, Check, Share2
} from 'lucide-react';

export const Planner = () => {
  const { schedule, addSchedule, deleteSchedule } = useApp();
  
  // Timetable view Day Selector
  const [activeDay, setActiveDay] = useState('Monday');
  const [showAddModal, setShowAddModal] = useState(false);
  const [syncedStatus, setSyncedStatus] = useState(false);

  // New Class Form State
  const [title, setTitle] = useState('');
  const [day, setDay] = useState('Monday');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [location, setLocation] = useState('');
  const [subject, setSubject] = useState('Computer Science');
  const [color, setColor] = useState('#3b82f6'); // default blue

  const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  const COLORS = [
    { value: '#3b82f6', label: 'Blue' },
    { value: '#10b981', label: 'Green' },
    { value: '#8b5cf6', label: 'Purple' },
    { value: '#ec4899', label: 'Pink' },
    { value: '#f59e0b', label: 'Amber' },
    { value: '#ef4444', label: 'Red' }
  ];

  const handleAddClass = (e) => {
    e.preventDefault();
    if (!title || !startTime || !endTime) return;
    
    addSchedule({
      title,
      day,
      startTime,
      endTime,
      location,
      subject,
      color
    });

    // Reset Form
    setTitle('');
    setLocation('');
    setShowAddModal(false);
  };

  const handleGoogleCalendarSync = () => {
    setSyncedStatus(true);
    setTimeout(() => {
      setSyncedStatus(false);
      alert('📅 Sync Successful! All StudyForge timetables have been successfully simulated/exported to your external Google Calendar.');
    }, 1500);
  };

  // Sort schedule items by start time
  const getSortedScheduleForDay = (targetDay) => {
    return schedule
      .filter(item => item.day === targetDay)
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
  };

  return (
    <div className="space-y-8 font-sans">
      
      {/* Header section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold font-display text-slate-800 dark:text-slate-100 flex items-center gap-2.5">
            Study Planner
          </h2>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Map out your weekly lecture timetables and study blocks.
          </p>
        </div>

        <div className="flex gap-3">
          {/* Sync Calendar */}
          <button
            onClick={handleGoogleCalendarSync}
            disabled={syncedStatus}
            className="px-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center justify-center gap-1.5 transition-all shadow-neo cursor-pointer disabled:opacity-60"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>{syncedStatus ? 'Syncing...' : 'Google Calendar Sync'}</span>
          </button>

          {/* Add schedule button */}
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-xs font-bold shadow-lg shadow-violet-500/10 hover:shadow-violet-600/20 flex items-center justify-center gap-1.5 transition-all btn-bounce cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Event</span>
          </button>
        </div>
      </div>

      {/* Week Navigation Selector Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5 rounded-3xl shadow-neo flex overflow-x-auto gap-1">
        {DAYS.map((d) => {
          const count = schedule.filter(item => item.day === d).length;
          const isActive = activeDay === d;

          return (
            <button
              key={d}
              onClick={() => setActiveDay(d)}
              className={`flex-1 min-w-[90px] py-3 rounded-2xl text-xs font-bold transition-all flex flex-col items-center gap-1 cursor-pointer ${
                isActive 
                  ? 'bg-violet-500 text-white shadow-md shadow-violet-500/15' 
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50'
              }`}
            >
              <span>{d}</span>
              <span className={`text-[9px] px-1.5 py-0.5 rounded-full ${
                isActive ? 'bg-white/20 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500'
              }`}>
                {count} {count === 1 ? 'event' : 'events'}
              </span>
            </button>
          );
        })}
      </div>

      {/* Timetable schedule display */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-neo min-h-[300px]">
        <h3 className="text-lg font-bold font-display text-slate-800 dark:text-slate-100 mb-5 flex items-center gap-2">
          <CalendarIcon className="w-5 h-5 text-violet-600" />
          Timetable for {activeDay}
        </h3>

        {getSortedScheduleForDay(activeDay).length === 0 ? (
          <div className="py-16 text-center bg-slate-50/50 dark:bg-slate-800/10 border border-dashed border-slate-200 dark:border-slate-800/80 rounded-2xl">
            <CalendarIcon className="w-12 h-12 text-slate-300 dark:text-slate-650 mx-auto mb-3" />
            <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300">Quiet Day!</h4>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 max-w-xs mx-auto">
              No classes or study sessions mapped out for {activeDay}. Add one to structure your hours.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {getSortedScheduleForDay(activeDay).map((item) => (
              <div
                key={item.id}
                className="p-5 rounded-3xl border border-slate-150 dark:border-slate-800/80 bg-white dark:bg-slate-900 shadow-neo transition-all hover:scale-[1.005] flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-4">
                  {/* Color bar */}
                  <div 
                    className="w-2 h-12 rounded-full self-stretch"
                    style={{ backgroundColor: item.color }}
                  ></div>
                  
                  <div className="space-y-1">
                    <span className="inline-block bg-slate-100 dark:bg-slate-850 text-[10px] text-slate-500 dark:text-slate-450 font-bold px-2 py-0.5 rounded-md uppercase">
                      {item.subject}
                    </span>
                    <h4 className="text-md font-bold text-slate-800 dark:text-slate-100 leading-snug">{item.title}</h4>
                    
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400 dark:text-slate-500 font-semibold mt-1">
                      <div className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{item.startTime} - {item.endTime}</span>
                      </div>
                      {item.location && (
                        <div className="flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5" />
                          <span>{item.location}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Delete button */}
                <button
                  onClick={() => deleteSchedule(item.id)}
                  className="p-2 rounded-xl text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 transition-all cursor-pointer self-end md:self-center"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Timetable Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-950/45 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 max-w-md w-full p-6 shadow-2xl relative">
            <h3 className="text-lg font-bold font-display text-slate-800 dark:text-slate-100 mb-4">Forge Timetable Slot</h3>
            
            <form onSubmit={handleAddClass} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-450 uppercase">Session Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. CS 301 Lecture or Library study"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-250 dark:border-slate-750 rounded-xl text-xs font-semibold focus:outline-none dark:text-slate-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-450 uppercase">Day</label>
                  <select
                    value={day}
                    onChange={(e) => setDay(e.target.value)}
                    className="w-full px-2.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-250 dark:border-slate-750 rounded-xl text-xs font-semibold focus:outline-none dark:text-slate-100 cursor-pointer"
                  >
                    {DAYS.map(d => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-450 uppercase">Subject</label>
                  <select
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full px-2.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-250 dark:border-slate-750 rounded-xl text-xs font-semibold focus:outline-none dark:text-slate-100 cursor-pointer"
                  >
                    <option value="Computer Science">Computer Science</option>
                    <option value="Mathematics">Mathematics</option>
                    <option value="Physics">Physics</option>
                    <option value="Chemistry">Chemistry</option>
                    <option value="General">General</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-450 uppercase">Start Time</label>
                  <input
                    type="time"
                    required
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-250 dark:border-slate-750 rounded-xl text-xs font-semibold focus:outline-none dark:text-slate-100 cursor-pointer"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-450 uppercase">End Time</label>
                  <input
                    type="time"
                    required
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-250 dark:border-slate-750 rounded-xl text-xs font-semibold focus:outline-none dark:text-slate-100 cursor-pointer"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-450 uppercase">Location / Link</label>
                <input
                  type="text"
                  placeholder="e.g. Science Complex 402"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-250 dark:border-slate-750 rounded-xl text-xs font-semibold focus:outline-none dark:text-slate-100"
                />
              </div>

              {/* Color Categories */}
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-450 uppercase block">Tag Color</label>
                <div className="flex gap-2">
                  {COLORS.map((c) => (
                    <button
                      key={c.value}
                      type="button"
                      onClick={() => setColor(c.value)}
                      className={`w-7 h-7 rounded-full flex items-center justify-center border-2 transition-all cursor-pointer ${
                        color === c.value ? 'border-slate-800 dark:border-white scale-110' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: c.value }}
                    >
                      {color === c.value && <Check className="w-3.5 h-3.5 text-white" />}
                    </button>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-2.5 border border-slate-200 dark:border-slate-750 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-350 cursor-pointer transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-xs font-bold shadow-lg shadow-violet-500/10 cursor-pointer transition-all"
                >
                  Save Event
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
