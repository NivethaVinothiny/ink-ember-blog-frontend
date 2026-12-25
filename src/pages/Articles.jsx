import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { api } from '../lib/api';
import { useAsync, useDebounced, useDocumentTitle } from '../lib/hooks';
import { ArticleCard, CardSkeleton, EmptyState, ErrorState, Icon, PageHeader, Pagination, Reveal } from '../components/ui';

export default function Articles() {
  useDocumentTitle('Articles');
  const [params, setParams] = useSearchParams();
  const category = params.get('category') || '';
  const tag = params.get('tag') || '';
  const sort = params.get('sort') || 'latest';
  const page = parseInt(params.get('page'), 10) || 1;
  const urlQ = params.get('q') || '';

  const [q, setQ] = useState(urlQ);
  const dq = useDebounced(q, 400);
  useEffect(() => { setQ(urlQ); }, [urlQ]);

  const update = (patch) => {
    const next = new URLSearchParams(params);
    Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    if (!('page' in patch)) next.delete('page');
    setParams(next, { replace: true });
  };
  useEffect(() => {
    if (dq !== urlQ) update({ q: dq });
    // only react to the debounced input changing
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dq]);

  const cats = useAsync(() => api.get('/categories').then((r) => r.data.data), []);
  const { data, loading, error, reload } = useAsync(
    () => api.get('/articles', { params: { q: urlQ, category, tag, sort, page, limit: 9 } }).then((r) => r.data),
    [urlQ, category, tag, sort, page]
  );
  const activeCat = cats.data?.find((c) => c.slug === category);

  return (
    <div className="container-x py-12">
      <PageHeader eyebrow="The archive" title={activeCat ? activeCat.name : tag ? `#${tag}` : 'All articles'}>
        {activeCat?.description || 'Search the archive, or filter by topic.'}
      </PageHeader>

      <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-md">
          <Icon name="search" className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-soft" />
          <input className="input !rounded-full !pl-12" type="search" placeholder="Search titles, topics and tags…" aria-label="Search articles" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div className="flex items-center gap-2 text-sm">
          <label htmlFor="sort" className="text-ink-soft">Sort by</label>
          <select id="sort" className="input !w-auto !rounded-full !py-2" value={sort} onChange={(e) => update({ sort: e.target.value === 'latest' ? '' : e.target.value })}>
            <option value="latest">Latest</option><option value="popular">Most read</option>
          </select>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Filter by category">
        {[{ slug: '', name: 'All' }, ...(cats.data || [])].map((c) => (
          <button key={c.slug || 'all'} onClick={() => update({ category: c.slug })} aria-pressed={category === c.slug} className={`rounded-full px-4 py-1.5 text-sm font-medium transition active:scale-95 ${category === c.slug ? 'bg-rust text-paper' : 'bg-white text-ink-soft shadow-card hover:text-rust'}`}>{c.name}</button>
        ))}
        {tag && <button onClick={() => update({ tag: '' })} className="rounded-full bg-sand-light px-4 py-1.5 text-sm font-medium text-ink">#{tag} ✕</button>}
      </div>

      <div className="mt-10">
        {error ? <ErrorState message={error} onRetry={reload} /> : loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{[...Array(6)].map((_, i) => <CardSkeleton key={i} />)}</div>
        ) : data.data.length === 0 ? (
          <EmptyState title="No articles found" text="Try a different search term or clear your filters." action={<button className="btn-primary" onClick={() => { setQ(''); setParams({}); }}>Clear filters</button>} />
        ) : (
          <>
            <p className="mb-5 text-sm text-ink-soft" aria-live="polite">{data.pagination.total} {data.pagination.total === 1 ? 'article' : 'articles'}</p>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{data.data.map((a, i) => <Reveal key={a._id} delay={(i % 3) * 80}><ArticleCard a={a} /></Reveal>)}</div>
            <Pagination pagination={data.pagination} onPage={(p) => { update({ page: p > 1 ? String(p) : '' }); window.scrollTo({ top: 0, behavior: 'smooth' }); }} />
          </>
        )}
      </div>
    </div>
  );
}
