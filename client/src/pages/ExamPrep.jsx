import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  GraduationCap, Calendar, BookOpen, Trash2, Plus, 
  CheckCircle2, Circle, AlertCircle, ArrowRight, BookMarked
} from 'lucide-react';

export const ExamPrep = () => {
  const { exams, addExam, updateExamSyllabus } = useApp();
  const [showAddModal, setShowAddModal] = useState(false);
  
  // New Exam Form State
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [subject, setSubject] = useState('Computer Science');
  const [syllabusInput, setSyllabusInput] = useState(''); // comma separated topics

  // Active exam syllabus tracker selected state
  const [activeExamId, setActiveExamId] = useState(null);
  const selectedExam = exams.find(e => e.id === activeExamId) || exams[0];

  // Set default active exam
  React.useEffect(() => {
    if (exams.length > 0 && !activeExamId) {
      setActiveExamId(exams[0].id);
    }
  }, [exams, activeExamId]);

  const handleAddExam = (e) => {
    e.preventDefault();
    if (!title || !date) return;

    // Split syllabus topics by commas
    const topics = syllabusInput
      ? syllabusInput.split(',').map(t => t.trim()).filter(Boolean)
      : [];

    addExam(title, date, subject, topics);

    // Reset Form
    setTitle('');
    setDate('');
    setSyllabusInput('');
    setShowAddModal(false);
  };

  const toggleSyllabusTopic = (examId, topicName) => {
    const examObj = exams.find(e => e.id === examId);
    if (!examObj) return;

    const updatedSyllabus = examObj.syllabus.map(topic => {
      if (topic.name === topicName) {
        return { ...topic, completed: !topic.completed };
      }
      return topic;
    });

    updateExamSyllabus(examId, updatedSyllabus);
  };

  const calculateCompletionPercent = (exam) => {
    if (!exam.syllabus || exam.syllabus.length === 0) return 0;
    const completedCount = exam.syllabus.filter(t => t.completed).length;
    return Math.round((completedCount / exam.syllabus.length) * 100);
  };

  return (
    <div className="space-y-8 font-sans">
      
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold font-display text-slate-800 dark:text-slate-100 flex items-center gap-2.5">
            Exam Prep Systems
          </h2>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Map test dates, count down days, and check off syllabus coverage unit-by-unit.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-xs font-bold shadow-lg shadow-violet-500/10 hover:shadow-violet-600/20 flex items-center justify-center gap-1.5 transition-all btn-bounce cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Exam Date</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* Left column: Exams & Countdown Grid */}
        <div className="lg:col-span-1 space-y-4">
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Upcoming Exams</label>
          
          {exams.length === 0 ? (
            <div className="p-8 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-neo">
              <p className="text-xs text-slate-400">No exams logged. Click above to add exam schedules.</p>
            </div>
          ) : (
            exams.map((exam) => {
              const daysRemaining = Math.ceil((new Date(exam.date) - new Date()) / (1000 * 60 * 60 * 24));
              const isOverdue = daysRemaining < 0;
              const isSelected = selectedExam?.id === exam.id;
              const progress = calculateCompletionPercent(exam);

              return (
                <div
                  key={exam.id}
                  onClick={() => setActiveExamId(exam.id)}
                  className={`p-5 rounded-3xl border cursor-pointer transition-all bg-white dark:bg-slate-900 shadow-neo flex flex-col gap-4 ${
                    isSelected 
                      ? 'border-violet-500' 
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-350'
                  }`}
                >
                  <div className="flex justify-between items-start gap-2">
                    <div className="min-w-0">
                      <span className="inline-block bg-slate-100 dark:bg-slate-800 text-[9px] text-slate-500 dark:text-slate-400 font-bold px-2 py-0.5 rounded uppercase">
                        {exam.subject}
                      </span>
                      <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 mt-1 truncate">{exam.title}</h4>
                    </div>

                    {/* Circular Countdown badge */}
                    <div className="flex-shrink-0">
                      {isOverdue ? (
                        <span className="text-[10px] font-bold text-slate-400">Finished</span>
                      ) : (
                        <div className="bg-violet-50 dark:bg-violet-500/10 px-2.5 py-1 rounded-xl text-center border border-violet-100 dark:border-violet-900/30">
                          <span className="block text-xs font-black text-violet-600 dark:text-violet-400">{daysRemaining}d</span>
                          <span className="block text-[8px] uppercase text-slate-400 font-bold">left</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Progress bar */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px] font-bold text-slate-400">
                      <span>Syllabus Covered</span>
                      <span>{progress}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-violet-600 rounded-full transition-all duration-300"
                        style={{ width: `${progress}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Right column: Syllabus Tracker */}
        <div className="lg:col-span-2">
          {selectedExam ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-3xl shadow-neo space-y-6">
              
              {/* Syllabus Header */}
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-slate-100 dark:border-slate-800 pb-5">
                <div>
                  <span className="text-xs font-bold text-violet-500 uppercase">{selectedExam.subject}</span>
                  <h3 className="text-xl font-bold font-display text-slate-800 dark:text-slate-100">{selectedExam.title}</h3>
                  <p className="text-xs text-slate-400 flex items-center gap-1 mt-1">
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Exam Scheduled: {new Date(selectedExam.date).toLocaleDateString([], { dateStyle: 'long' })}</span>
                  </p>
                </div>
                
                <div className="text-center sm:text-right bg-slate-50 dark:bg-slate-800/40 p-3 rounded-2xl border border-slate-100 dark:border-slate-800">
                  <span className="block text-[10px] font-bold text-slate-400 uppercase">Preparation Score</span>
                  <span className="text-2xl font-black font-display text-violet-600 dark:text-violet-400">
                    {calculateCompletionPercent(selectedExam)}%
                  </span>
                </div>
              </div>

              {/* Syllabus unit list */}
              <div className="space-y-4">
                <h4 className="text-xs font-black text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <BookMarked className="w-4 h-4 text-violet-500" />
                  Unit Syllabus Checklist
                </h4>

                {selectedExam.syllabus.length === 0 ? (
                  <div className="p-8 text-center bg-slate-50/50 dark:bg-slate-800/10 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
                    <p className="text-xs text-slate-400">No syllabus units logged. Edit or add exam details to load syllabus topics.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {selectedExam.syllabus.map((topic) => (
                      <div
                        key={topic.name}
                        onClick={() => toggleSyllabusTopic(selectedExam.id, topic.name)}
                        className={`p-4 rounded-2xl border cursor-pointer flex items-center gap-3 transition-all ${
                          topic.completed
                            ? 'bg-emerald-50/30 border-emerald-200/50 dark:bg-emerald-950/10 dark:border-emerald-900/30'
                            : 'bg-slate-50/30 border-slate-150 dark:bg-slate-850 dark:border-slate-800/80 hover:border-slate-300'
                        }`}
                      >
                        {topic.completed ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0" />
                        ) : (
                          <Circle className="w-5 h-5 text-slate-350 dark:text-slate-600 flex-shrink-0" />
                        )}
                        <span className={`text-xs font-semibold text-slate-700 dark:text-slate-200 truncate ${
                          topic.completed ? 'line-through text-slate-450 dark:text-slate-550' : ''
                        }`}>
                          {topic.name}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Study Tip Box */}
              <div className="p-4 bg-violet-50/40 dark:bg-violet-950/10 border border-violet-100/60 dark:border-violet-900/20 rounded-2xl flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-violet-500 flex-shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <span className="text-[10px] font-black uppercase text-violet-600 dark:text-violet-400">Study Engine Hint</span>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    Prioritize units that you haven't mastered yet. Connect doubts about normalization or vector subspace axioms directly to the <strong>AI Tutor</strong> for instant conceptual guides.
                  </p>
                </div>
              </div>

            </div>
          ) : (
            <div className="py-16 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-neo">
              <GraduationCap className="w-12 h-12 text-slate-300 dark:text-slate-650 mx-auto mb-3 animate-bounce" />
              <h4 className="text-sm font-bold text-slate-700 dark:text-slate-300">Prepare for Finals</h4>
              <p className="text-xs text-slate-400 mt-1 max-w-xs mx-auto">
                No exams listed. Add exam schedules above to configure syllabus progress bars.
              </p>
            </div>
          )}
        </div>

      </div>

      {/* Add Exam Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-950/45 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 max-w-md w-full p-6 shadow-2xl relative">
            <h3 className="text-lg font-bold font-display text-slate-800 dark:text-slate-100 mb-4">Add Upcoming Exam</h3>
            
            <form onSubmit={handleAddExam} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-450 uppercase">Exam Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. DBMS Final, Math Midterm II"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-250 dark:border-slate-750 rounded-xl text-xs font-semibold focus:outline-none dark:text-slate-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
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

                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-450 uppercase">Exam Date</label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-3 py-1.5 bg-slate-50 dark:bg-slate-800 border border-slate-250 dark:border-slate-750 rounded-xl text-xs font-semibold focus:outline-none dark:text-slate-100 cursor-pointer"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-450 uppercase block">Syllabus Units / Topics</label>
                <textarea
                  rows="3"
                  placeholder="Topic A, Topic B, Topic C (comma separated)"
                  value={syllabusInput}
                  onChange={(e) => setSyllabusInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-250 dark:border-slate-750 rounded-xl text-xs font-medium focus:outline-none dark:text-slate-100"
                ></textarea>
                <span className="text-[9px] text-slate-400">Separate each syllabus chapter with a comma.</span>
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
                  Save Exam
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
