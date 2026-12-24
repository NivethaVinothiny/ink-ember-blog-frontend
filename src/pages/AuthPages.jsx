import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { errorMessage, fieldErrors } from '../lib/api';
import { useDocumentTitle } from '../lib/hooks';
import { Alert, Field } from '../components/ui';

function Shell({ title, subtitle, children, footer }) {
  return (
    <div className="container-x grid min-h-[70vh] items-center py-12 lg:grid-cols-2 lg:gap-16">
      <div className="hidden lg:block">
        <p className="eyebrow">Ink &amp; Ember</p>
        <h1 className="mt-3 text-5xl font-semibold leading-tight">Write it down.<br /><span className="italic text-rust">Let it find its readers.</span></h1>
        <p className="mt-5 max-w-md text-ink-soft">Draft privately, publish when ready, and keep a library of the stories that matter to you.</p>
        <div className="mt-8 flex gap-3" aria-hidden="true"><span className="h-3 w-16 rounded-full bg-rust" /><span className="h-3 w-10 rounded-full bg-powder" /><span className="h-3 w-6 rounded-full bg-sand" /></div>
      </div>
      <div className="mx-auto w-full max-w-md animate-fade-up">
        <div className="card p-7 sm:p-9">
          <h2 className="text-3xl font-semibold">{title}</h2><p className="mt-1 text-sm text-ink-soft">{subtitle}</p>
          <div className="mt-6">{children}</div>
        </div>
        <p className="mt-5 text-center text-sm text-ink-soft">{footer}</p>
      </div>
    </div>
  );
}

function useAuthForm(action, initial) {
  const [form, setForm] = useState(initial);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = (onOk) => async (e) => {
    e.preventDefault();
    setBusy(true); setError(''); setErrors({});
    try { onOk(await action(form)); } catch (err) { setErrors(fieldErrors(err)); setError(errorMessage(err)); setBusy(false); }
  };
  return { form, set: (k) => (e) => setForm({ ...form, [k]: e.target.value }), errors, error, busy, submit };
}

export function Login() {
  useDocumentTitle('Sign in');
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const from = useLocation().state?.from || '/dashboard';
  const f = useAuthForm((v) => login(v.email, v.password), { email: '', password: '' });
  if (user) return <Navigate to={from} replace />;
  return (
    <Shell title="Welcome back" subtitle="Sign in to manage your articles." footer={<>New here? <Link to="/signup" className="font-semibold text-rust hover:underline">Create an account</Link></>}>
      <form onSubmit={f.submit((u) => { toast(`Welcome back, ${u.name.split(' ')[0]}`); navigate(from, { replace: true }); })} className="space-y-4" noValidate>
        {f.error && <Alert>{f.error}</Alert>}
        <Field label="Email" htmlFor="l-email" error={f.errors.email}><input id="l-email" type="email" autoComplete="email" className="input" value={f.form.email} onChange={f.set('email')} required /></Field>
        <Field label="Password" htmlFor="l-pass"><input id="l-pass" type="password" autoComplete="current-password" className="input" value={f.form.password} onChange={f.set('password')} required /></Field>
        <button className="btn-primary w-full" disabled={f.busy}>{f.busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
    </Shell>
  );
}

export function Signup() {
  useDocumentTitle('Create account');
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const f = useAuthForm(register, { name: '', email: '', password: '' });
  const [clientErr, setClientErr] = useState({});
  if (user) return <Navigate to="/dashboard" replace />;

  const onSubmit = (e) => {
    const err = {};
    if (f.form.name.trim().length < 2) err.name = 'Enter your name (min 2 characters)';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.form.email)) err.email = 'Enter a valid email address';
    if (f.form.password.length < 8 || !/[A-Za-z]/.test(f.form.password) || !/\d/.test(f.form.password)) err.password = 'Use 8+ characters with a letter and a number';
    setClientErr(err);
    if (Object.keys(err).length) return e.preventDefault();
    return f.submit(() => { toast('Account created – welcome!'); navigate('/dashboard'); })(e);
  };
  const errs = { ...f.errors, ...clientErr };
  return (
    <Shell title="Join Ink & Ember" subtitle="Free account. Start writing in minutes." footer={<>Already have an account? <Link to="/login" className="font-semibold text-rust hover:underline">Sign in</Link></>}>
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        {f.error && !Object.keys(f.errors).length && <Alert>{f.error}</Alert>}
        <Field label="Full name" htmlFor="s-name" error={errs.name}><input id="s-name" autoComplete="name" className={`input ${errs.name ? 'input-error' : ''}`} value={f.form.name} onChange={f.set('name')} /></Field>
        <Field label="Email" htmlFor="s-email" error={errs.email}><input id="s-email" type="email" autoComplete="email" className={`input ${errs.email ? 'input-error' : ''}`} value={f.form.email} onChange={f.set('email')} /></Field>
        <Field label="Password" htmlFor="s-pass" error={errs.password} hint="At least 8 characters, with a letter and a number."><input id="s-pass" type="password" autoComplete="new-password" className={`input ${errs.password ? 'input-error' : ''}`} value={f.form.password} onChange={f.set('password')} /></Field>
        <button className="btn-primary w-full" disabled={f.busy}>{f.busy ? 'Creating account…' : 'Create account'}</button>
      </form>
    </Shell>
  );
}
