import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { assetUrl } from '../../lib/api';
import { sizedUrl, srcSetFor } from '../../lib/images';

/* ---------- Reveal on scroll ---------- */
export function Reveal({ children, className = '', delay = 0, as: Tag = 'div' }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    if (!('IntersectionObserver' in window)) { el.classList.add('is-visible'); return undefined; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add('is-visible'); io.disconnect(); } }, { threshold: 0.12 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return <Tag ref={ref} style={{ transitionDelay: `${delay}ms` }} className={`reveal ${className}`}>{children}</Tag>;
}

/* ---------- Icons (inline, 24px stroke) ---------- */
const paths = {
  heart: 'M12 21s-7-4.6-9.3-9A5.4 5.4 0 0 1 12 6a5.4 5.4 0 0 1 9.3 6c-2.3 4.4-9.3 9-9.3 9z',
  bookmark: 'M6 3h12v18l-6-4-6 4z',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm9 16-4-4',
  menu: 'M4 6h16M4 12h16M4 18h16',
  close: 'M6 6l12 12M18 6 6 18',
  chevron: 'M6 9l6 6 6-6',
  edit: 'M4 20h4L19 9l-4-4L4 16zM14 6l4 4',
  trash: 'M4 7h16M9 7V4h6v3m-8 0 1 13h8l1-13',
  eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zm10 3a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 5v5l3 2',
  arrow: 'M5 12h14m-6-6 6 6-6 6',
  plus: 'M12 5v14M5 12h14',
  check: 'M5 13l4 4L19 7',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-8 9a8 8 0 0 1 16 0',
  image: 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M9 9h.01',
  star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',
};
export function Icon({ name, className = 'h-5 w-5', filled = false }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}

/* ---------- Spinner / skeletons ---------- */
export const Spinner = ({ className = 'h-5 w-5' }) => (
  <svg className={`animate-spin ${className}`} viewBox="0 0 24 24" fill="none" role="status" aria-label="Loading">
    <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity=".2" strokeWidth="3" />
    <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
  </svg>
);
export const Skeleton = ({ className = '' }) => <div className={`skeleton ${className}`} />;
export const CardSkeleton = () => (
  <div className="card overflow-hidden p-0"><Skeleton className="aspect-[16/10] rounded-none" /><div className="space-y-3 p-5"><Skeleton className="h-3 w-1/4" /><Skeleton className="h-6 w-5/6" /><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-2/3" /></div></div>
);

/* ---------- States ---------- */
export function EmptyState({ title, text, action }) {
  return (
    <div className="card mx-auto flex max-w-lg flex-col items-center px-8 py-14 text-center animate-fade-in">
      <div className="mb-4 grid h-14 w-14 place-items-center rounded-full bg-sand-light text-rust"><Icon name="star" className="h-6 w-6" /></div>
      <h3 className="text-xl font-semibold">{title}</h3>
      {text && <p className="mt-2 text-sm text-ink-soft">{text}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
export function ErrorState({ message, onRetry }) {
  return (
    <div role="alert" className="mx-auto max-w-lg rounded-xl2 border border-red-200 bg-red-50 px-6 py-8 text-center animate-fade-in">
      <p className="font-semibold text-red-800">We couldn't load this</p>
      <p className="mt-1 text-sm text-red-700">{message}</p>
      {onRetry && <button onClick={onRetry} className="btn-primary mt-4">Try again</button>}
    </div>
  );
}
export const Alert = ({ type = 'error', children }) => (
  <div role={type === 'error' ? 'alert' : 'status'} className={`rounded-xl px-4 py-3 text-sm ${type === 'error' ? 'bg-red-50 text-red-800 border border-red-200' : 'bg-powder-50 text-ink border border-powder'}`}>{children}</div>
);

/* ---------- Form field ---------- */
export function Field({ label, error, hint, children, htmlFor }) {
  return (
    <div>
      {label && <label htmlFor={htmlFor} className="label">{label}</label>}
      {children}
      {error ? <p className="mt-1 text-xs font-medium text-red-700" role="alert">{error}</p> : hint ? <p className="mt-1 text-xs text-ink-soft">{hint}</p> : null}
    </div>
  );
}

/* ---------- Avatar ---------- */
export function Avatar({ user, size = 36 }) {
  const initials = (user?.name || '?').split(' ').map((s) => s[0]).slice(0, 2).join('').toUpperCase();
  const style = { width: size, height: size, fontSize: size * 0.38 };
  return user?.avatar ? (
    <img src={assetUrl(user.avatar)} alt="" style={style} className="shrink-0 rounded-full object-cover" />
  ) : (
    <span style={style} className="grid shrink-0 place-items-center rounded-full bg-rust font-semibold text-paper">{initials}</span>
  );
}

/* ---------- Cover (image or generated typographic art) ---------- */
const SCHEMES = [
  { bg: '#853F2F', fg: '#E2B48B', accent: '#9CBBCB' },
  { bg: '#9CBBCB', fg: '#853F2F', accent: '#EFF3F5' },
  { bg: '#E2B48B', fg: '#853F2F', accent: '#9CBBCB' },
  { bg: '#2B1D18', fg: '#E2B48B', accent: '#9CBBCB' },
];
const hash = (s) => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
export function Cover({ article, className = '', zoom = true, priority = false, sizes = '(min-width: 1024px) 40vw, (min-width: 640px) 50vw, 100vw', alt = '' }) {
  const [broken, setBroken] = useState(false);
  const src = assetUrl(article.coverImage);
  if (src && !broken) {
    return (
      <div className={`overflow-hidden bg-powder-light ${className}`}>
        <img
          src={sizedUrl(src, 800)}
          srcSet={srcSetFor(src)}
          sizes={srcSetFor(src) ? sizes : undefined}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          fetchpriority={priority ? 'high' : undefined}
          onError={() => setBroken(true)}
          className={`h-full w-full object-cover ${zoom ? 'transition duration-700 ease-out group-hover:scale-105' : ''}`}
        />
      </div>
    );
  }
  const h = hash(article.title || article._id || 'x');
  const c = SCHEMES[h % SCHEMES.length];
  const letter = (article.title || '?').trim()[0]?.toUpperCase();
  return (
    <div className={`relative overflow-hidden ${className}`} style={{ background: c.bg }} aria-hidden="true">
      <svg viewBox="0 0 400 250" preserveAspectRatio="xMidYMid slice" className={`absolute inset-0 h-full w-full ${zoom ? 'transition duration-700 ease-out group-hover:scale-105' : ''}`}>
        <circle cx={80 + (h % 120)} cy="210" r="150" fill={c.accent} opacity=".35" />
        <circle cx={330 - (h % 90)} cy="30" r="90" fill="none" stroke={c.fg} strokeWidth="2" opacity=".5" />
        <circle cx={330 - (h % 90)} cy="30" r="55" fill={c.fg} opacity=".25" />
        <text x="26" y="205" fontFamily="Fraunces, serif" fontSize="170" fontWeight="700" fill={c.fg} opacity=".9">{letter}</text>
      </svg>
    </div>
  );
}

/* ---------- Article card ---------- */
export function ArticleCard({ a, variant = 'default' }) {
  const date = a.publishedAt ? new Date(a.publishedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : 'Draft';
  if (variant === 'row') {
    return (
      <Link to={`/articles/${a.slug}`} className="group flex gap-4">
        <Cover article={a} className="h-24 w-28 shrink-0 rounded-xl sm:h-28 sm:w-36" />
        <div className="min-w-0 py-1">
          <p className="eyebrow">{a.category?.name}</p>
          <h3 className="mt-1 line-clamp-2 text-lg font-semibold leading-snug transition group-hover:text-rust">{a.title}</h3>
          <p className="mt-1 text-xs text-ink-soft">{a.author?.name} · {date}</p>
        </div>
      </Link>
    );
  }
  if (variant === 'wide') {
    return (
      <Link to={`/articles/${a.slug}`} className="group card grid overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-lift md:grid-cols-5">
        <Cover article={a} sizes="(min-width: 768px) 30vw, 100vw" className="aspect-[16/10] md:col-span-2 md:aspect-auto md:min-h-[15rem]" />
        <div className="flex flex-col justify-center p-6 md:col-span-3 md:p-8">
          <div className="flex items-center gap-2 text-xs"><span className="eyebrow">{a.category?.name}</span><span className="text-ink-soft/50">•</span><span className="text-ink-soft">{a.readingTime} min read</span></div>
          <h3 className="mt-2 text-2xl font-semibold leading-snug transition group-hover:text-rust sm:text-3xl">{a.title}</h3>
          <p className="mt-3 line-clamp-3 text-ink-soft">{a.excerpt}</p>
          <p className="mt-5 flex items-center gap-2 text-xs text-ink-soft"><Avatar user={a.author} size={24} />{a.author?.name} · {date}</p>
        </div>
      </Link>
    );
  }
  const hero = variant === 'hero';
  return (
    <Link to={`/articles/${a.slug}`} className={`group card block overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-lift ${hero ? 'h-full' : ''}`}>
      <Cover article={a} priority={hero} sizes={hero ? '(min-width: 1024px) 60vw, 100vw' : undefined} className={hero ? 'aspect-[16/10] sm:aspect-[16/9]' : 'aspect-[16/10]'} />
      <div className={hero ? 'p-6 sm:p-8' : 'p-5'}>
        <div className="flex items-center gap-2 text-xs">
          <span className="eyebrow">{a.category?.name}</span>
          <span className="text-ink-soft/50">•</span>
          <span className="text-ink-soft">{a.readingTime} min read</span>
        </div>
        <h3 className={`mt-2 font-semibold leading-snug transition group-hover:text-rust ${hero ? 'text-2xl sm:text-4xl' : 'text-xl'}`}>{a.title}</h3>
        <p className={`mt-2 text-ink-soft ${hero ? 'line-clamp-3 text-base' : 'line-clamp-2 text-sm'}`}>{a.excerpt}</p>
        <div className="mt-4 flex items-center justify-between text-xs text-ink-soft">
          <span className="flex items-center gap-2"><Avatar user={a.author} size={24} />{a.author?.name} · {date}</span>
          <span className="flex items-center gap-1"><Icon name="heart" className="h-4 w-4" filled={a.liked} />{a.likesCount}</span>
        </div>
      </div>
    </Link>
  );
}

/* ---------- Pagination ---------- */
export function Pagination({ pagination, onPage }) {
  if (!pagination || pagination.pages <= 1) return null;
  const { page, pages } = pagination;
  const nums = [...new Set([1, page - 1, page, page + 1, pages])].filter((n) => n >= 1 && n <= pages).sort((a, b) => a - b);
  return (
    <nav className="mt-10 flex items-center justify-center gap-1.5" aria-label="Pagination">
      <button className="btn-ghost" disabled={page <= 1} onClick={() => onPage(page - 1)}>Prev</button>
      {nums.map((n, i) => (
        <span key={n} className="flex items-center gap-1.5">
          {i > 0 && n - nums[i - 1] > 1 && <span className="text-ink-soft">…</span>}
          <button onClick={() => onPage(n)} aria-current={n === page ? 'page' : undefined} className={`h-9 min-w-[2.25rem] rounded-full px-3 text-sm font-semibold transition ${n === page ? 'bg-rust text-paper' : 'text-ink-soft hover:bg-powder-50'}`}>{n}</button>
        </span>
      ))}
      <button className="btn-ghost" disabled={page >= pages} onClick={() => onPage(page + 1)}>Next</button>
    </nav>
  );
}

/* ---------- Modal / confirm ---------- */
export function Modal({ open, onClose, title, children }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[90] grid place-items-center p-4 animate-fade-in" role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 bg-ink/50" onClick={onClose} />
      <div className="card relative w-full max-w-md animate-scale-in p-6">
        <h3 className="text-xl font-semibold">{title}</h3>
        <div className="mt-3">{children}</div>
      </div>
    </div>
  );
}
export function ConfirmModal({ open, title, message, confirmLabel = 'Delete', busy, onConfirm, onClose }) {
  return (
    <Modal open={open} onClose={onClose} title={title}>
      <p className="text-sm text-ink-soft">{message}</p>
      <div className="mt-6 flex justify-end gap-2">
        <button className="btn-ghost" onClick={onClose} disabled={busy}>Cancel</button>
        <button className="btn-danger" onClick={onConfirm} disabled={busy}>{busy ? 'Working…' : confirmLabel}</button>
      </div>
    </Modal>
  );
}

export const PageHeader = ({ eyebrow, title, children }) => (
  <header className="animate-fade-up">
    {eyebrow && <p className="eyebrow">{eyebrow}</p>}
    <h1 className="mt-2 text-4xl font-semibold sm:text-5xl">{title}</h1>
    {children && <p className="mt-3 max-w-2xl text-ink-soft">{children}</p>}
  </header>
);

export const fmtDateLabel = (d) => `Member since ${new Date(d).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}`;
