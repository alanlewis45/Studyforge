import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { Clock, Play, Pause, RotateCcw, X, Maximize2, Minimize2, Settings } from 'lucide-react';

export const PomodoroWidget = () => {
  const { logStudySession } = useApp();
  
  // Timer States
  const [minutes, setMinutes] = useState(25);
  const [seconds, setSeconds] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [mode, setMode] = useState('focus'); // 'focus' | 'short' | 'long'
  const [customTime, setCustomTime] = useState('25');
  
  // Widget Panel State
  const [isOpen, setIsOpen] = useState(false); // Collapsed bubble vs active panel
  const [showSettings, setShowSettings] = useState(false);
  
  const intervalRef = useRef(null);

  // Synthesize crystal chime sound using Web Audio API (No assets needed!)
  const playFocusEndChime = () => {
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      
      const ctx = new AudioContextClass();
      
      // Chime 1
      const osc1 = ctx.createOscillator();
      const gain1 = ctx.createGain();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
      gain1.gain.setValueAtTime(0, ctx.currentTime);
      gain1.gain.linearRampToValueAtTime(0.3, ctx.currentTime + 0.05);
      gain1.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);
      osc1.connect(gain1);
      gain1.connect(ctx.destination);
      osc1.start();
      osc1.stop(ctx.currentTime + 0.8);

      // Chime 2 (Delayed slightly for melody effect)
      setTimeout(() => {
        const osc2 = ctx.createOscillator();
        const gain2 = ctx.createGain();
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(659.25, ctx.currentTime); // E5
        gain2.gain.setValueAtTime(0, ctx.currentTime);
        gain2.gain.linearRampToValueAtTime(0.3, ctx.currentTime + 0.05);
        gain2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.0);
        osc2.connect(gain2);
        gain2.connect(ctx.destination);
        osc2.start();
        osc2.stop(ctx.currentTime + 1.0);
      }, 150);

    } catch (e) {
      console.warn('Web Audio synthesis failed:', e);
    }
  };

  // Timer Tick Core Logic
  useEffect(() => {
    if (isActive) {
      intervalRef.current = setInterval(() => {
        if (seconds > 0) {
          setSeconds(prev => prev - 1);
        } else if (seconds === 0) {
          if (minutes === 0) {
            // Timer Complete
            setIsActive(false);
            playFocusEndChime();
            clearInterval(intervalRef.current);

            // Log Study session if focus block ended
            if (mode === 'focus') {
              const sessionMinutes = parseInt(customTime) || 25;
              logStudySession(sessionMinutes, 'Focus Session');
              alert(`🎉 Focus session complete! You earned +${sessionMinutes} XP! Take a break.`);
            } else {
              alert('🌿 Break time ended! Ready to lock back in?');
            }
            
            resetTimer();
          } else {
            setMinutes(prev => prev - 1);
            setSeconds(59);
          }
        }
      }, 1000);
    } else {
      clearInterval(intervalRef.current);
    }

    return () => clearInterval(intervalRef.current);
  }, [isActive, minutes, seconds, mode]);

  // Mode Watcher
  const selectMode = (newMode, mins) => {
    setIsActive(false);
    setMode(newMode);
    setMinutes(mins);
    setSeconds(0);
    setShowSettings(false);
  };

  const resetTimer = () => {
    setIsActive(false);
    setSeconds(0);
    if (mode === 'focus') {
      setMinutes(parseInt(customTime) || 25);
    } else if (mode === 'short') {
      setMinutes(5);
    } else {
      setMinutes(15);
    }
  };

  const togglePlay = () => {
    setIsActive(prev => !prev);
  };

  const applyCustomSettings = (e) => {
    e.preventDefault();
    const mins = parseInt(customTime);
    if (mins > 0 && mins <= 180) {
      setMinutes(mins);
      setSeconds(0);
      setIsActive(false);
      setShowSettings(false);
    }
  };

  // Helper formats
  const formatNumber = (num) => num.toString().padStart(2, '0');
  
  // Total seconds calculation for visual percent ring
  const totalSecondsInitial = () => {
    if (mode === 'focus') return (parseInt(customTime) || 25) * 60;
    if (mode === 'short') return 5 * 60;
    return 15 * 60;
  };
  const secondsRemaining = minutes * 60 + seconds;
  const progressPercent = secondsRemaining / totalSecondsInitial();

  return (
    <div className="fixed bottom-6 right-6 z-50 font-sans">
      
      {/* 1. COLLAPSED FLOATING BUBBLE */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="w-14 h-14 rounded-full bg-violet-600 hover:bg-violet-750 text-white flex items-center justify-center shadow-xl shadow-violet-500/25 border-2 border-white dark:border-slate-800 cursor-pointer btn-bounce transition-all relative"
        >
          <Clock className="w-6 h-6 animate-pulse" />
          {isActive && (
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full border border-white">
              {formatNumber(minutes)}m
            </span>
          )}
        </button>
      )}

      {/* 2. EXPANDED TIMER CONTROL BOARD */}
      {isOpen && (
        <div className="w-80 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-2xl space-y-4 relative animate-fade-in border-neo">
          {/* Header controls */}
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase font-black text-slate-400">Pomodoro Engine</span>
            <div className="flex items-center gap-1.5">
              <button 
                onClick={() => setShowSettings(prev => !prev)}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-600 transition-all cursor-pointer"
              >
                <Settings className="w-4 h-4" />
              </button>
              <button 
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-red-500 transition-all cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Quick Mode Buttons */}
          <div className="flex gap-1.5 p-1 bg-slate-100/70 dark:bg-slate-800 rounded-2xl">
            <button
              onClick={() => selectMode('focus', parseInt(customTime) || 25)}
              className={`flex-1 py-1.5 rounded-xl text-[10px] font-bold uppercase transition-all cursor-pointer ${
                mode === 'focus' ? 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 shadow-sm' : 'text-slate-500'
              }`}
            >
              Focus
            </button>
            <button
              onClick={() => selectMode('short', 5)}
              className={`flex-1 py-1.5 rounded-xl text-[10px] font-bold uppercase transition-all cursor-pointer ${
                mode === 'short' ? 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 shadow-sm' : 'text-slate-500'
              }`}
            >
              Short
            </button>
            <button
              onClick={() => selectMode('long', 15)}
              className={`flex-1 py-1.5 rounded-xl text-[10px] font-bold uppercase transition-all cursor-pointer ${
                mode === 'long' ? 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 shadow-sm' : 'text-slate-500'
              }`}
            >
              Long
            </button>
          </div>

          {/* Circular Countdown Gauge */}
          {!showSettings ? (
            <div className="flex flex-col items-center py-4">
              <div className="relative w-40 h-40 flex items-center justify-center">
                
                {/* SVG Visual Progress Circle */}
                <svg className="w-full h-full transform -rotate-90">
                  <circle
                    cx="80"
                    cy="80"
                    r="68"
                    className="stroke-slate-100 dark:stroke-slate-800 fill-transparent"
                    strokeWidth="6"
                  />
                  <circle
                    cx="80"
                    cy="80"
                    r="68"
                    className={`fill-transparent transition-all duration-300 ${
                      mode === 'focus' ? 'stroke-violet-600' : 'stroke-emerald-500'
                    }`}
                    strokeWidth="6"
                    strokeDasharray={2 * Math.PI * 68}
                    strokeDashoffset={2 * Math.PI * 68 * (1 - progressPercent)}
                    strokeLinecap="round"
                  />
                </svg>

                {/* Numeric Timer Display */}
                <div className="absolute flex flex-col items-center">
                  <span className="text-3xl font-black font-display tracking-tight text-slate-800 dark:text-slate-100">
                    {formatNumber(minutes)}:{formatNumber(seconds)}
                  </span>
                  <span className="text-[9px] uppercase font-bold text-slate-450 tracking-wider">
                    {isActive ? 'Keep Focusing' : 'Paused'}
                  </span>
                </div>
              </div>

              {/* Ticking controls */}
              <div className="flex gap-4 mt-6">
                <button
                  onClick={resetTimer}
                  className="w-10 h-10 rounded-full border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500 flex items-center justify-center cursor-pointer transition-all btn-bounce"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                
                <button
                  onClick={togglePlay}
                  className={`w-14 h-10 rounded-full flex items-center justify-center text-white cursor-pointer transition-all btn-bounce ${
                    mode === 'focus' ? 'bg-violet-650 hover:bg-violet-700' : 'bg-emerald-550 hover:bg-emerald-600'
                  }`}
                >
                  {isActive ? <Pause className="w-4 h-4 fill-white" /> : <Play className="w-4 h-4 fill-white ml-0.5" />}
                </button>
              </div>
            </div>
          ) : (
            // Custom settings panel
            <form onSubmit={applyCustomSettings} className="py-4 space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-450 uppercase">Custom Focus Minutes</label>
                <input
                  type="number"
                  min="1"
                  max="180"
                  required
                  value={customTime}
                  onChange={(e) => setCustomTime(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-250 dark:border-slate-750 rounded-xl text-xs font-semibold focus:outline-none dark:text-slate-100"
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowSettings(false)}
                  className="flex-1 py-2 border border-slate-200 dark:border-slate-750 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl text-xs font-bold text-slate-500 cursor-pointer transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-xs font-bold shadow-md shadow-violet-500/15 cursor-pointer transition-all"
                >
                  Apply
                </button>
              </div>
            </form>
          )}

        </div>
      )}

    </div>
  );
};
