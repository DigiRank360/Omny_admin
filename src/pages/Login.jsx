import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, KeyRound, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../utils/api';
import { useAuth } from '../context/AuthContext';
export default function Login() {
  const [f, setF] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const { login } = useAuth(); const nav = useNavigate();
  const submit = async e => {
    e.preventDefault();
    setBusy(true);
    try { const { data } = await api.post('/auth/login', f); login(data.token); nav('/'); }
    catch (x) { toast.error(errMsg(x)); }
    finally { setBusy(false); }
  };
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-100 p-4 sm:p-8">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_rgba(20,86,224,0.09),_transparent_42%),radial-gradient(ellipse_at_bottom_right,_rgba(7,17,43,0.08),_transparent_45%)]" />
      <div className="relative grid w-full max-w-5xl overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl shadow-navy-950/10 lg:min-h-[570px] lg:grid-cols-[0.9fr_1.1fr]">
        <section className="relative hidden flex-col justify-between overflow-hidden bg-navy-950 p-10 text-white lg:flex xl:p-12">
          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full border border-brand-light/20" />
          <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full border border-brand-light/20" />
          <div className="relative">
            <div className="text-3xl font-extrabold tracking-tight">OMNY<span className="text-brand-light">X</span></div>
            <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400">Operations console</p>
          </div>
          <div className="relative max-w-sm">
            <span className="flex h-12 w-12 items-center justify-center rounded-lg border border-brand-light/30 bg-brand/15 text-brand-light"><ShieldCheck size={24} /></span>
            <h1 className="mt-6 text-3xl font-bold leading-tight">Everything your team needs, in one place.</h1>
            <p className="mt-4 text-sm leading-6 text-slate-300">Manage dealer applications, product listings, and categories through a secure workspace.</p>
          </div>
          <p className="relative text-xs text-slate-500">OMNYX administration · Secure access</p>
        </section>

        <section className="flex items-center justify-center px-6 py-10 sm:px-10 lg:px-12">
          <form onSubmit={submit} className="w-full max-w-sm">
            <div className="mb-8 lg:hidden">
              <div className="text-2xl font-extrabold tracking-tight text-navy-950">OMNY<span className="text-brand">X</span></div>
              <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">Operations console</p>
            </div>
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-blue-50 text-brand"><KeyRound size={20} /></div>
            <p className="mt-6 text-xs font-bold uppercase tracking-[0.14em] text-brand">Admin sign in</p>
            <h2 className="mt-2 text-2xl font-extrabold text-navy-950">Welcome back</h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">Sign in to continue to your OMNYX workspace.</p>

            <label className="mt-7 block text-sm font-semibold text-slate-700" htmlFor="admin-email">Email address</label>
            <input id="admin-email" className="input mt-2 h-11" type="email" autoComplete="username" placeholder="name@company.com" value={f.email} onChange={e => setF({ ...f, email: e.target.value })} required />

            <div className="mt-5 flex items-center justify-between gap-3">
              <label className="text-sm font-semibold text-slate-700" htmlFor="admin-password">Password</label>
            </div>
            <div className="relative mt-2">
              <input id="admin-password" className="input h-11 pr-11" type={showPassword ? 'text' : 'password'} autoComplete="current-password" placeholder="Enter your password" value={f.password} onChange={e => setF({ ...f, password: e.target.value })} required />
              <button type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(current => !current)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-700">{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button>
            </div>

            <button disabled={busy} className="btn-primary mt-7 h-11 w-full justify-between px-4 disabled:cursor-wait disabled:opacity-70" type="submit"><span>{busy ? 'Signing in…' : 'Sign in to workspace'}</span><ArrowRight size={17} /></button>
            <p className="mt-5 flex items-center justify-center gap-2 text-xs text-slate-400"><ShieldCheck size={14} />Protected administrator access</p>
          </form>
        </section>
      </div>
    </div>
  );
}
