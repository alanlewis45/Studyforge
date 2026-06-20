import React, { createContext, useContext, useState, useEffect } from 'react';

const AppContext = createContext();

export const useApp = () => useContext(AppContext);

export const AppProvider = ({ children }) => {
  // Theme state
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'light');
  
  // Auth state
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('token') || null);

  // Core Data States
  const [tasks, setTasks] = useState([]);
  const [notes, setNotes] = useState([]);
  const [schedule, setSchedule] = useState([]);
  const [exams, setExams] = useState([]);
  const [flashcards, setFlashcards] = useState([]);
  const [analytics, setAnalytics] = useState({ studySessions: [], attendance: [], habits: [] });
  const [loading, setLoading] = useState(true);

  // Apply dark mode theme class
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      root.style.colorScheme = 'dark';
    } else {
      root.classList.remove('dark');
      root.style.colorScheme = 'light';
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Toggle Theme helper
  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };

  // Helper to persist to localStorage if API server fails
  const saveToLocalStorageFallback = (key, data) => {
    localStorage.setItem(`fallback_${key}`, JSON.stringify(data));
  };

  const getLocalStorageFallback = (key, defaultData) => {
    const saved = localStorage.getItem(`fallback_${key}`);
    return saved ? JSON.parse(saved) : defaultData;
  };

  // Load all initial data from API, fallback to localStorage if offline
  const fetchAllData = async () => {
    if (!token && !user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const headers = { 'Authorization': `Bearer ${token}` };

      // Tasks
      const tasksRes = await fetch('/api/tasks', { headers }).then(r => r.json()).catch(() => null);
      if (tasksRes?.success) {
        setTasks(tasksRes.data);
        saveToLocalStorageFallback('tasks', tasksRes.data);
      } else {
        setTasks(getLocalStorageFallback('tasks', []));
      }

      // Notes
      const notesRes = await fetch('/api/notes', { headers }).then(r => r.json()).catch(() => null);
      if (notesRes?.success) {
        setNotes(notesRes.data);
        saveToLocalStorageFallback('notes', notesRes.data);
      } else {
        setNotes(getLocalStorageFallback('notes', []));
      }

      // Schedule
      const scheduleRes = await fetch('/api/schedule', { headers }).then(r => r.json()).catch(() => null);
      if (scheduleRes?.success) {
        setSchedule(scheduleRes.data);
        saveToLocalStorageFallback('schedule', scheduleRes.data);
      } else {
        setSchedule(getLocalStorageFallback('schedule', []));
      }

      // Exams
      const examsRes = await fetch('/api/exams', { headers }).then(r => r.json()).catch(() => null);
      if (examsRes?.success) {
        setExams(examsRes.data);
        saveToLocalStorageFallback('exams', examsRes.data);
      } else {
        setExams(getLocalStorageFallback('exams', []));
      }

      // Flashcards
      const flashcardsRes = await fetch('/api/flashcards', { headers }).then(r => r.json()).catch(() => null);
      if (flashcardsRes?.success) {
        setFlashcards(flashcardsRes.data);
        saveToLocalStorageFallback('flashcards', flashcardsRes.data);
      } else {
        setFlashcards(getLocalStorageFallback('flashcards', []));
      }

      // Analytics
      const analyticsRes = await fetch('/api/analytics', { headers }).then(r => r.json()).catch(() => null);
      if (analyticsRes?.success) {
        setAnalytics(analyticsRes.data);
        saveToLocalStorageFallback('analytics', analyticsRes.data);
      } else {
        setAnalytics(getLocalStorageFallback('analytics', { studySessions: [], attendance: [], habits: [] }));
      }
    } catch (e) {
      console.warn('Failed to load data from server. Switched to offline localStorage storage.', e);
      loadAllFromLocalStorage();
    } finally {
      setLoading(false);
    }
  };

  const loadAllFromLocalStorage = () => {
    setTasks(getLocalStorageFallback('tasks', []));
    setNotes(getLocalStorageFallback('notes', []));
    setSchedule(getLocalStorageFallback('schedule', []));
    setExams(getLocalStorageFallback('exams', []));
    setFlashcards(getLocalStorageFallback('flashcards', []));
    setAnalytics(getLocalStorageFallback('analytics', { studySessions: [], attendance: [], habits: [] }));
  };

  // Reload data when auth changes
  useEffect(() => {
    fetchAllData();
  }, [token, user]);

  // ==========================================
  // AUTHENTICATION OPERATIONS
  // ==========================================

  const login = async (email, password) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (data.success) {
        setUser(data.data.user);
        setToken(data.data.token);
        localStorage.setItem('user', JSON.stringify(data.data.user));
        localStorage.setItem('token', data.data.token);
        return { success: true };
      } else {
        return { success: false, message: data.message };
      }
    } catch (error) {
      // Offline auth bypass
      if (email && password) {
        const mockUser = {
          id: 'mock-user',
          email,
          name: email.split('@')[0].toUpperCase(),
          avatar: `https://api.dicebear.com/7.x/adventurer/svg?seed=${email}`,
          streak: 5,
          xp: 450,
          level: 1,
          lastActive: new Date().toISOString()
        };
        setUser(mockUser);
        setToken('offline-mock-token');
        localStorage.setItem('user', JSON.stringify(mockUser));
        localStorage.setItem('token', 'offline-mock-token');
        return { success: true, warning: 'Connected in Offline Mode' };
      }
      return { success: false, message: 'Server is currently offline.' };
    }
  };

  const signup = async (name, email, password) => {
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password })
      });
      const data = await res.json();
      if (data.success) {
        setUser(data.data.user);
        setToken(data.data.token);
        localStorage.setItem('user', JSON.stringify(data.data.user));
        localStorage.setItem('token', data.data.token);
        return { success: true };
      } else {
        return { success: false, message: data.message };
      }
    } catch (error) {
      // Offline signup bypass
      const mockUser = {
        id: `mock-user-${Date.now()}`,
        email,
        name,
        avatar: `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(name)}`,
        streak: 1,
        xp: 100,
        level: 1,
        lastActive: new Date().toISOString()
      };
      setUser(mockUser);
      setToken('offline-mock-token');
      localStorage.setItem('user', JSON.stringify(mockUser));
      localStorage.setItem('token', 'offline-mock-token');
      return { success: true, warning: 'Created account in Offline Mode' };
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('user');
    localStorage.removeItem('token');
  };

  const awardXp = async (amount) => {
    if (!user) return;
    const updatedUser = {
      ...user,
      xp: user.xp + amount,
      level: Math.floor((user.xp + amount) / 500) + 1
    };
    setUser(updatedUser);
    localStorage.setItem('user', JSON.stringify(updatedUser));

    // Try posting activity to server
    try {
      await fetch('/api/user/activity', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ xpEarned: amount })
      });
    } catch (e) {
      // Ignore network errors in offline mode
    }
  };


  // ==========================================
  // TASK OPERATIONS
  // ==========================================

  const addTask = async (title, dueDate, priority, subject) => {
    const tempTask = {
      id: `task-${Date.now()}`,
      title,
      dueDate: dueDate || new Date().toISOString(),
      priority: priority || 'Medium',
      subject: subject || 'General',
      completed: false,
      completedAt: null
    };

    setTasks(prev => {
      const next = [...prev, tempTask];
      saveToLocalStorageFallback('tasks', next);
      return next;
    });

    try {
      const res = await fetch('/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ title, dueDate, priority, subject })
      });
      const data = await res.json();
      if (data.success) {
        setTasks(prev => {
          const filtered = prev.filter(t => t.id !== tempTask.id);
          const next = [...filtered, data.data];
          saveToLocalStorageFallback('tasks', next);
          return next;
        });
      }
    } catch (e) {
      console.warn('API error, using local fallback state.');
    }
  };

  const toggleTask = async (id) => {
    let wasCompleted = false;
    setTasks(prev => {
      const next = prev.map(t => {
        if (t.id === id) {
          wasCompleted = !t.completed;
          return {
            ...t,
            completed: wasCompleted,
            completedAt: wasCompleted ? new Date().toISOString() : null
          };
        }
        return t;
      });
      saveToLocalStorageFallback('tasks', next);
      return next;
    });

    if (wasCompleted) {
      awardXp(50); // Completed task reward
    }

    try {
      const taskToToggle = tasks.find(t => t.id === id);
      await fetch(`/api/tasks/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ completed: !taskToToggle?.completed })
      });
    } catch (e) {
      console.warn('API error, using local fallback state.');
    }
  };

  const deleteTask = async (id) => {
    setTasks(prev => {
      const next = prev.filter(t => t.id !== id);
      saveToLocalStorageFallback('tasks', next);
      return next;
    });

    try {
      await fetch(`/api/tasks/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
    } catch (e) {
      console.warn('API error, using local fallback.');
    }
  };


  // ==========================================
  // NOTES OPERATIONS
  // ==========================================

  const addNote = async (title, subject, content) => {
    const tempNote = {
      id: `note-${Date.now()}`,
      title,
      subject: subject || 'General',
      content: content || '',
      updatedAt: new Date().toISOString()
    };

    setNotes(prev => {
      const next = [tempNote, ...prev];
      saveToLocalStorageFallback('notes', next);
      return next;
    });

    try {
      const res = await fetch('/api/notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ title, subject, content })
      });
      const data = await res.json();
      if (data.success) {
        setNotes(prev => {
          const filtered = prev.filter(n => n.id !== tempNote.id);
          const next = [data.data, ...filtered];
          saveToLocalStorageFallback('notes', next);
          return next;
        });
      }
    } catch (e) {
      console.warn('API error, using local fallback.');
    }
  };

  const updateNote = async (id, updates) => {
    setNotes(prev => {
      const next = prev.map(n => n.id === id ? { ...n, ...updates, updatedAt: new Date().toISOString() } : n);
      saveToLocalStorageFallback('notes', next);
      return next;
    });

    try {
      await fetch(`/api/notes/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(updates)
      });
    } catch (e) {
      console.warn('API error, using local fallback.');
    }
  };

  const deleteNote = async (id) => {
    setNotes(prev => {
      const next = prev.filter(n => n.id !== id);
      saveToLocalStorageFallback('notes', next);
      return next;
    });

    try {
      await fetch(`/api/notes/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
    } catch (e) {
      console.warn('API error, using local fallback.');
    }
  };


  // ==========================================
  // SCHEDULE OPERATIONS
  // ==========================================

  const addSchedule = async (schedData) => {
    const tempSched = {
      id: `sched-${Date.now()}`,
      ...schedData,
      color: schedData.color || '#3b82f6'
    };

    setSchedule(prev => {
      const next = [...prev, tempSched];
      saveToLocalStorageFallback('schedule', next);
      return next;
    });

    try {
      const res = await fetch('/api/schedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(schedData)
      });
      const data = await res.json();
      if (data.success) {
        setSchedule(prev => {
          const filtered = prev.filter(s => s.id !== tempSched.id);
          const next = [...filtered, data.data];
          saveToLocalStorageFallback('schedule', next);
          return next;
        });
      }
    } catch (e) {
      console.warn('API error, using local fallback.');
    }
  };

  const deleteSchedule = async (id) => {
    setSchedule(prev => {
      const next = prev.filter(s => s.id !== id);
      saveToLocalStorageFallback('schedule', next);
      return next;
    });

    try {
      await fetch(`/api/schedule/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
    } catch (e) {
      console.warn('API error, using local fallback.');
    }
  };


  // ==========================================
  // EXAM PREP OPERATIONS
  // ==========================================

  const addExam = async (title, date, subject, syllabusNames) => {
    const tempExam = {
      id: `exam-${Date.now()}`,
      title,
      date,
      subject: subject || 'General',
      syllabus: syllabusNames ? syllabusNames.map(name => ({ name, completed: false })) : []
    };

    setExams(prev => {
      const next = [...prev, tempExam];
      saveToLocalStorageFallback('exams', next);
      return next;
    });

    try {
      const res = await fetch('/api/exams', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ title, date, subject, syllabus: syllabusNames })
      });
      const data = await res.json();
      if (data.success) {
        setExams(prev => {
          const filtered = prev.filter(e => e.id !== tempExam.id);
          const next = [...filtered, data.data];
          saveToLocalStorageFallback('exams', next);
          return next;
        });
      }
    } catch (e) {
      console.warn('API error, using local fallback.');
    }
  };

  const updateExamSyllabus = async (examId, syllabusList) => {
    setExams(prev => {
      const next = prev.map(e => e.id === examId ? { ...e, syllabus: syllabusList } : e);
      saveToLocalStorageFallback('exams', next);
      return next;
    });

    try {
      await fetch(`/api/exams/${examId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ syllabus: syllabusList })
      });
    } catch (e) {
      console.warn('API error, using local fallback.');
    }
  };


  // ==========================================
  // FLASHCARD SYSTEM
  // ==========================================

  const addFlashcard = async (front, back, subject) => {
    const tempCard = {
      id: `card-${Date.now()}`,
      front,
      back,
      subject: subject || 'General',
      interval: 1,
      repetition: 0,
      ef: 2.5
    };

    setFlashcards(prev => {
      const next = [...prev, tempCard];
      saveToLocalStorageFallback('flashcards', next);
      return next;
    });

    try {
      const res = await fetch('/api/flashcards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ front, back, subject })
      });
      const data = await res.json();
      if (data.success) {
        setFlashcards(prev => {
          const filtered = prev.filter(c => c.id !== tempCard.id);
          const next = [...filtered, data.data];
          saveToLocalStorageFallback('flashcards', next);
          return next;
        });
      }
    } catch (e) {
      console.warn('API error, using local fallback.');
    }
  };

  const reviewFlashcard = async (id, quality) => {
    // Spaced repetition math fallback locally
    let cardToReview = flashcards.find(c => c.id === id);
    if (!cardToReview) return;

    let interval = 1;
    let repetition = cardToReview.repetition;
    let ef = cardToReview.ef;

    if (quality >= 3) {
      if (repetition === 0) interval = 1;
      else if (repetition === 1) interval = 6;
      else interval = Math.round(cardToReview.interval * ef);
      repetition += 1;
    } else {
      repetition = 0;
      interval = 1;
    }

    ef = ef + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
    if (ef < 1.3) ef = 1.3;
    ef = parseFloat(ef.toFixed(2));

    setFlashcards(prev => {
      const next = prev.map(c => c.id === id ? { ...c, interval, repetition, ef } : c);
      saveToLocalStorageFallback('flashcards', next);
      return next;
    });

    awardXp(15); // Flashcard review XP

    try {
      await fetch(`/api/flashcards/${id}/review`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ quality })
      });
    } catch (e) {
      console.warn('API error, using local fallback.');
    }
  };

  const deleteFlashcard = async (id) => {
    setFlashcards(prev => {
      const next = prev.filter(c => c.id !== id);
      saveToLocalStorageFallback('flashcards', next);
      return next;
    });

    try {
      await fetch(`/api/flashcards/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
    } catch (e) {
      console.warn('API error, using local fallback.');
    }
  };


  // ==========================================
  // ANALYTICS & HABITS
  // ==========================================

  const logStudySession = async (duration, subject) => {
    const todayStr = new Date().toISOString().slice(0, 10);
    const newSession = { date: todayStr, duration, subject };

    setAnalytics(prev => {
      const nextSessions = [...prev.studySessions, newSession];
      const next = { ...prev, studySessions: nextSessions };
      saveToLocalStorageFallback('analytics', next);
      return next;
    });

    awardXp(duration); // 1 XP per minute studied

    try {
      await fetch('/api/analytics/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ duration, subject })
      });
    } catch (e) {
      console.warn('API error, logged locally.');
    }
  };

  const toggleHabit = async (id) => {
    const todayStr = new Date().toISOString().slice(0, 10);
    let gaveXp = false;

    setAnalytics(prev => {
      const updatedHabits = prev.habits.map(h => {
        if (h.id === id) {
          const wasCompleted = !!h.history[todayStr];
          gaveXp = !wasCompleted;
          return {
            ...h,
            history: {
              ...h.history,
              [todayStr]: !wasCompleted
            }
          };
        }
        return h;
      });
      const next = { ...prev, habits: updatedHabits };
      saveToLocalStorageFallback('analytics', next);
      return next;
    });

    if (gaveXp) {
      awardXp(10); // Habit checked XP reward
    }

    try {
      await fetch(`/api/analytics/habits/${id}/toggle`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
    } catch (e) {
      console.warn('API error, toggled locally.');
    }
  };

  return (
    <AppContext.Provider value={{
      theme,
      toggleTheme,
      user,
      token,
      login,
      signup,
      logout,
      tasks,
      notes,
      schedule,
      exams,
      flashcards,
      analytics,
      loading,
      addTask,
      toggleTask,
      deleteTask,
      addNote,
      updateNote,
      deleteNote,
      addSchedule,
      deleteSchedule,
      addExam,
      updateExamSyllabus,
      addFlashcard,
      reviewFlashcard,
      deleteFlashcard,
      logStudySession,
      toggleHabit,
      awardXp
    }}>
      {children}
    </AppContext.Provider>
  );
};
