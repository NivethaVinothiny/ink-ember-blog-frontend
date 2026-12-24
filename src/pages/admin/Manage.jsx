import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api, errorMessage, fieldErrors, fmtDate } from '../../lib/api';
import { useAsync, useDebounced } from '../../lib/hooks';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Alert, ConfirmModal, EmptyState, ErrorState, Field, Icon, Modal, Pagination, Skeleton } from '../../components/ui';

/* ---- shared helpers ---- */
function usePagedList(path, extra = {}) {
  const [params, setParams] = useSearchParams();
  const page = parseInt(params.get('page'), 10) || 1;
  const key = JSON.stringify(extra);
  const res = useAsync(() => api.get(path, { params: { page, limit: 12, ...extra } }).then((r) => r.data), [path, page, key]);
  return { ...res, page, setPage: (p) => setParams(p > 1 ? { page: p } : {}) };
}
const Table = ({ head, children }) => (
  <div className="card overflow-x-auto"><table className="w-full min-w-[640px] text-left"><thead className="border-b border-powder/50 bg-paper/60"><tr>{head.map((h) => <th key={h} className="th">{h}</th>)}</tr></thead><tbody className="divide-y divide-powder/30">{children}</tbody></table></div>
);
const Loading = () => <div className="space-y-2">{[...Array(6)].map((_, i) => <Skeleton key={i} className="h-12" />)}</div>;
const Title = ({ children, sub }) => <div className="mb-5"><h2 className="text-3xl font-semibold">{children}</h2>{sub && <p className="mt-1 text-sm text-ink-soft">{sub}</p>}</div>;
const Search = ({ value, onChange, placeholder }) => <div className="relative mb-4 max-w-sm"><Icon name="search" className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" /><input className="input !rounded-full !pl-10" type="search" placeholder={placeholder} aria-label={placeholder} value={value} onChange={(e) => onChange(e.target.value)} /></div>;
const IconBtn = ({ label, danger, ...p }) => <button aria-label={label} title={label} className={`rounded-lg p-2 transition active:scale-90 ${danger ? 'text-red-700 hover:bg-red-50' : 'text-ink-soft hover:bg-powder-50 hover:text-rust'}`} {...p} />;

function useDelete(path, reload, noun) {
  const toast = useToast();
  const [target, setTarget] = useState(null);
  const [busy, setBusy] = useState(false);
  const confirm = async () => {
    setBusy(true);
    try { await api.delete(`${path}/${target._id}`); toast(`${noun} deleted`); setTarget(null); reload(); } catch (e) { toast(errorMessage(e), 'error'); setTarget(null); } finally { setBusy(false); }
  };
  return { target, setTarget, busy, confirm };
}

/* ---- Users ---- */
export function AdminUsers() {
  const { user: me } = useAuth();
  const toast = useToast();
  const [q, setQ] = useState('');
  const dq = useDebounced(q);
  const { data, loading, error, reload, setPage } = usePagedList('/admin/users', { q: dq });
  const del = useDelete('/admin/users', reload, 'User');
  const patch = async (u, body, msg) => { try { await api.patch(`/admin/users/${u._id}`, body); toast(msg); reload(); } catch (e) { toast(errorMessage(e), 'error'); } };
  return (
    <div>
      <Title sub="Promote authors to admin, or disable accounts that break the rules.">Users</Title>
      <Search value={q} onChange={setQ} placeholder="Search name or email…" />
      {error ? <ErrorState message={error} onRetry={reload} /> : loading ? <Loading /> : data.data.length === 0 ? <EmptyState title="No users found" /> : (
        <Table head={['User', 'Role', 'Status', 'Articles', 'Joined', '']}>
          {data.data.map((u) => { const self = u._id === me._id; return (
            <tr key={u._id} className="animate-fade-in">
              <td className="td"><p className="font-medium">{u.name}{self && <span className="ml-2 text-xs text-ink-soft">(you)</span>}</p><p className="text-xs text-ink-soft">{u.email}</p></td>
              <td className="td"><select aria-label={`Role for ${u.name}`} disabled={self} value={u.role} onChange={(e) => patch(u, { role: e.target.value }, 'Role updated')} className="input !w-auto !rounded-full !py-1.5"><option value="user">User</option><option value="admin">Admin</option></select></td>
              <td className="td"><button disabled={self} onClick={() => patch(u, { active: !u.active }, u.active ? 'User disabled' : 'User enabled')} className={`rounded-full px-3 py-1 text-xs font-semibold transition disabled:opacity-50 ${u.active ? 'bg-powder-light text-ink hover:bg-powder' : 'bg-red-100 text-red-800 hover:bg-red-200'}`}>{u.active ? 'Active' : 'Disabled'}</button></td>
              <td className="td">{u.articleCount}</td><td className="td text-ink-soft">{fmtDate(u.createdAt)}</td>
              <td className="td text-right"><IconBtn label={`Delete ${u.name}`} danger disabled={self} onClick={() => del.setTarget(u)}><Icon name="trash" className="h-4 w-4" /></IconBtn></td>
            </tr>); })}
        </Table>
      )}
      {data && <Pagination pagination={data.pagination} onPage={setPage} />}
      <ConfirmModal open={!!del.target} busy={del.busy} title="Delete user?" message={`${del.target?.name} and all of their articles and comments will be permanently removed.`} onConfirm={del.confirm} onClose={() => del.setTarget(null)} />
    </div>
  );
}

/* ---- Articles ---- */
export function AdminArticles() {
  const toast = useToast();
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const dq = useDebounced(q);
  const { data, loading, error, reload, setPage } = usePagedList('/admin/articles', { q: dq, status });
  const del = useDelete('/articles', reload, 'Article');
  useEffect(() => {
    setPage(1);
    // reset to the first page whenever a filter changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dq, status]);
  const patch = async (a, body, msg) => { try { await api.patch(`/admin/articles/${a._id}`, body); toast(msg); reload(); } catch (e) { toast(errorMessage(e), 'error'); } };
  return (
    <div>
      <Title sub="Feature standout stories, unpublish, or remove inappropriate content.">Articles</Title>
      <div className="mb-4 flex flex-wrap gap-3"><Search value={q} onChange={setQ} placeholder="Search by title…" />
        <select aria-label="Filter by status" value={status} onChange={(e) => setStatus(e.target.value)} className="input mb-4 !w-auto !rounded-full"><option value="">All statuses</option><option value="published">Published</option><option value="draft">Drafts</option></select></div>
      {error ? <ErrorState message={error} onRetry={reload} /> : loading ? <Loading /> : data.data.length === 0 ? <EmptyState title="No articles found" /> : (
        <Table head={['Title', 'Author', 'Status', 'Featured', 'Stats', '']}>
          {data.data.map((a) => (
            <tr key={a._id} className="animate-fade-in">
              <td className="td max-w-[16rem]"><Link to={`/articles/${a.slug}`} className="block truncate font-medium hover:text-rust">{a.title}</Link><p className="text-xs text-ink-soft">{a.category?.name} · {fmtDate(a.createdAt)}</p></td>
              <td className="td text-ink-soft">{a.author?.name}</td>
              <td className="td"><span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${a.status === 'published' ? 'bg-powder-light' : 'bg-sand-light text-rust'}`}>{a.status}</span></td>
              <td className="td"><IconBtn label={a.featured ? 'Remove from featured' : 'Feature article'} onClick={() => patch(a, { featured: !a.featured }, a.featured ? 'Removed from featured' : 'Article featured')} disabled={a.status !== 'published'}><Icon name="star" className={`h-5 w-5 ${a.featured ? 'text-sand-dark' : ''}`} filled={a.featured} /></IconBtn></td>
              <td className="td text-xs text-ink-soft">{a.views} views · {a.likesCount} likes</td>
              <td className="td whitespace-nowrap text-right">
                <button className="btn-ghost !px-3 !py-1.5" onClick={() => patch(a, { status: a.status === 'published' ? 'draft' : 'published', ...(a.status === 'published' ? { featured: false } : {}) }, a.status === 'published' ? 'Article unpublished' : 'Article published')}>{a.status === 'published' ? 'Unpublish' : 'Publish'}</button>
                <IconBtn label={`Delete ${a.title}`} danger onClick={() => del.setTarget(a)}><Icon name="trash" className="h-4 w-4" /></IconBtn>
              </td>
            </tr>
          ))}
        </Table>
      )}
      {data && <Pagination pagination={data.pagination} onPage={setPage} />}
      <ConfirmModal open={!!del.target} busy={del.busy} title="Delete article?" message={`“${del.target?.title}” and its comments will be permanently removed.`} onConfirm={del.confirm} onClose={() => del.setTarget(null)} />
    </div>
  );
}

/* ---- Categories ---- */
export function AdminCategories() {
  const toast = useToast();
  const { data, loading, error, reload } = useAsync(() => api.get('/categories').then((r) => r.data.data), []);
  const [editing, setEditing] = useState(null); // {} for new, category for edit
  const [form, setForm] = useState({ name: '', description: '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const del = useDelete('/categories', reload, 'Category');

  const open = (c) => { setEditing(c); setForm({ name: c.name || '', description: c.description || '' }); setErrors({}); };
  const save = async (e) => {
    e.preventDefault(); setBusy(true); setErrors({});
    try {
      if (editing._id) await api.put(`/categories/${editing._id}`, form); else await api.post('/categories', form);
      toast(editing._id ? 'Category updated' : 'Category created'); setEditing(null); reload();
    } catch (err) { setErrors({ ...fieldErrors(err), form: errorMessage(err) }); } finally { setBusy(false); }
  };
  return (
    <div>
      <div className="flex items-start justify-between gap-3"><Title sub="Categories group articles on the homepage and in search.">Categories</Title><button className="btn-primary" onClick={() => open({})}><Icon name="plus" className="h-4 w-4" />New</button></div>
      {error ? <ErrorState message={error} onRetry={reload} /> : loading ? <Loading /> : data.length === 0 ? <EmptyState title="No categories" text="Authors need a category to publish." action={<button className="btn-primary" onClick={() => open({})}>Add category</button>} /> : (
        <Table head={['Name', 'Slug', 'Articles', '']}>
          {data.map((c) => (
            <tr key={c._id} className="animate-fade-in"><td className="td"><p className="font-medium">{c.name}</p><p className="text-xs text-ink-soft">{c.description}</p></td><td className="td text-ink-soft">{c.slug}</td><td className="td">{c.articleCount}</td>
              <td className="td whitespace-nowrap text-right"><IconBtn label={`Edit ${c.name}`} onClick={() => open(c)}><Icon name="edit" className="h-4 w-4" /></IconBtn><IconBtn label={`Delete ${c.name}`} danger onClick={() => del.setTarget(c)}><Icon name="trash" className="h-4 w-4" /></IconBtn></td></tr>
          ))}
        </Table>
      )}
      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing?._id ? 'Edit category' : 'New category'}>
        <form onSubmit={save} className="space-y-4">
          {errors.form && !errors.name && <Alert>{errors.form}</Alert>}
          <Field label="Name" htmlFor="cat-name" error={errors.name}><input id="cat-name" className={`input ${errors.name ? 'input-error' : ''}`} autoFocus value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
          <Field label="Description" htmlFor="cat-desc" error={errors.description}><textarea id="cat-desc" className="input" maxLength={200} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Field>
          <div className="flex justify-end gap-2"><button type="button" className="btn-ghost" onClick={() => setEditing(null)}>Cancel</button><button className="btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button></div>
        </form>
      </Modal>
      <ConfirmModal open={!!del.target} busy={del.busy} title="Delete category?" message={`Delete “${del.target?.name}”? Categories that still contain articles cannot be deleted.`} onConfirm={del.confirm} onClose={() => del.setTarget(null)} />
    </div>
  );
}

/* ---- Comments ---- */
export function AdminComments() {
  const { data, loading, error, reload, setPage } = usePagedList('/admin/comments');
  const del = useDelete('/comments', reload, 'Comment');
  return (
    <div>
      <Title sub="Remove comments that are abusive, spam or off-topic.">Comment moderation</Title>
      {error ? <ErrorState message={error} onRetry={reload} /> : loading ? <Loading /> : data.data.length === 0 ? <EmptyState title="No comments yet" /> : (
        <div className="space-y-3">{data.data.map((c) => (
          <div key={c._id} className="card flex animate-fade-in items-start gap-4 p-4">
            <div className="min-w-0 flex-1"><p className="text-xs text-ink-soft"><span className="font-semibold text-ink">{c.author?.name || 'Deleted user'}</span> on {c.article ? <Link className="font-medium text-rust hover:underline" to={`/articles/${c.article.slug}`}>{c.article.title}</Link> : 'a removed article'} · {fmtDate(c.createdAt)}</p><p className="mt-1 whitespace-pre-wrap break-words text-sm">{c.body}</p></div>
            <IconBtn label="Delete comment" danger onClick={() => del.setTarget(c)}><Icon name="trash" className="h-4 w-4" /></IconBtn>
          </div>))}</div>
      )}
      {data && <Pagination pagination={data.pagination} onPage={setPage} />}
      <ConfirmModal open={!!del.target} busy={del.busy} title="Delete comment?" message="This comment will be permanently removed." onConfirm={del.confirm} onClose={() => del.setTarget(null)} />
    </div>
  );
}

/* ---- Messages ---- */
export function AdminMessages() {
  const toast = useToast();
  const { data, loading, error, reload, setPage } = usePagedList('/admin/messages');
  const del = useDelete('/admin/messages', reload, 'Message');
  const [open, setOpen] = useState(null);
  const mark = async (m, read) => { try { await api.patch(`/admin/messages/${m._id}`, { read }); reload(); } catch (e) { toast(errorMessage(e), 'error'); } };
  return (
    <div>
      <Title sub="Messages sent through the public contact form.">Inbox</Title>
      {error ? <ErrorState message={error} onRetry={reload} /> : loading ? <Loading /> : data.data.length === 0 ? <EmptyState title="Inbox is empty" /> : (
        <div className="space-y-3">{data.data.map((m) => (
          <div key={m._id} className={`card animate-fade-in p-4 ${m.read ? '' : 'border-l-4 border-rust'}`}>
            <button className="flex w-full items-start justify-between gap-3 text-left" aria-expanded={open === m._id} onClick={() => { setOpen(open === m._id ? null : m._id); if (!m.read) mark(m, true); }}>
              <span className="min-w-0"><span className={`block truncate text-sm ${m.read ? '' : 'font-semibold'}`}>{m.subject || '(no subject)'}</span><span className="block truncate text-xs text-ink-soft">{m.name} · {m.email} · {fmtDate(m.createdAt)}</span></span>
              <Icon name="chevron" className={`h-4 w-4 shrink-0 transition ${open === m._id ? 'rotate-180' : ''}`} />
            </button>
            {open === m._id && <div className="mt-3 animate-fade-in border-t border-powder/40 pt-3"><p className="whitespace-pre-wrap break-words text-sm">{m.message}</p>
              <div className="mt-4 flex flex-wrap gap-2"><a className="btn-primary !py-1.5" href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject || 'Your message'}`)}`}>Reply by email</a><button className="btn-ghost !py-1.5" onClick={() => mark(m, !m.read)}>{m.read ? 'Mark unread' : 'Mark read'}</button><button className="btn-ghost !py-1.5 !text-red-700" onClick={() => del.setTarget(m)}>Delete</button></div></div>}
          </div>))}</div>
      )}
      {data && <Pagination pagination={data.pagination} onPage={setPage} />}
      <ConfirmModal open={!!del.target} busy={del.busy} title="Delete message?" message="This message will be permanently removed." onConfirm={del.confirm} onClose={() => del.setTarget(null)} />
    </div>
  );
}
