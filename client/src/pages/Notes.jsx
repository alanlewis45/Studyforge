import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { 
  BookOpen, Plus, Trash2, Folder, Save, 
  Bold, Italic, Underline, Heading2, Heading3, 
  List, ListOrdered, Quote, Search, Sparkles
} from 'lucide-react';

export const Notes = () => {
  const { notes, addNote, updateNote, deleteNote } = useApp();
  const [activeSubject, setActiveSubject] = useState('All');
  const [selectedNoteId, setSelectedNoteId] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [autoSaveStatus, setAutoSaveStatus] = useState('Synced'); // 'Synced' | 'Saving...' | 'Error'

  const editorRef = useRef(null);
  const titleInputRef = useRef(null);

  // Available subjects list
  const subjects = ['All', 'Computer Science', 'Mathematics', 'Physics', 'Chemistry', 'General'];

  // Get active selected note object
  const activeNote = notes.find(n => n.id === selectedNoteId) || notes[0];

  // Set selected note to first one on load if none selected
  useEffect(() => {
    if (notes.length > 0 && !selectedNoteId) {
      setSelectedNoteId(notes[0].id);
    }
  }, [notes, selectedNoteId]);

  // Update editor DOM when selected note changes
  useEffect(() => {
    if (activeNote && editorRef.current) {
      // Prevents cursor jumping by only rewriting if content actually changed
      if (editorRef.current.innerHTML !== activeNote.content) {
        editorRef.current.innerHTML = activeNote.content || '<p><br></p>';
      }
    }
  }, [selectedNoteId]);

  // Text Styling Commands (Native WYSIWYG helper)
  const formatText = (command, value = null) => {
    document.execCommand(command, false, value);
    // Trigger auto-save immediately on formatting action
    handleEditorInput();
  };

  // Handle Note content editing (with a simple debounce/timeout logic for auto-saving)
  const saveTimeoutRef = useRef(null);
  
  const handleEditorInput = () => {
    setAutoSaveStatus('Saving...');
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);

    saveTimeoutRef.current = setTimeout(() => {
      if (activeNote && editorRef.current) {
        updateNote(activeNote.id, { 
          content: editorRef.current.innerHTML 
        });
        setAutoSaveStatus('Synced');
      }
    }, 1000); // Auto-save after 1 second of inactivity
  };

  const handleTitleChange = (e) => {
    const newTitle = e.target.value;
    setAutoSaveStatus('Saving...');
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    
    // Save title immediately
    updateNote(activeNote.id, { title: newTitle });
    setAutoSaveStatus('Synced');
  };

  const handleCreateNote = () => {
    const subjectName = activeSubject === 'All' ? 'General' : activeSubject;
    addNote('Untitled Note', subjectName, '<h2>Untitled Note</h2><p>Start writing your study guide here...</p>');
  };

  const handleDeleteNote = (id) => {
    if (window.confirm('Are you sure you want to delete this study note?')) {
      deleteNote(id);
      if (selectedNoteId === id) {
        setSelectedNoteId(null);
      }
    }
  };

  // Filter notes by subject and search query
  const filteredNotes = notes.filter(n => {
    const matchesSubject = activeSubject === 'All' || n.subject === activeSubject;
    const matchesSearch = n.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          n.content.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSubject && matchesSearch;
  });

  return (
    <div className="space-y-8 font-sans h-[calc(100vh-140px)] flex flex-col">
      
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold font-display text-slate-800 dark:text-slate-100 flex items-center gap-2.5">
            Study Notes
          </h2>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Build and compile rich-text summaries of subjects. Auto-saved locally.
          </p>
        </div>

        <button
          onClick={handleCreateNote}
          className="px-5 py-3 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-xs font-bold shadow-lg shadow-violet-500/10 hover:shadow-violet-600/20 flex items-center justify-center gap-1.5 transition-all btn-bounce cursor-pointer self-start sm:self-center"
        >
          <Plus className="w-4 h-4" />
          <span>New Note</span>
        </button>
      </div>

      {/* Workspace Panel */}
      <div className="flex-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-neo flex flex-col md:flex-row min-h-0">
        
        {/* Left Side: Notes list & folders */}
        <div className="w-full md:w-80 border-r border-slate-100 dark:border-slate-800 flex flex-col h-full flex-shrink-0">
          
          {/* Subjects folders */}
          <div className="p-4 border-b border-slate-100 dark:border-slate-800 space-y-2.5">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Subjects</label>
            <div className="flex flex-wrap gap-1.5">
              {subjects.map((sub) => (
                <button
                  key={sub}
                  onClick={() => {
                    setActiveSubject(sub);
                    setSelectedNoteId(null);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1 border ${
                    activeSubject === sub 
                      ? 'bg-violet-500 text-white border-violet-500 shadow-sm' 
                      : 'bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 border-slate-200/50 dark:border-slate-800 hover:bg-slate-100'
                  }`}
                >
                  <Folder className="w-3.5 h-3.5" />
                  <span>{sub}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Search bar */}
          <div className="p-3 border-b border-slate-100 dark:border-slate-800">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search notes content..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-850 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-violet-500"
              />
            </div>
          </div>

          {/* Notes list */}
          <div className="flex-1 overflow-y-auto p-3 space-y-1">
            {filteredNotes.length === 0 ? (
              <div className="text-center py-10 text-slate-400 text-xs">
                No notes found.
              </div>
            ) : (
              filteredNotes.map((note) => {
                const isActive = activeNote?.id === note.id;
                
                return (
                  <div
                    key={note.id}
                    onClick={() => setSelectedNoteId(note.id)}
                    className={`p-3.5 rounded-xl cursor-pointer transition-all flex items-start justify-between border ${
                      isActive 
                        ? 'bg-slate-50 dark:bg-slate-800/60 border-violet-500/30' 
                        : 'border-transparent hover:bg-slate-50/50 dark:hover:bg-slate-800/20'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200 truncate">{note.title || 'Untitled Note'}</h4>
                      <p className="text-[10px] text-slate-400 mt-1 font-semibold uppercase">{note.subject}</p>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteNote(note.id);
                      }}
                      className="p-1 text-slate-350 hover:text-red-500 rounded-lg hover:bg-red-50 dark:hover:bg-red-500/10"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Side: Main Editor Area */}
        {activeNote ? (
          <div className="flex-1 flex flex-col h-full bg-white dark:bg-slate-900">
            {/* Editor Toolbar Header */}
            <div className="px-6 py-3 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4">
              {/* Text styling toolbar */}
              <div className="flex items-center gap-1 bg-slate-50 dark:bg-slate-800/80 p-1 rounded-xl border border-slate-100 dark:border-slate-800">
                <button onClick={() => formatText('bold')} title="Bold" className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-750 text-slate-600 dark:text-slate-300 rounded-lg"><Bold className="w-3.5 h-3.5" /></button>
                <button onClick={() => formatText('italic')} title="Italic" className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-750 text-slate-600 dark:text-slate-300 rounded-lg"><Italic className="w-3.5 h-3.5" /></button>
                <button onClick={() => formatText('underline')} title="Underline" className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-750 text-slate-600 dark:text-slate-300 rounded-lg"><Underline className="w-3.5 h-3.5" /></button>
                <div className="w-px h-4 bg-slate-250 dark:bg-slate-700 mx-1"></div>
                <button onClick={() => formatText('formatBlock', 'h2')} title="Heading 2" className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-750 text-slate-600 dark:text-slate-300 rounded-lg"><Heading2 className="w-3.5 h-3.5" /></button>
                <button onClick={() => formatText('formatBlock', 'h3')} title="Heading 3" className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-750 text-slate-600 dark:text-slate-300 rounded-lg"><Heading3 className="w-3.5 h-3.5" /></button>
                <div className="w-px h-4 bg-slate-250 dark:bg-slate-700 mx-1"></div>
                <button onClick={() => formatText('insertUnorderedList')} title="Bullet List" className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-750 text-slate-600 dark:text-slate-300 rounded-lg"><List className="w-3.5 h-3.5" /></button>
                <button onClick={() => formatText('insertOrderedList')} title="Numbered List" className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-750 text-slate-600 dark:text-slate-300 rounded-lg"><ListOrdered className="w-3.5 h-3.5" /></button>
                <button onClick={() => formatText('formatBlock', 'blockquote')} title="Blockquote" className="p-1.5 hover:bg-slate-200 dark:hover:bg-slate-750 text-slate-600 dark:text-slate-300 rounded-lg"><Quote className="w-3.5 h-3.5" /></button>
              </div>

              {/* Status and Actions */}
              <div className="flex items-center gap-3">
                {/* Auto-save status */}
                <div className="flex items-center gap-1.5 text-xs text-slate-400 dark:text-slate-500 font-semibold">
                  <Save className="w-3.5 h-3.5" />
                  <span>{autoSaveStatus}</span>
                </div>
              </div>
            </div>

            {/* Note Metadata form */}
            <div className="px-8 pt-6 pb-2 space-y-4">
              <input
                ref={titleInputRef}
                type="text"
                value={activeNote.title}
                onChange={handleTitleChange}
                placeholder="Enter note title..."
                className="w-full text-2xl font-black font-display text-slate-800 dark:text-slate-100 border-none outline-none placeholder-slate-300 dark:placeholder-slate-700 focus:ring-0"
              />
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-slate-400 uppercase font-black">Subject Folder:</span>
                <select
                  value={activeNote.subject}
                  onChange={(e) => updateNote(activeNote.id, { subject: e.target.value })}
                  className="bg-slate-100 dark:bg-slate-800 border-none rounded-lg px-2.5 py-1 text-xs font-bold text-slate-600 dark:text-slate-300 focus:outline-none cursor-pointer"
                >
                  <option value="Computer Science">Computer Science</option>
                  <option value="Mathematics">Mathematics</option>
                  <option value="Physics">Physics</option>
                  <option value="Chemistry">Chemistry</option>
                  <option value="General">General</option>
                </select>
              </div>
            </div>

            {/* Content Editable Area */}
            <div className="flex-1 overflow-y-auto px-8 pb-10">
              <div
                ref={editorRef}
                contentEditable
                onInput={handleEditorInput}
                className="w-full min-h-full outline-none text-slate-700 dark:text-slate-300 editor-content text-sm prose dark:prose-invert max-w-none pt-2"
                placeholder="Write note content here..."
              ></div>
            </div>

          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-8 bg-slate-50/20 dark:bg-slate-900/30">
            <BookOpen className="w-12 h-12 text-slate-300 dark:text-slate-600 mb-3" />
            <p className="text-slate-450 dark:text-slate-500 text-sm">Select a note or forge a new one to begin editing.</p>
          </div>
        )}

      </div>
    </div>
  );
};
