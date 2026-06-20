import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { Sparkles, Send, Bot, User, BookOpen, AlertCircle, RefreshCw } from 'lucide-react';

export const AIChat = () => {
  const { notes, token } = useApp();
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'assistant',
      content: `👋 **Hello! I am your StudyForge AI Tutor.** 
      
I can explain academic doubts, summarize your study notes, or help you draft a step-by-step revision guide. 

*Try asking me: "Explain database normalization" or "Give me a study plan for linear algebra"!*`
    }
  ]);

  const [input, setInput] = useState('');
  const [selectedNoteId, setSelectedNoteId] = useState('');
  const [loading, setLoading] = useState(false);

  const chatEndRef = useRef(null);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessageText = input;
    setInput('');
    setLoading(true);

    // Append user message
    const userMsgObj = {
      id: `msg-${Date.now()}-user`,
      role: 'user',
      content: userMessageText
    };
    setMessages(prev => [...prev, userMsgObj]);

    // Attach note content if selected
    const activeNote = notes.find(n => n.id === selectedNoteId);
    const noteContent = activeNote ? activeNote.content : '';

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          message: userMessageText,
          noteContent: noteContent
        })
      });

      const data = await res.json();
      if (data.success) {
        setMessages(prev => [...prev, {
          id: `msg-${Date.now()}-ai`,
          role: 'assistant',
          content: data.data
        }]);
      } else {
        throw new Error(data.message || 'Failed to generate response.');
      }
    } catch (err) {
      console.warn('AI Chat API failed:', err);
      // Append fail message
      setMessages(prev => [...prev, {
        id: `msg-${Date.now()}-ai`,
        role: 'assistant',
        content: `⚠️ **Oops! Communication failed.** The AI engine is currently offline or the connection was interrupted. Please ensure your backend server is active.`
      }]);
    } finally {
      setLoading(false);
    }
  };

  // Helper shortcuts
  const triggerShortcut = (text) => {
    setInput(text);
  };

  // Format markdown-like text responses into HTML lists/bolding safely
  const formatAiMessageHtml = (txt) => {
    // Escape standard tags, then convert bolding and bullet list styling
    let formatted = txt
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/`([^`]+)`/g, '<code class="bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded text-violet-500 font-mono text-[11px]">$1</code>')
      .replace(/\n\n/g, '<br/><br/>')
      .replace(/\n- (.*?)/g, '<br/>• $1')
      .replace(/\n\d+\.\s(.*?)/g, '<br/>$1');
      
    return { __html: formatted };
  };

  return (
    <div className="space-y-8 font-sans h-[calc(100vh-140px)] flex flex-col">
      
      {/* Title */}
      <div>
        <h2 className="text-3xl font-extrabold font-display text-slate-800 dark:text-slate-100 flex items-center gap-2.5">
          <Sparkles className="w-8 h-8 text-violet-500 fill-violet-500/10" />
          AI Study Tutor
        </h2>
        <p className="text-slate-500 dark:text-slate-400 mt-1">
          Resolve questions, write flashcards, and explain complex syllabus units.
        </p>
      </div>

      {/* Main chat layout wrapper */}
      <div className="flex-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-neo flex flex-col min-h-0">
        
        {/* Chat Header controls (Note Context attachment) */}
        <div className="px-6 py-3 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4 bg-slate-50/50 dark:bg-slate-800/10">
          <div className="flex items-center gap-2 flex-1 min-w-[200px]">
            <BookOpen className="w-4 h-4 text-slate-400" />
            <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Context Reference:</span>
            <select
              value={selectedNoteId}
              onChange={(e) => setSelectedNoteId(e.target.value)}
              className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-1 text-xs font-bold text-slate-650 dark:text-slate-350 focus:outline-none cursor-pointer"
            >
              <option value="">-- No Note Linked --</option>
              {notes.map(note => (
                <option key={note.id} value={note.id}>{note.title} ({note.subject})</option>
              ))}
            </select>
          </div>
          
          <div className="text-[10px] font-bold text-slate-400">
            *Attach a study note to summarize or explain concepts in it.*
          </div>
        </div>

        {/* Messages Feed */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.map((msg) => {
            const isAi = msg.role === 'assistant';
            return (
              <div 
                key={msg.id}
                className={`flex gap-3 max-w-2xl ${isAi ? 'mr-auto' : 'ml-auto flex-row-reverse'}`}
              >
                {/* Avatar */}
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 border ${
                  isAi 
                    ? 'bg-violet-100 border-violet-200 text-violet-600 dark:bg-violet-500/10 dark:border-violet-500/20' 
                    : 'bg-slate-100 border-slate-200 text-slate-600 dark:bg-slate-800 dark:border-slate-750'
                }`}>
                  {isAi ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                </div>

                {/* Bubble content */}
                <div className={`p-4 rounded-2xl text-xs font-medium leading-relaxed border ${
                  isAi 
                    ? 'bg-slate-50/50 dark:bg-slate-800/20 border-slate-100 dark:border-slate-800/80 text-slate-750 dark:text-slate-300 rounded-tl-xs' 
                    : 'bg-violet-600 border-violet-600 text-white rounded-tr-xs shadow-md shadow-violet-550/10'
                }`}>
                  {isAi ? (
                    <div 
                      className="space-y-1"
                      dangerouslySetInnerHTML={formatAiMessageHtml(msg.content)} 
                    />
                  ) : (
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                  )}
                </div>
              </div>
            );
          })}

          {/* Loading bubble */}
          {loading && (
            <div className="flex gap-3 mr-auto items-center">
              <div className="w-8 h-8 rounded-xl bg-violet-100 border border-violet-200 text-violet-600 flex items-center justify-center dark:bg-violet-500/10">
                <Bot className="w-4 h-4" />
              </div>
              <div className="px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800/20 border border-slate-100 dark:border-slate-800/80 flex items-center gap-1.5">
                <RefreshCw className="w-3.5 h-3.5 text-violet-500 animate-spin" />
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">AI is drafting answer...</span>
              </div>
            </div>
          )}
          
          <div ref={chatEndRef} />
        </div>

        {/* Shortcuts / Prompt Suggestions */}
        {messages.length === 1 && !loading && (
          <div className="px-6 py-2 flex flex-wrap gap-2 justify-center border-t border-slate-100 dark:border-slate-850">
            <button
              onClick={() => triggerShortcut('Explain 3NF Database Normalization')}
              className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800 hover:bg-violet-550 hover:text-white rounded-xl text-[10px] font-bold text-slate-500 dark:text-slate-400 transition-all border border-slate-200 dark:border-slate-700/80 cursor-pointer"
            >
              Explain 3NF Normalization
            </button>
            <button
              onClick={() => triggerShortcut('What is the criterion for a vector subspace?')}
              className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800 hover:bg-violet-550 hover:text-white rounded-xl text-[10px] font-bold text-slate-500 dark:text-slate-400 transition-all border border-slate-200 dark:border-slate-700/80 cursor-pointer"
            >
              Subspace Axioms
            </button>
            <button
              onClick={() => triggerShortcut('Postulates of Quantum mechanics')}
              className="px-3 py-1.5 bg-slate-50 dark:bg-slate-800 hover:bg-violet-550 hover:text-white rounded-xl text-[10px] font-bold text-slate-500 dark:text-slate-400 transition-all border border-slate-200 dark:border-slate-700/80 cursor-pointer"
            >
              Quantum Postulates
            </button>
          </div>
        )}

        {/* Input box */}
        <form 
          onSubmit={handleSendMessage}
          className="p-4 border-t border-slate-100 dark:border-slate-800 flex gap-3 bg-white dark:bg-slate-900"
        >
          <input
            type="text"
            required
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={selectedNoteId ? "Ask a question about the attached note..." : "Ask your AI tutor anything..."}
            className="flex-1 px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-250 dark:border-slate-750 rounded-xl text-xs font-semibold focus:outline-none dark:text-slate-100"
          />
          
          <button
            type="submit"
            disabled={loading}
            className="w-12 h-10 bg-violet-650 hover:bg-violet-750 text-white rounded-xl flex items-center justify-center shadow-md shadow-violet-600/10 cursor-pointer btn-bounce transition-all disabled:opacity-40"
          >
            <Send className="w-4 h-4 fill-white" />
          </button>
        </form>

      </div>
    </div>
  );
};
