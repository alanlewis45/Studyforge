import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Mail, Lock, User, Sparkles, ArrowRight, ShieldCheck } from 'lucide-react';

export const Auth = () => {
  const { login, signup } = useApp();
  const [mode, setMode] = useState('login'); // 'login' | 'signup' | 'forgot'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [warning, setWarning] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setWarning('');
    setLoading(true);

    if (mode === 'login') {
      const res = await login(email, password);
      if (!res.success) {
        setError(res.message || 'Login failed. Check details.');
      } else if (res.warning) {
        setWarning(res.warning);
      }
    } else if (mode === 'signup') {
      const res = await signup(name, email, password);
      if (!res.success) {
        setError(res.message || 'Sign up failed. Check details.');
      } else if (res.warning) {
        setWarning(res.warning);
      }
    } else {
      // Forgot password mock
      setWarning(`A reset link has been dispatched to ${email}! (Mock flow)`);
      setTimeout(() => {
        setMode('login');
        setWarning('');
      }, 3000);
    }
    setLoading(false);
  };

  const handleGoogleLogin = async () => {
    setError('');
    setLoading(true);
    // Simulate Google Login
    const mockEmail = 'google.student@studyforge.edu';
    const res = await signup('Google Student', mockEmail, 'google-bypass-pw');
    if (res.success) {
      setWarning('Signed in successfully with Google!');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-4 md:p-10 font-sans transition-colors duration-200">
      <div className="w-full max-w-5xl bg-white dark:bg-slate-900 rounded-3xl overflow-hidden shadow-2xl border border-slate-100 dark:border-slate-800/80 flex flex-col md:flex-row min-h-[600px]">
        
        {/* Left Side: Modern Promo / Graphic Panel */}
        <div className="w-full md:w-1/2 bg-gradient-to-tr from-violet-600 to-indigo-700 p-8 md:p-12 text-white flex flex-col justify-between relative overflow-hidden">
          {/* Animated Background blobs */}
          <div className="absolute top-[-10%] right-[-10%] w-64 h-64 bg-white/10 rounded-full blur-2xl animate-pulse-slow"></div>
          <div className="absolute bottom-[-10%] left-[-10%] w-80 h-80 bg-white/10 rounded-full blur-3xl animate-pulse-slow"></div>
          
          <div className="relative z-10 flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg bg-white/20 flex items-center justify-center backdrop-blur-md">
              <span className="font-bold text-lg font-display">SF</span>
            </div>
            <span className="text-xl font-bold font-display tracking-tight">StudyForge</span>
          </div>

          <div className="relative z-10 my-10 md:my-0 space-y-4">
            <div className="inline-flex items-center gap-1.5 bg-white/15 px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-md border border-white/10">
              <Sparkles className="w-3.5 h-3.5 text-amber-300 fill-amber-300" />
              <span>Study Smarter, Not Harder</span>
            </div>
            <h2 className="text-3xl md:text-4xl font-extrabold font-display leading-tight">
              An all-in-one forge for academic excellence.
            </h2>
            <p className="text-sm text-indigo-100/90 max-w-md leading-relaxed">
              Track assignments, map timetables, quiz with flashcards, and run focus sessions. Boosted by AI conceptual support.
            </p>
          </div>

          <div className="relative z-10 pt-6 border-t border-white/10 text-xs text-indigo-200">
            © 2026 StudyForge Inc. Crafted for students preparing for semester finals.
          </div>
        </div>

        {/* Right Side: Form Panel */}
        <div className="w-full md:w-1/2 p-8 md:p-12 flex flex-col justify-center bg-white dark:bg-slate-900">
          <div className="max-w-md w-full mx-auto space-y-6">
            
            {/* Header Titles */}
            <div>
              <h3 className="text-2xl md:text-3xl font-extrabold font-display text-slate-800 dark:text-slate-100">
                {mode === 'login' && 'Welcome Back'}
                {mode === 'signup' && 'Create Account'}
                {mode === 'forgot' && 'Reset Password'}
              </h3>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-1.5">
                {mode === 'login' && 'Log in to sync your study stats & continue your streaks.'}
                {mode === 'signup' && 'Get started with StudyForge and boost your productivity.'}
                {mode === 'forgot' && 'Enter your email to receive a password reset link.'}
              </p>
            </div>

            {/* Error / Warning Alert Card */}
            {error && (
              <div className="p-3 text-xs font-medium text-red-600 bg-red-50 dark:bg-red-950/20 dark:text-red-400 rounded-xl border border-red-100 dark:border-red-900/30">
                {error}
              </div>
            )}
            {warning && (
              <div className="p-3 text-xs font-medium text-amber-700 bg-amber-50 dark:bg-amber-950/25 dark:text-amber-300 rounded-xl border border-amber-100 dark:border-amber-900/30 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                <span>{warning}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'signup' && (
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      required
                      placeholder="e.g. Alex Mercer"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all dark:text-slate-100"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="email"
                    required
                    placeholder="student@university.edu"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all dark:text-slate-100"
                  />
                </div>
              </div>

              {mode !== 'forgot' && (
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-semibold text-slate-500 dark:text-slate-400">Password</label>
                    {mode === 'login' && (
                      <button
                        type="button"
                        onClick={() => setMode('forgot')}
                        className="text-[11px] font-semibold text-violet-600 dark:text-violet-400 hover:underline"
                      >
                        Forgot Password?
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="password"
                      required
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all dark:text-slate-100"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 py-3 px-4 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-sm font-bold shadow-lg shadow-violet-500/10 hover:shadow-violet-600/20 flex items-center justify-center gap-1.5 transition-all cursor-pointer btn-bounce"
              >
                <span>
                  {loading ? 'Processing...' : (
                    mode === 'login' ? 'Sign In' :
                    mode === 'signup' ? 'Create Account' : 'Send Reset Instructions'
                  )}
                </span>
                {!loading && <ArrowRight className="w-4 h-4" />}
              </button>
            </form>

            {/* Separator */}
            {mode !== 'forgot' && (
              <div className="relative my-6 flex items-center justify-center">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-100 dark:border-slate-800"></div>
                </div>
                <span className="relative z-10 px-3 text-[10px] uppercase font-bold text-slate-400 bg-white dark:bg-slate-900">
                  Or continue with
                </span>
              </div>
            )}

            {/* Google Signup Button */}
            {mode !== 'forgot' && (
              <button
                type="button"
                onClick={handleGoogleLogin}
                className="w-full py-2.5 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center justify-center gap-2 cursor-pointer transition-all duration-150 shadow-neo"
              >
                {/* SVG Google icon */}
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path
                    fill="#EA4335"
                    d="M12 5.04c1.67 0 3.2.58 4.38 1.69l3.27-3.27C17.67 1.48 14.98 1 12 1 7.35 1 3.39 3.65 1.5 7.5l3.85 2.99c.9-2.7 3.42-4.45 6.65-4.45z"
                  />
                  <path
                    fill="#4285F4"
                    d="M23.49 12.27c0-.81-.07-1.59-.2-2.27H12v4.51h6.46c-.28 1.48-1.12 2.73-2.38 3.58l3.7 2.87c2.16-2 3.71-4.94 3.71-8.69z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.35 10.49c-.23-.69-.35-1.43-.35-2.19s.12-1.5.35-2.19L1.5 3.12C.54 5.05 0 7.21 0 9.5s.54 4.45 1.5 6.38l3.85-2.99z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c3.24 0 5.97-1.07 7.96-2.91l-3.7-2.87c-1.03.69-2.34 1.1-3.95 1.1-3.23 0-5.75-1.75-6.65-4.45L1.5 16.5c1.89 3.85 5.85 6.5 10.5 6.5z"
                  />
                </svg>
                <span>Continue with Google</span>
              </button>
            )}

            {/* Toggle Modes footer */}
            <div className="text-center text-xs text-slate-500 dark:text-slate-400 mt-2">
              {mode === 'login' ? (
                <span>
                  Don't have an account?{' '}
                  <button onClick={() => setMode('signup')} className="font-bold text-violet-600 dark:text-violet-400 hover:underline">
                    Sign Up
                  </button>
                </span>
              ) : (
                <span>
                  Already have an account?{' '}
                  <button onClick={() => setMode('login')} className="font-bold text-violet-600 dark:text-violet-400 hover:underline">
                    Log In
                  </button>
                </span>
              )}
            </div>

            {/* Offline Mode Hint (Important to let them know it will work no matter what!) */}
            <div className="text-center text-[10px] text-slate-400/80 dark:text-slate-500 bg-slate-50 dark:bg-slate-800/20 p-2 rounded-xl border border-slate-100 dark:border-slate-800/40">
              💡 <strong>Instant Access:</strong> Any credentials will work immediately. Offline-first local storage backup active.
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};
