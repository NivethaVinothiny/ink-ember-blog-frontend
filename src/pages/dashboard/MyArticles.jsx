import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api, errorMessage, fmtDate } from '../../lib/api';
import { useAsync } from '../../lib/hooks';
import { useToast } from '../../context/ToastContext';
import { ConfirmModal, Cover, EmptyState, ErrorState, Icon, Pagination, Skeleton } from '../../components/ui';

export default function MyArticles() {
  const [params, setParams] = useSearchParams();
  const status = params.get('status') || '';
  const page = parseInt(params.get('page'), 10) || 1;
  const toast = useToast();
  const { data, loading, error, reload } = useAsync(() => api.get('/articles/mine', { params: { status, page, limit: 8 } }).then((r) => r.data), [status, page]);
  const [target, setTarget] = useState(null);
  const [busy, setBusy] = useState(false);

  const setTab = (s) => setParams(s ? { status: s } : {});
  const toggle = async (a) => {
    const next = a.status === 'published' ? 'draft' : 'published';
    try { await api.put(`/articles/${a._id}`, { status: next }); toast(next === 'published' ? 'Article published' : 'Moved back to drafts'); reload(); } catch (e) { toast(errorMessage(e), 'error'); }
  };
  const remove = async () => {
    setBusy(true);
    try { await api.delete(`/articles/${target._id}`); toast('Article deleted'); setTarget(null); reload(); } catch (e) { toast(errorMessage(e), 'error'); } finally { setBusy(false); }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1 rounded-full bg-white p-1 shadow-card" role="tablist">
          {[['', 'All'], ['published', 'Published'], ['draft', 'Drafts']].map(([v, l]) => (
            <button key={v} role="tab" aria-selected={status === v} onClick={() => setTab(v)} className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${status === v ? 'bg-rust text-paper' : 'text-ink-soft hover:text-rust'}`}>{l}</button>
          ))}
        </div>
        <Link to="/dashboard/new" className="btn-primary"><Icon name="plus" className="h-4 w-4" />New article</Link>
      </div>

      <div className="mt-6 space-y-3">
        {error ? <ErrorState message={error} onRetry={reload} /> : loading ? [...Array(4)].map((_, i) => <Skeleton key={i} className="h-24" />) : data.data.length === 0 ? (
          <EmptyState title={status ? `No ${status} articles` : 'You have not written anything yet'} text="Your stories will live here. Drafts stay private until you publish." action={<Link to="/dashboard/new" className="btn-primary">Write your first article</Link>} />
        ) : data.data.map((a) => (
          <div key={a._id} className="card flex animate-fade-in flex-col gap-4 p-4 transition hover:shadow-lift sm:flex-row sm:items-center">
            <Cover article={a} zoom={false} className="h-24 w-full shrink-0 rounded-xl sm:w-36" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${a.status === 'published' ? 'bg-powder-light text-ink' : 'bg-sand-light text-rust'}`}>{a.status === 'published' ? 'Published' : 'Draft'}</span>
                <span className="text-xs text-ink-soft">{a.category?.name} · {fmtDate(a.updatedAt)}</span>
              </div>
              <h3 className="mt-1 truncate text-lg font-semibold">{a.title}</h3>
              <p className="mt-0.5 flex gap-4 text-xs text-ink-soft"><span className="flex items-center gap-1"><Icon name="eye" className="h-3.5 w-3.5" />{a.views}</span><span className="flex items-center gap-1"><Icon name="heart" className="h-3.5 w-3.5" />{a.likesCount}</span></p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <Link to={`/articles/${a.slug}`} className="btn-ghost !px-3 !py-1.5">{a.status === 'published' ? 'View' : 'Preview'}</Link>
              <Link to={`/dashboard/edit/${a._id}`} className="btn-secondary !px-3 !py-1.5">Edit</Link>
              <button onClick={() => toggle(a)} className="btn-outline !px-3 !py-1.5">{a.status === 'published' ? 'Unpublish' : 'Publish'}</button>
              <button onClick={() => setTarget(a)} className="btn-ghost !px-3 !py-1.5 !text-red-700 hover:!bg-red-50" aria-label={`Delete ${a.title}`}><Icon name="trash" className="h-4 w-4" /></button>
            </div>
          </div>
        ))}
      </div>
      {data && <Pagination pagination={data.pagination} onPage={(p) => setParams({ ...(status ? { status } : {}), ...(p > 1 ? { page: p } : {}) })} />}
      <ConfirmModal open={!!target} busy={busy} title="Delete article?" message={`“${target?.title}” and its comments will be permanently deleted.`} onConfirm={remove} onClose={() => setTarget(null)} />
    </div>
  );
}
