import { NavLink } from 'react-router-dom';

export default function SideNav({ items, title }) {
  const cls = ({ isActive }) => `flex shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-medium transition ${isActive ? 'bg-rust text-paper shadow-card' : 'text-ink-soft hover:bg-powder-50 hover:text-rust'}`;
  return (
    <aside className="lg:w-60 lg:shrink-0">
      <p className="eyebrow mb-3 hidden lg:block">{title}</p>
      <nav aria-label={title} className="-mx-5 flex gap-1 overflow-x-auto px-5 pb-2 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0 lg:pb-0">
        {items.map(([to, label, end, badge]) => (
          <NavLink key={to} to={to} end={end} className={cls}>
            {label}{badge > 0 && <span className="ml-auto rounded-full bg-sand px-2 py-0.5 text-xs font-bold text-ink">{badge}</span>}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
