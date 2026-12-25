import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Avatar, Icon, Spinner } from '../ui';

export const Logo = ({ light = false }) => (
  <Link to="/" className="flex items-center gap-2.5" aria-label="Ink & Ember home">
    <svg viewBox="0 0 64 64" className="h-9 w-9"><rect width="64" height="64" rx="14" fill="#853F2F" /><path d="M20 46V18h13a9 9 0 0 1 0 18H28" fill="none" stroke="#EFF3F5" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /><circle cx="46" cy="44" r="4" fill="#E2B48B" /></svg>
    <span className={`font-display text-xl font-bold tracking-tight ${light ? 'text-paper' : 'text-ink'}`}>Ink<span className="text-rust"> &amp; </span>Ember</span>
  </Link>
);

const links = [['/', 'Home', true], ['/articles', 'Articles'], ['/about', 'About'], ['/contact', 'Contact']];
const linkCls = ({ isActive }) => `relative rounded-full px-3.5 py-2 text-sm font-medium transition ${isActive ? 'bg-rust text-paper' : 'text-ink-soft hover:bg-powder-50 hover:text-rust'}`;

function UserMenu() {
  const { user, isAdmin, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();
  useEffect(() => {
    const close = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    const esc = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('mousedown', close); document.removeEventListener('keydown', esc); };
  }, []);
  const item = 'block w-full rounded-lg px-3 py-2 text-left text-sm text-ink hover:bg-powder-50 hover:text-rust';
  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen(!open)} aria-expanded={open} aria-haspopup="menu" className="flex items-center gap-2 rounded-full border border-powder-dark/30 bg-white py-1 pl-1 pr-3 transition hover:shadow-card">
        <Avatar user={user} size={30} />
        <span className="hidden max-w-[7rem] truncate text-sm font-medium sm:block">{user.name.split(' ')[0]}</span>
        <Icon name="chevron" className={`h-4 w-4 transition ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div role="menu" className="card absolute right-0 z-50 mt-2 w-56 animate-drop-in p-2" onClick={() => setOpen(false)}>
          <div className="border-b border-powder/40 px-3 pb-2 pt-1"><p className="truncate text-sm font-semibold">{user.name}</p><p className="truncate text-xs text-ink-soft">{user.email}</p></div>
          <div className="pt-1">
            <Link className={item} to="/dashboard">My articles</Link>
            <Link className={item} to="/dashboard/new">Write an article</Link>
            <Link className={item} to="/dashboard/bookmarks">Bookmarks</Link>
            <Link className={item} to="/dashboard/profile">Profile settings</Link>
            {isAdmin && <Link className={`${item} font-semibold text-rust`} to="/admin">Admin dashboard</Link>}
            <button className={`${item} text-red-700`} onClick={() => { logout(); navigate('/'); }}>Sign out</button>
          </div>
        </div>
      )}
    </div>
  );
}

export function Navbar() {
  const { user, loading } = useAuth();
  const [mobile, setMobile] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => { setMobile(false); }, [pathname]);
  return (
    <header className="sticky top-0 z-40 border-b border-powder/40 bg-paper/95 backdrop-blur-sm">
      <div className="container-x flex h-16 items-center justify-between gap-4">
        <Logo />
        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {links.map(([to, label, end]) => <NavLink key={to} to={to} end={end} className={linkCls}>{label}</NavLink>)}
        </nav>
        <div className="flex items-center gap-2">
          <Link to="/articles" className="btn-ghost !p-2.5" aria-label="Search articles"><Icon name="search" /></Link>
          {loading ? <Spinner className="h-5 w-5 text-rust" /> : user ? <UserMenu /> : (
            <>
              <Link to="/login" className="btn-ghost hidden sm:inline-flex">Sign in</Link>
              <Link to="/signup" className="btn-primary hidden sm:inline-flex">Join</Link>
            </>
          )}
          <button className="btn-ghost !p-2.5 md:hidden" onClick={() => setMobile(!mobile)} aria-label="Toggle menu" aria-expanded={mobile}><Icon name={mobile ? 'close' : 'menu'} /></button>
        </div>
      </div>
      <div className={`grid overflow-hidden transition-all duration-300 md:hidden ${mobile ? 'grid-rows-[1fr] border-t border-powder/40' : 'grid-rows-[0fr]'}`}>
        <nav className="min-h-0 overflow-hidden" aria-label="Mobile">
          <div className="container-x flex flex-col gap-1 py-3">
            {links.map(([to, label, end]) => <NavLink key={to} to={to} end={end} className={linkCls}>{label}</NavLink>)}
            {!user && !loading && <div className="mt-2 flex gap-2"><Link to="/login" className="btn-secondary flex-1">Sign in</Link><Link to="/signup" className="btn-primary flex-1">Join</Link></div>}
          </div>
        </nav>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="mt-24 bg-ink text-paper">
      <div className="container-x grid gap-10 py-14 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo light />
          <p className="mt-4 max-w-sm text-sm text-powder-light/80">An independent editorial platform for thoughtful writing on design, technology, culture and everyday life.</p>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sand">Explore</p>
          <ul className="mt-4 space-y-2 text-sm text-powder-light">
            {[['/articles', 'All articles'], ['/about', 'About'], ['/contact', 'Contact']].map(([to, l]) => <li key={to}><Link className="transition hover:text-sand" to={to}>{l}</Link></li>)}
          </ul>
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-sand">Write</p>
          <ul className="mt-4 space-y-2 text-sm text-powder-light">
            {[['/signup', 'Become an author'], ['/dashboard/new', 'New article'], ['/login', 'Sign in']].map(([to, l]) => <li key={to}><Link className="transition hover:text-sand" to={to}>{l}</Link></li>)}
          </ul>
        </div>
      </div>
      <div className="border-t border-paper/10 py-5 text-center text-xs text-powder-light/60">© {new Date().getFullYear()} Ink &amp; Ember. All rights reserved.</div>
    </footer>
  );
}

export default function Layout() {
  const { pathname } = useLocation();
  useEffect(() => {
    // Braces on purpose: modern Chrome's scrollTo() returns a Promise, and an effect
    // that returns anything but a function makes React crash with "n is not a function".
    window.scrollTo(0, 0);
  }, [pathname]);
  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-rust focus:px-4 focus:py-2 focus:text-paper">Skip to content</a>
      <Navbar />
      <main id="main" key={pathname} className="page-enter flex-1"><Outlet /></main>
      <Footer />
    </div>
  );
}

/* ---------- route guards ---------- */
export function RequireAuth({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <div className="grid min-h-[50vh] place-items-center text-rust"><Spinner className="h-8 w-8" /></div>;
  if (!user) return <Navigate to="/login" state={{ from: location.pathname + location.search }} replace />;
  return children;
}
export function RequireAdmin({ children }) {
  const { user, isAdmin, loading } = useAuth();
  if (loading) return <div className="grid min-h-[50vh] place-items-center text-rust"><Spinner className="h-8 w-8" /></div>;
  if (!user) return <Navigate to="/login" state={{ from: '/admin' }} replace />;
  if (!isAdmin) return <Navigate to="/dashboard" replace />;
  return children;
}
