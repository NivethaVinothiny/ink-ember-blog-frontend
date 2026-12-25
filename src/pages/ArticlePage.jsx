import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, errorMessage, fmtDate } from '../lib/api';
import { useAsync, useDocumentTitle } from '../lib/hooks';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Alert, ArticleCard, Avatar, ConfirmModal, Cover, ErrorState, Icon, Reveal, Skeleton, Spinner } from '../components/ui';

function ReadingProgress() {
  const [p, setP] = useState(0);
  useEffect(() => {
    const on = () => {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      setP(max > 0 ? Math.min(1, h.scrollTop / max) : 0);
    };
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  return <div className="fixed left-0 top-0 z-[60] h-1 origin-left bg-rust" style={{ transform: `scaleX(${p})`, width: '100%' }} aria-hidden="true" />;
}

function Comments({ slug }) {
  const { user, isAdmin } = useAuth();
  const toast = useToast();
  const { data, loading, error, reload } = useAsync(() => api.get(`/articles/${slug}/comments`).then((r) => r.data.data), [slug]);
  const [body, setBody] = useState('');
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setFormError('');
    try {
      await api.post(`/articles/${slug}/comments`, { body });
      setBody(''); toast('Comment posted'); reload();
    } catch (err) { setFormError(errorMessage(err)); } finally { setBusy(false); }
  };
  const remove = async (id) => {
    try { await api.delete(`/comments/${id}`); toast('Comment deleted'); reload(); } catch (err) { toast(errorMessage(err), 'error'); }
  };

  return (
    <section aria-labelledby="comments-h" className="mt-16">
      <h2 id="comments-h" className="text-2xl font-semibold">Discussion {data && <span className="text-ink-soft">({data.length})</span>}</h2>
      {user ? (
        <form onSubmit={submit} className="mt-5 space-y-3">
          <label htmlFor="comment" className="sr-only">Add a comment</label>
          <textarea id="comment" className="input min-h-[110px]" maxLength={1000} placeholder="Share your thoughts…" value={body} onChange={(e) => setBody(e.target.value)} required />
          {formError && <Alert>{formError}</Alert>}
          <div className="flex items-center justify-between"><span className="text-xs text-ink-soft">{body.length}/1000</span><button className="btn-primary" disabled={busy || !body.trim()}>{busy ? 'Posting…' : 'Post comment'}</button></div>
        </form>
      ) : (
        <p className="mt-5 rounded-xl bg-powder-50 p-4 text-sm"><Link to="/login" state={{ from: `/articles/${slug}` }} className="font-semibold text-rust underline">Sign in</Link> to join the conversation.</p>
      )}
      <div className="mt-8 space-y-5">
        {error ? <ErrorState message={error} onRetry={reload} /> : loading ? <Skeleton className="h-20" /> : data.length === 0 ? <p className="text-sm text-ink-soft">No comments yet. Start the conversation.</p> : data.map((c) => (
          <article key={c._id} className="flex gap-3 animate-fade-in">
            <Avatar user={c.author} size={40} />
            <div className="flex-1 rounded-xl2 bg-white p-4 shadow-card">
              <div className="flex items-center justify-between gap-2 text-xs text-ink-soft"><span className="font-semibold text-ink">{c.author?.name}</span><span>{fmtDate(c.createdAt)}</span></div>
              <p className="mt-1 whitespace-pre-wrap break-words text-sm">{c.body}</p>
              {(isAdmin || user?._id === c.author?._id) && <button onClick={() => remove(c._id)} className="mt-2 text-xs font-medium text-red-700 hover:underline">Delete</button>}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export default function ArticlePage() {
  const { slug } = useParams();
  const { user, isAdmin } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const { data: article, loading, error, reload } = useAsync(() => api.get(`/articles/${slug}`).then((r) => r.data.data), [slug]);
  const related = useAsync(() => api.get(`/articles/${slug}/related`).then((r) => r.data.data).catch(() => []), [slug]);
  const [state, setState] = useState({ liked: false, likes: 0, bookmarked: false });
  const [confirm, setConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  useDocumentTitle(article?.title);

  useEffect(() => {
    if (article) setState({ liked: article.liked, likes: article.likesCount, bookmarked: article.bookmarked });
  }, [article]);

  const needLogin = () => { toast('Please sign in first', 'error'); navigate('/login', { state: { from: `/articles/${slug}` } }); };
  const like = async () => {
    if (!user) return needLogin();
    try { const { data } = await api.post(`/articles/${article._id}/like`); setState((s) => ({ ...s, liked: data.liked, likes: data.likesCount })); } catch (e) { toast(errorMessage(e), 'error'); }
  };
  const bookmark = async () => {
    if (!user) return needLogin();
    try { const { data } = await api.post(`/articles/${article._id}/bookmark`); setState((s) => ({ ...s, bookmarked: data.bookmarked })); toast(data.bookmarked ? 'Saved to bookmarks' : 'Removed from bookmarks'); } catch (e) { toast(errorMessage(e), 'error'); }
  };
  const del = async () => {
    setDeleting(true);
    try { await api.delete(`/articles/${article._id}`); toast('Article deleted'); navigate('/dashboard'); } catch (e) { toast(errorMessage(e), 'error'); setDeleting(false); setConfirm(false); }
  };
  const share = async () => {
    try { await navigator.clipboard.writeText(window.location.href); toast('Link copied'); } catch { toast('Copy the address from your browser bar', 'error'); }
  };

  if (error) return <div className="container-x py-16"><ErrorState message={error} onRetry={reload} /><p className="mt-6 text-center"><Link to="/articles" className="btn-primary">Back to articles</Link></p></div>;
  if (loading) return <div className="container-x max-w-3xl py-14"><Skeleton className="h-4 w-24" /><Skeleton className="mt-4 h-12 w-full" /><Skeleton className="mt-3 h-12 w-2/3" /><Skeleton className="mt-8 aspect-[16/9]" /><div className="mt-8 flex justify-center text-rust"><Spinner className="h-6 w-6" /></div></div>;

  const canManage = user && (isAdmin || user._id === article.author?._id);
  const btn = 'flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition active:scale-95';

  return (
    <article>
      <ReadingProgress />
      <header className="container-x max-w-3xl pb-8 pt-12 text-center">
        {article.status === 'draft' && <div className="mb-6"><Alert type="info">This is a draft – only you can see it. <Link className="font-semibold underline" to={`/dashboard/edit/${article._id}`}>Continue editing</Link></Alert></div>}
        <Link to={`/articles?category=${article.category?.slug}`} className="eyebrow hover:underline">{article.category?.name}</Link>
        <h1 className="mt-4 animate-fade-up text-4xl font-semibold leading-tight sm:text-6xl">{article.title}</h1>
        {article.excerpt && <p className="mt-5 text-lg text-ink-soft">{article.excerpt}</p>}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-sm text-ink-soft">
          <Link to={`/authors/${article.author?._id}`} className="flex items-center gap-2 font-semibold text-ink hover:text-rust"><Avatar user={article.author} size={32} />{article.author?.name}</Link>
          <span>·</span><span>{fmtDate(article.publishedAt || article.createdAt)}</span>
          <span>·</span><span className="flex items-center gap-1"><Icon name="clock" className="h-4 w-4" />{article.readingTime} min read</span>
          <span>·</span><span className="flex items-center gap-1"><Icon name="eye" className="h-4 w-4" />{article.views}</span>
        </div>
      </header>

      <div className="container-x max-w-5xl"><Cover article={article} zoom={false} priority alt={article.title} sizes="(min-width: 1024px) 64rem, 100vw" className="aspect-[16/8] rounded-xl2 shadow-card" /></div>

      <div className="container-x max-w-3xl pt-10">
        <div className="mb-8 flex flex-wrap items-center gap-2 border-y border-powder/50 py-3">
          <button onClick={like} aria-pressed={state.liked} className={`${btn} ${state.liked ? 'border-rust bg-rust text-paper' : 'border-powder-dark/40 bg-white text-ink hover:border-rust hover:text-rust'}`}><Icon name="heart" className="h-4 w-4" filled={state.liked} />{state.likes}</button>
          <button onClick={bookmark} aria-pressed={state.bookmarked} className={`${btn} ${state.bookmarked ? 'border-sand-dark bg-sand text-ink' : 'border-powder-dark/40 bg-white text-ink hover:border-rust hover:text-rust'}`}><Icon name="bookmark" className="h-4 w-4" filled={state.bookmarked} />{state.bookmarked ? 'Saved' : 'Save'}</button>
          <button onClick={share} className={`${btn} border-powder-dark/40 bg-white text-ink hover:border-rust hover:text-rust`}>Share</button>
          {canManage && (<span className="ml-auto flex gap-2">
            <Link to={`/dashboard/edit/${article._id}`} className={`${btn} border-powder-dark/40 bg-white hover:border-rust hover:text-rust`}><Icon name="edit" className="h-4 w-4" />Edit</Link>
            <button onClick={() => setConfirm(true)} className={`${btn} border-red-200 bg-white text-red-700 hover:bg-red-50`}><Icon name="trash" className="h-4 w-4" />Delete</button>
          </span>)}
        </div>

        <div className="prose-article" dangerouslySetInnerHTML={{ __html: article.content }} />

        {article.tags?.length > 0 && <div className="mt-10 flex flex-wrap gap-2">{article.tags.map((t) => <Link key={t} to={`/articles?tag=${encodeURIComponent(t)}`} className="chip transition hover:bg-sand-light hover:text-rust">#{t}</Link>)}</div>}

        <aside className="card mt-12 flex items-start gap-4 p-6" aria-label="About the author">
          <Avatar user={article.author} size={64} />
          <div><p className="eyebrow">Written by</p><Link to={`/authors/${article.author?._id}`} className="font-display text-xl font-semibold hover:text-rust">{article.author?.name}</Link><p className="mt-1 text-sm text-ink-soft">{article.author?.bio || 'Contributor at Ink & Ember.'}</p></div>
        </aside>

        {article.status === 'published' && <Comments slug={article.slug} />}
      </div>

      {related.data?.length > 0 && (
        <section className="container-x mt-20" aria-labelledby="related-h">
          <h2 id="related-h" className="mb-6 text-3xl font-semibold">Keep reading</h2>
          <div className="grid gap-6 md:grid-cols-3">{related.data.map((a, i) => <Reveal key={a._id} delay={i * 90}><ArticleCard a={a} /></Reveal>)}</div>
        </section>
      )}
      <ConfirmModal open={confirm} busy={deleting} title="Delete this article?" message="This permanently removes the article and its comments. This cannot be undone." onConfirm={del} onClose={() => setConfirm(false)} />
    </article>
  );
}
