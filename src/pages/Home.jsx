import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import { useAsync, useDocumentTitle } from '../lib/hooks';
import { useAuth } from '../context/AuthContext';
import { ArticleCard, CardSkeleton, Cover, EmptyState, ErrorState, Icon, Reveal, Skeleton } from '../components/ui';

const load = async () => {
  const [featured, latest, popular, cats] = await Promise.all([
    api.get('/articles/featured', { params: { limit: 3 } }),
    api.get('/articles', { params: { limit: 7 } }),
    api.get('/articles', { params: { limit: 5, sort: 'popular' } }),
    api.get('/categories'),
  ]);
  return { featured: featured.data.data, latest: latest.data.data, popular: popular.data.data, cats: cats.data.data };
};

export default function Home() {
  useDocumentTitle('');
  const { user } = useAuth();
  const { data, loading, error, reload } = useAsync(load, []);

  return (
    <>
      {/* intro */}
      <section className="relative overflow-hidden">
        <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full bg-powder-light/60" aria-hidden="true" />
        <div className="absolute -bottom-16 right-1/3 h-40 w-40 rounded-full bg-sand-light/70" aria-hidden="true" />
        <div className="container-x relative pb-10 pt-14 sm:pt-20">
          <p className="eyebrow animate-fade-up">The independent editorial</p>
          <h1 className="mt-4 max-w-3xl animate-fade-up text-5xl font-semibold leading-[1.05] sm:text-7xl" style={{ animationDelay: '80ms' }}>
            Stories worth <span className="italic text-rust">slowing down</span> for.
          </h1>
          <p className="mt-6 max-w-xl animate-fade-up text-lg text-ink-soft" style={{ animationDelay: '160ms' }}>
            Considered writing on design, technology, culture and everyday life — by writers who take their time.
          </p>
          <div className="mt-8 flex flex-wrap gap-3 animate-fade-up" style={{ animationDelay: '240ms' }}>
            <Link to="/articles" className="btn-primary">Start reading <Icon name="arrow" className="h-4 w-4" /></Link>
            <Link to={user ? '/dashboard/new' : '/signup'} className="btn-outline">{user ? 'Write an article' : 'Become an author'}</Link>
          </div>
        </div>
      </section>

      {error ? <div className="container-x py-16"><ErrorState message={error} onRetry={reload} /></div> : (
        <>
          {/* featured */}
          <section className="container-x pt-8" aria-labelledby="featured-h">
            <h2 id="featured-h" className="eyebrow mb-5">Featured</h2>
            {loading ? (
              <div className="grid gap-6 lg:grid-cols-5"><div className="lg:col-span-3"><CardSkeleton /></div><div className="space-y-6 lg:col-span-2"><Skeleton className="h-36" /><Skeleton className="h-36" /></div></div>
            ) : data.featured.length === 0 ? (
              <EmptyState title="Nothing featured yet" text="Published articles will appear here." action={<Link to="/signup" className="btn-primary">Write the first one</Link>} />
            ) : (
              <div className="grid gap-6 lg:grid-cols-5">
                <Reveal className="lg:col-span-3"><ArticleCard a={data.featured[0]} variant="hero" /></Reveal>
                <div className="flex flex-col gap-6 lg:col-span-2">
                  {data.featured.slice(1).map((a, i) => <Reveal key={a._id} delay={(i + 1) * 100} className="card p-4"><ArticleCard a={a} variant="row" /></Reveal>)}
                </div>
              </div>
            )}
          </section>

          {/* categories */}
          <section className="container-x pt-20" aria-labelledby="cats-h">
            <div className="mb-6 flex items-end justify-between"><h2 id="cats-h" className="text-3xl font-semibold">Browse by topic</h2><Link to="/articles" className="text-sm font-semibold text-rust hover:underline">All articles</Link></div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {loading ? [...Array(5)].map((_, i) => <Skeleton key={i} className="h-28" />) : data.cats.map((c, i) => (
                <Reveal key={c._id} delay={i * 60}>
                  <Link to={`/articles?category=${c.slug}`} className={`group flex h-28 flex-col justify-between rounded-xl2 p-4 transition duration-300 hover:-translate-y-1 hover:shadow-lift ${['bg-rust text-paper', 'bg-powder text-ink', 'bg-sand text-ink', 'bg-white text-ink shadow-card', 'bg-powder-light text-ink'][i % 5]}`}>
                    <span className="font-display text-lg font-semibold">{c.name}</span>
                    <span className="flex items-center justify-between text-xs opacity-80">{c.articleCount} {c.articleCount === 1 ? 'article' : 'articles'}<Icon name="arrow" className="h-4 w-4 transition group-hover:translate-x-1" /></span>
                  </Link>
                </Reveal>
              ))}
            </div>
          </section>

          {/* latest + popular */}
          <section className="container-x grid gap-12 pt-20 lg:grid-cols-3" aria-labelledby="latest-h">
            <div className="lg:col-span-2">
              <div className="mb-6 flex items-end justify-between"><h2 id="latest-h" className="text-3xl font-semibold">Latest stories</h2><Link to="/articles" className="text-sm font-semibold text-rust hover:underline">View all</Link></div>
              {loading ? <div className="grid gap-6 sm:grid-cols-2">{[...Array(4)].map((_, i) => <CardSkeleton key={i} />)}</div>
                : data.latest.length === 0 ? <EmptyState title="No stories yet" text="Be the first to publish something." />
                : (<div className="space-y-6">
                    <Reveal><ArticleCard a={data.latest[0]} variant="wide" /></Reveal>
                    <div className="grid gap-6 sm:grid-cols-2">{data.latest.slice(1).map((a, i) => <Reveal key={a._id} delay={(i % 2) * 100}><ArticleCard a={a} /></Reveal>)}</div>
                  </div>)}
            </div>
            <aside>
              <h2 className="mb-6 text-3xl font-semibold">Most read</h2>
              <ol className="card divide-y divide-powder/40 p-2">
                {loading ? [...Array(4)].map((_, i) => <li key={i} className="p-3"><Skeleton className="h-14" /></li>) : data.popular.map((a, i) => (
                  <li key={a._id}>
                    <Link to={`/articles/${a.slug}`} className="group flex items-start gap-4 rounded-xl p-3 transition hover:bg-powder-50">
                      <span className="font-display text-3xl font-bold leading-none text-sand-dark">{i + 1}</span>
                      <Cover article={a} sizes="80px" className="h-14 w-16 shrink-0 rounded-lg" />
                      <span className="min-w-0"><span className="block font-semibold leading-snug transition group-hover:text-rust">{a.title}</span><span className="mt-1 block text-xs text-ink-soft">{a.author?.name} · {a.views} views</span></span>
                    </Link>
                  </li>
                ))}
              </ol>
            </aside>
          </section>
        </>
      )}

      {/* CTA */}
      <section className="container-x pt-24">
        <Reveal className="relative overflow-hidden rounded-xl2 bg-rust px-8 py-14 text-center text-paper sm:px-16">
          <div className="absolute -left-10 -top-10 h-40 w-40 rounded-full bg-sand/25" aria-hidden="true" />
          <div className="absolute -bottom-12 -right-8 h-48 w-48 rounded-full bg-powder/25" aria-hidden="true" />
          <h2 className="relative font-display text-3xl font-semibold text-paper sm:text-4xl">Have something to say?</h2>
          <p className="relative mx-auto mt-3 max-w-lg text-powder-light">Create a free account, write in a distraction-free editor and publish when you're ready.</p>
          <Link to={user ? '/dashboard/new' : '/signup'} className="btn relative mt-7 bg-sand text-ink hover:bg-sand-light">{user ? 'Open the editor' : 'Join as an author'}</Link>
        </Reveal>
      </section>
    </>
  );
}
