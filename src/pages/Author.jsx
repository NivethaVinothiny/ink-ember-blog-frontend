import { Link, useParams, useSearchParams } from 'react-router-dom';
import { api } from '../lib/api';
import { useAsync, useDocumentTitle } from '../lib/hooks';
import { ArticleCard, Avatar, CardSkeleton, EmptyState, ErrorState, Pagination, Reveal, Skeleton, fmtDateLabel } from '../components/ui';

export default function Author() {
  const { id } = useParams();
  const [params, setParams] = useSearchParams();
  const page = parseInt(params.get('page'), 10) || 1;
  const author = useAsync(() => api.get(`/authors/${id}`).then((r) => r.data.data), [id]);
  const list = useAsync(() => api.get('/articles', { params: { author: id, page, limit: 6 } }).then((r) => r.data), [id, page]);
  useDocumentTitle(author.data?.name);

  if (author.error) return <div className="container-x py-16"><ErrorState message={author.error} onRetry={author.reload} /><p className="mt-6 text-center"><Link to="/articles" className="btn-primary">Browse articles</Link></p></div>;
  const a = author.data;
  return (
    <div className="container-x py-12">
      <section className="card flex flex-col items-center gap-6 p-8 text-center sm:flex-row sm:text-left">
        {a ? <Avatar user={a} size={96} /> : <Skeleton className="h-24 w-24 !rounded-full" />}
        <div className="flex-1">
          {a ? (<><p className="eyebrow">Author</p><h1 className="mt-1 text-4xl font-semibold">{a.name}</h1><p className="mt-2 max-w-xl text-ink-soft">{a.bio || 'This author has not written a bio yet.'}</p><p className="mt-3 text-xs text-ink-soft">{a.articleCount} published · {fmtDateLabel(a.createdAt)}</p></>) : <Skeleton className="h-24 w-full" />}
        </div>
      </section>
      <h2 className="mb-6 mt-12 text-3xl font-semibold">Stories by {a?.name || 'this author'}</h2>
      {list.error ? <ErrorState message={list.error} onRetry={list.reload} /> : list.loading ? <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{[...Array(3)].map((_, i) => <CardSkeleton key={i} />)}</div>
        : list.data.data.length === 0 ? <EmptyState title="No published stories yet" />
        : (<><div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{list.data.data.map((x, i) => <Reveal key={x._id} delay={(i % 3) * 80}><ArticleCard a={x} /></Reveal>)}</div><Pagination pagination={list.data.pagination} onPage={(p) => setParams(p > 1 ? { page: p } : {})} /></>)}
    </div>
  );
}
