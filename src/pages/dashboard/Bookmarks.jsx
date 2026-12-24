import { Link } from 'react-router-dom';
import { api } from '../../lib/api';
import { useAsync } from '../../lib/hooks';
import { ArticleCard, CardSkeleton, EmptyState, ErrorState } from '../../components/ui';

export default function Bookmarks() {
  const { data, loading, error, reload } = useAsync(() => api.get('/articles/bookmarks').then((r) => r.data.data), []);
  return (
    <div>
      <h2 className="mb-6 text-3xl font-semibold">Saved for later</h2>
      {error ? <ErrorState message={error} onRetry={reload} /> : loading ? <div className="grid gap-6 sm:grid-cols-2">{[...Array(2)].map((_, i) => <CardSkeleton key={i} />)}</div>
        : data.length === 0 ? <EmptyState title="No bookmarks yet" text="Tap Save on any article to keep it here." action={<Link to="/articles" className="btn-primary">Browse articles</Link>} />
        : <div className="grid gap-6 sm:grid-cols-2">{data.map((a) => <ArticleCard key={a._id} a={a} />)}</div>}
    </div>
  );
}
