import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api, errorMessage, fieldErrors } from '../lib/api';
import { useDocumentTitle } from '../lib/hooks';
import { Alert, Field, Icon, PageHeader, Reveal } from '../components/ui';

export function About() {
  useDocumentTitle('About');
  const values = [
    ['Take your time', 'Long-form over hot takes. We publish writing that rewards attention.'],
    ['Authors first', 'Anyone can create an account, draft privately and publish when ready.'],
    ['Open conversation', 'Readers can like, save and discuss every story with a free account.'],
  ];
  return (
    <div className="container-x py-12">
      <PageHeader eyebrow="About" title="A quieter corner of the internet">
        Ink &amp; Ember is an independent editorial platform built around a simple belief: good writing deserves good typography, good space and good readers.
      </PageHeader>
      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {values.map(([t, d], i) => (
          <Reveal key={t} delay={i * 100} className="card p-7">
            <span className="font-display text-4xl font-bold text-sand-dark">0{i + 1}</span>
            <h2 className="mt-3 text-xl font-semibold">{t}</h2><p className="mt-2 text-sm text-ink-soft">{d}</p>
          </Reveal>
        ))}
      </div>
      <Reveal className="mt-14 grid items-center gap-8 rounded-xl2 bg-powder-light p-8 md:grid-cols-2 md:p-12">
        <div><h2 className="text-3xl font-semibold">How it works</h2>
          <ol className="mt-5 space-y-3 text-ink-soft">
            {['Create a free account.', 'Write in the editor, add a cover and tags, save as a draft.', 'Preview, then publish when it feels right.', 'Readers find your story through topics, search and likes.'].map((s, i) => (
              <li key={s} className="flex gap-3"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-rust text-xs font-bold text-paper">{i + 1}</span>{s}</li>))}
          </ol></div>
        <div className="text-center md:text-right"><Link to="/signup" className="btn-primary">Start writing <Icon name="arrow" className="h-4 w-4" /></Link></div>
      </Reveal>
    </div>
  );
}

export function Contact() {
  useDocumentTitle('Contact');
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ busy: false, done: false, error: '' });
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setStatus({ busy: true, done: false, error: '' }); setErrors({});
    try {
      await api.post('/contact', form);
      setStatus({ busy: false, done: true, error: '' }); setForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) { setErrors(fieldErrors(err)); setStatus({ busy: false, done: false, error: errorMessage(err) }); }
  };
  const cls = (k) => `input ${errors[k] ? 'input-error' : ''}`;
  return (
    <div className="container-x py-12">
      <PageHeader eyebrow="Contact" title="Say hello">Questions, feedback or a story idea? Send us a note and we'll get back to you.</PageHeader>
      <div className="mt-10 grid gap-8 lg:grid-cols-5">
        <form onSubmit={submit} className="card space-y-5 p-6 sm:p-8 lg:col-span-3" noValidate>
          {status.done && <Alert type="info">Thanks – your message has been sent. We'll reply by email.</Alert>}
          {status.error && !Object.keys(errors).length && <Alert>{status.error}</Alert>}
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Name" htmlFor="c-name" error={errors.name}><input id="c-name" className={cls('name')} value={form.name} onChange={set('name')} autoComplete="name" required /></Field>
            <Field label="Email" htmlFor="c-email" error={errors.email}><input id="c-email" type="email" className={cls('email')} value={form.email} onChange={set('email')} autoComplete="email" required /></Field>
          </div>
          <Field label="Subject (optional)" htmlFor="c-subject" error={errors.subject}><input id="c-subject" className={cls('subject')} value={form.subject} onChange={set('subject')} /></Field>
          <Field label="Message" htmlFor="c-msg" error={errors.message}><textarea id="c-msg" className={`${cls('message')} min-h-[150px]`} value={form.message} onChange={set('message')} required /></Field>
          <button className="btn-primary" disabled={status.busy}>{status.busy ? 'Sending…' : 'Send message'}</button>
        </form>
        <aside className="space-y-4 lg:col-span-2">
          <div className="card bg-rust p-6 text-paper"><h2 className="font-display text-xl font-semibold text-paper">Write for us</h2><p className="mt-2 text-sm text-powder-light">Every author starts with a free account. No pitch required.</p><Link to="/signup" className="btn mt-4 bg-sand text-ink hover:bg-sand-light">Create account</Link></div>
          <div className="card p-6"><h2 className="font-display text-xl font-semibold">Response time</h2><p className="mt-2 text-sm text-ink-soft">We read every message and usually reply within two working days.</p></div>
        </aside>
      </div>
    </div>
  );
}

export function NotFound() {
  useDocumentTitle('Page not found');
  return (
    <div className="container-x grid min-h-[55vh] place-items-center py-16 text-center">
      <div><p className="font-display text-8xl font-bold text-sand-dark">404</p><h1 className="mt-2 text-3xl font-semibold">This page wandered off</h1><p className="mt-2 text-ink-soft">The page you're looking for doesn't exist or has moved.</p><Link to="/" className="btn-primary mt-6">Back home</Link></div>
    </div>
  );
}
