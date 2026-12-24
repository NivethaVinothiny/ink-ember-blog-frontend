import { Link } from 'react-router-dom';
import { api, fmtDate } from '../../lib/api';
import { useAsync } from '../../lib/hooks';
import { Avatar, ErrorState, Skeleton } from '../../components/ui';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function last6(monthly) {
  const out = [];
  const d = new Date();
  d.setDate(1);
  d.setMonth(d.getMonth() - 5);
  for (let i = 0; i < 6; i++) {
    const hit = monthly.find((m) => m.year === d.getFullYear() && m.month === d.getMonth() + 1);
    out.push({ label: MONTHS[d.getMonth()], count: hit ? hit.count : 0 });
    d.setMonth(d.getMonth() + 1);
  }
  return out;
}

export default function Overview() {
  const { data, loading, error, reload } = useAsync(() => api.get('/admin/stats').then((r) => r.data), []);
  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (loading) return <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{[...Array(6)].map((_, i) => <Skeleton key={i} className="h-28" />)}</div>;

  const t = data.totals;
  const stats = [['Users', t.users, 'bg-rust text-paper', '/admin/users'], ['Published', t.published, 'bg-powder text-ink', '/admin/articles'], ['Drafts', t.drafts, 'bg-sand text-ink', '/admin/articles'], ['Comments', t.comments, 'bg-white text-ink shadow-card', '/admin/comments'], ['Categories', t.categories, 'bg-white text-ink shadow-card', '/admin/categories'], ['Unread messages', t.unreadMessages, 'bg-powder-light text-ink', '/admin/messages']];
  const months = last6(data.monthly);
  const maxM = Math.max(1, ...months.map((m) => m.count));
  const maxC = Math.max(1, ...data.byCategory.map((c) => c.count));

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map(([label, n, cls, to], i) => (
          <Link key={label} to={to} style={{ animationDelay: `${i * 60}ms` }} className={`animate-fade-up rounded-xl2 p-5 transition duration-300 hover:-translate-y-1 hover:shadow-lift ${cls}`}>
            <p className="text-sm opacity-80">{label}</p><p className="mt-1 font-display text-4xl font-bold">{n}</p>
          </Link>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card p-6" aria-labelledby="m-h">
          <h2 id="m-h" className="text-xl font-semibold">Articles created · last 6 months</h2>
          <div className="mt-6 flex h-44 items-end gap-3" role="img" aria-label={months.map((m) => `${m.label}: ${m.count}`).join(', ')}>
            {months.map((m) => (
              <div key={m.label} className="flex flex-1 flex-col items-center justify-end gap-1.5">
                <span className="text-xs font-semibold text-ink-soft">{m.count}</span>
                <div className="w-full origin-bottom animate-grow rounded-t-lg bg-rust" style={{ height: `${Math.max(4, (m.count / maxM) * 100)}%`, opacity: m.count ? 1 : 0.25 }} />
                <span className="text-xs text-ink-soft">{m.label}</span>
              </div>
            ))}
          </div>
        </section>
        <section className="card p-6" aria-labelledby="c-h">
          <h2 id="c-h" className="text-xl font-semibold">Articles by category</h2>
          <ul className="mt-5 space-y-3">
            {data.byCategory.length === 0 && <li className="text-sm text-ink-soft">No articles yet.</li>}
            {data.byCategory.map((c) => (
              <li key={c.name}><div className="mb-1 flex justify-between text-sm"><span>{c.name}</span><span className="font-semibold">{c.count}</span></div><div className="h-2.5 rounded-full bg-powder-50"><div className="h-full rounded-full bg-powder-dark transition-all duration-700" style={{ width: `${(c.count / maxC) * 100}%` }} /></div></li>
            ))}
          </ul>
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card p-6"><h2 className="text-xl font-semibold">Most viewed</h2>
          <ol className="mt-4 divide-y divide-powder/40">{data.topArticles.length === 0 && <li className="py-3 text-sm text-ink-soft">Nothing yet.</li>}{data.topArticles.map((a) => <li key={a._id} className="flex items-center justify-between gap-3 py-3 text-sm"><Link to={`/articles/${a.slug}`} className="truncate font-medium hover:text-rust">{a.title}</Link><span className="shrink-0 text-xs text-ink-soft">{a.views} views · {a.likes} likes</span></li>)}</ol></section>
        <section className="card p-6"><h2 className="text-xl font-semibold">New members</h2>
          <ul className="mt-4 divide-y divide-powder/40">{data.recentUsers.map((u) => <li key={u._id} className="flex items-center gap-3 py-3"><Avatar user={u} size={34} /><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{u.name}</p><p className="truncate text-xs text-ink-soft">{u.email}</p></div><span className="text-xs text-ink-soft">{fmtDate(u.createdAt)}</span></li>)}</ul></section>
      </div>
    </div>
  );
}
