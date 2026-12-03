'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { AlertCircle, ArrowRight, Eye, EyeOff, Loader2, ShieldCheck } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useAuth } from './auth-provider';
import { Logo } from '@/components/ui/logo';

export function AuthForm({ mode }: { mode: 'login' | 'register' }) {
  const router = useRouter();
  const { signIn, signUp } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError('');
    if (password.length < 8) { setError('Password must contain at least 8 characters.'); return; }
    if (mode === 'register' && fullName.trim().length < 2) { setError('Enter your full name.'); return; }
    setLoading(true);
    try {
      if (mode === 'login') await signIn(email, password);
      else await signUp(email, password, fullName.trim());
      router.push('/dashboard');
      router.refresh();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Authentication failed. Check the investigation service and try again.');
    } finally { setLoading(false); }
  }

  return (
    <div className="relative grid min-h-screen lg:grid-cols-[1fr_1fr]">
      <div className="relative hidden overflow-hidden border-r border-white/[.08] lg:block">
        <div className="hero-grid absolute inset-0 opacity-60"/><div className="absolute left-[10%] top-[10%] size-[500px] rounded-full bg-electric/10 blur-[140px]"/><div className="absolute bottom-0 right-0 size-[400px] rounded-full bg-violet/10 blur-[130px]"/>
        <div className="relative flex h-full flex-col justify-between p-12 xl:p-16"><Logo/><div className="max-w-lg"><p className="eyebrow">PRIVATE INVESTIGATION WORKSPACE</p><h2 className="display-title mt-5 text-5xl leading-[1.05]">Your evidence.<br/>Your chain of custody.</h2><p className="body-copy mt-6">Every case, file, analysis job, and report is scoped to your account. Secrets and AI credentials stay on the backend.</p><div className="mt-8 flex items-center gap-3 text-sm text-secondary"><ShieldCheck className="size-5 text-cyan"/>Private storage · Signed previews · Audit history</div></div><p className="font-mono text-xs uppercase tracking-[.2em] text-muted">Don’t just see it. Verify it.</p></div>
      </div>
      <div className="flex items-center justify-center px-5 py-24 sm:px-10"><motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md"><div className="mb-10 lg:hidden"><Logo/></div><p className="eyebrow">{mode === 'login' ? 'WELCOME BACK' : 'CREATE YOUR WORKSPACE'}</p><h1 className="display-title mt-4 text-4xl">{mode === 'login' ? 'Continue the investigation.' : 'Start with the evidence.'}</h1><p className="mt-4 text-sm leading-6 text-secondary">{mode === 'login' ? 'Sign in to access your private cases, evidence, and reports.' : 'Create an account to preserve media and manage forensic investigations.'}</p>
        <form onSubmit={submit} className="mt-9 space-y-5" noValidate>
          {mode === 'register' && <div><label htmlFor="fullName" className="field-label">Full name</label><input id="fullName" className="field" autoComplete="name" value={fullName} onChange={(e)=>setFullName(e.target.value)} placeholder="Your name" required/></div>}
          <div><label htmlFor="email" className="field-label">Email address</label><input id="email" type="email" className="field" autoComplete="email" value={email} onChange={(e)=>setEmail(e.target.value)} placeholder="you@organization.com" required/></div>
          <div><div className="flex items-center justify-between"><label htmlFor="password" className="field-label">Password</label><span className="text-xs text-muted">8+ characters</span></div><div className="relative"><input id="password" type={showPassword?'text':'password'} className="field pr-12" autoComplete={mode==='login'?'current-password':'new-password'} value={password} onChange={(e)=>setPassword(e.target.value)} placeholder="Your password" required minLength={8}/><button type="button" onClick={()=>setShowPassword(!showPassword)} className="absolute right-1 top-1 grid size-10 place-items-center rounded-lg text-muted hover:text-white" aria-label={showPassword?'Hide password':'Show password'}>{showPassword?<EyeOff className="size-4"/>:<Eye className="size-4"/>}</button></div></div>
          {error && <div className="flex items-start gap-2 rounded-xl border border-red-300/20 bg-red-300/[.06] p-3 text-sm text-red-200" role="alert"><AlertCircle className="mt-0.5 size-4 shrink-0"/>{error}</div>}
          <button disabled={loading} className="btn-primary w-full !min-h-12">{loading?<><Loader2 className="size-4 animate-spin"/>Connecting to investigation service…</>:<>{mode==='login'?'Sign in':'Create account'}<ArrowRight className="size-4"/></>}</button>
        </form>
        <p className="mt-7 text-center text-sm text-muted">{mode==='login'?"Don’t have an account?":"Already have an account?"} <Link href={mode==='login'?'/register':'/login'} className="font-medium text-cyan hover:underline">{mode==='login'?'Create one':'Sign in'}</Link></p><p className="mt-8 text-center text-xs leading-5 text-muted">Authentication requires a running FastAPI service. Errors are shown instead of simulating a session.</p>
      </motion.div></div>
    </div>
  );
}
