import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, assetUrl, errorMessage, fieldErrors, uploadImage } from '../../lib/api';
import { useAsync, useDocumentTitle } from '../../lib/hooks';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import RichTextEditor from '../../components/RichTextEditor';
import { Alert, Avatar, Cover, ErrorState, Field, Spinner } from '../../components/ui';

const EMPTY = { title: '', excerpt: '', category: '', tags: [], coverImage: '', content: '', status: 'draft' };

export default function Editor() {
  const { id } = useParams();
  const editing = !!id;
  useDocumentTitle(editing ? 'Edit article' : 'New article');
  const navigate = useNavigate();
  const toast = useToast();
  const { user } = useAuth();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [tagText, setTagText] = useState('');
  const [tab, setTab] = useState('write');
  const [busy, setBusy] = useState('');
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);

  const cats = useAsync(() => api.get('/categories').then((r) => r.data.data), []);
  const existing = useAsync(() => (editing ? api.get(`/articles/id/${id}`).then((r) => r.data.data) : Promise.resolve(null)), [id]);

  useEffect(() => {
    const a = existing.data;
    if (a) setForm({ title: a.title, excerpt: a.excerpt || '', category: a.category?._id || '', tags: a.tags || [], coverImage: a.coverImage || '', content: a.content, status: a.status });
    else if (!editing) setForm(EMPTY);
  }, [existing.data, editing]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const addTag = (raw) => {
    const t = raw.trim().replace(/^#/, '').toLowerCase();
    if (!t) return;
    if (form.tags.length >= 8) return toast('You can add up to 8 tags', 'error');
    if (!form.tags.includes(t)) setForm((f) => ({ ...f, tags: [...f.tags, t] }));
    setTagText('');
  };
  const onTagKey = (e) => {
    if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addTag(tagText); }
    else if (e.key === 'Backspace' && !tagText && form.tags.length) setForm((f) => ({ ...f, tags: f.tags.slice(0, -1) }));
  };
  const onCover = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploading(true);
    try { const url = await uploadImage(file); setForm((f) => ({ ...f, coverImage: url })); } catch (err) { toast(errorMessage(err), 'error'); } finally { setUploading(false); }
  };

  const save = async (status) => {
    setBusy(status); setErrors({}); setFormError('');
    const payload = { ...form, tags: tagText.trim() ? [...form.tags, tagText.trim().toLowerCase()] : form.tags, status };
    try {
      const { data } = editing ? await api.put(`/articles/${id}`, payload) : await api.post('/articles', payload);
      const a = data.data;
      toast(status === 'published' ? 'Article published' : 'Draft saved');
      if (status === 'published') navigate(`/articles/${a.slug}`);
      else if (!editing) navigate(`/dashboard/edit/${a._id}`, { replace: true });
      else { setForm((f) => ({ ...f, status })); setTagText(''); }
    } catch (err) { setErrors(fieldErrors(err)); setFormError(errorMessage(err)); window.scrollTo({ top: 0, behavior: 'smooth' }); } finally { setBusy(''); }
  };

  if (editing && existing.error) return <ErrorState message={existing.error} onRetry={existing.reload} />;
  if (editing && existing.loading) return <div className="grid min-h-[40vh] place-items-center text-rust"><Spinner className="h-8 w-8" /></div>;

  const published = form.status === 'published';
  const catName = cats.data?.find((c) => c._id === form.category)?.name;
  const inputCls = (k) => `input ${errors[k] ? 'input-error' : ''}`;

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-3xl font-semibold">{editing ? 'Edit article' : 'New article'}</h2>
        <div className="flex gap-1 rounded-full bg-white p-1 shadow-card" role="tablist">
          {[['write', 'Write'], ['preview', 'Preview']].map(([v, l]) => <button key={v} role="tab" aria-selected={tab === v} onClick={() => setTab(v)} className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${tab === v ? 'bg-rust text-paper' : 'text-ink-soft hover:text-rust'}`}>{l}</button>)}
        </div>
      </div>
      {formError && <div className="mb-5"><Alert>{formError}</Alert></div>}

      {tab === 'preview' ? (
        <div className="card animate-fade-in p-6 sm:p-10">
          <p className="eyebrow">{catName || 'Category'}</p>
          <h1 className="mt-3 text-4xl font-semibold sm:text-5xl">{form.title || 'Untitled article'}</h1>
          {form.excerpt && <p className="mt-4 text-lg text-ink-soft">{form.excerpt}</p>}
          <p className="mt-5 flex items-center gap-2 text-sm text-ink-soft"><Avatar user={user} size={28} />{user.name}</p>
          <Cover article={{ ...form, _id: 'preview' }} zoom={false} className="mt-8 aspect-[16/8] rounded-xl2" />
          <div className="prose-article mt-8" dangerouslySetInnerHTML={{ __html: form.content || '<p>Nothing written yet.</p>' }} />
          <p className="mt-6 text-xs text-ink-soft">Preview only – content is sanitised again when saved.</p>
        </div>
      ) : (
        <form onSubmit={(e) => e.preventDefault()} className="space-y-6" noValidate>
          <Field label="Title" htmlFor="title" error={errors.title}><input id="title" className={`${inputCls('title')} !font-display !text-2xl !font-semibold`} maxLength={150} placeholder="A headline worth clicking" value={form.title} onChange={set('title')} /></Field>
          <div className="grid gap-6 sm:grid-cols-2">
            <Field label="Category" htmlFor="cat" error={errors.category}>
              <select id="cat" className={inputCls('category')} value={form.category} onChange={set('category')}>
                <option value="">Choose a category…</option>{cats.data?.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
              </select>
            </Field>
            <Field label="Tags" htmlFor="tags" error={errors.tags} hint="Press Enter or comma to add (max 8)">
              <div className="input flex flex-wrap items-center gap-1.5 !py-1.5">
                {form.tags.map((t) => <span key={t} className="chip gap-1.5 !bg-sand-light">#{t}<button type="button" aria-label={`Remove tag ${t}`} onClick={() => setForm((f) => ({ ...f, tags: f.tags.filter((x) => x !== t) }))} className="font-bold hover:text-rust">×</button></span>)}
                <input id="tags" className="min-w-[6rem] flex-1 bg-transparent py-1 text-sm outline-none" value={tagText} onChange={(e) => setTagText(e.target.value)} onKeyDown={onTagKey} onBlur={() => addTag(tagText)} placeholder={form.tags.length ? '' : 'design, typography'} />
              </div>
            </Field>
          </div>
          <Field label="Excerpt" htmlFor="excerpt" error={errors.excerpt} hint="Optional – a short summary shown on cards. Generated from your text if left blank."><textarea id="excerpt" className={`${inputCls('excerpt')} min-h-[80px]`} maxLength={300} value={form.excerpt} onChange={set('excerpt')} /></Field>

          <Field label="Cover image" error={errors.coverImage}>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              {form.coverImage ? <img src={assetUrl(form.coverImage)} alt="Cover preview" className="h-32 w-full rounded-xl object-cover sm:w-56" /> : <div className="grid h-32 w-full place-items-center rounded-xl border-2 border-dashed border-powder-dark/50 bg-white text-sm text-ink-soft sm:w-56">No cover – a designed one is generated</div>}
              <div className="flex flex-wrap gap-2">
                <button type="button" className="btn-secondary" onClick={() => fileRef.current.click()} disabled={uploading}>{uploading ? 'Uploading…' : form.coverImage ? 'Replace image' : 'Upload image'}</button>
                {form.coverImage && <button type="button" className="btn-ghost" onClick={() => setForm((f) => ({ ...f, coverImage: '' }))}>Remove</button>}
                <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/gif,image/webp" className="hidden" onChange={onCover} />
              </div>
            </div>
            <p className="mt-2 text-xs text-ink-soft">JPEG, PNG, GIF or WebP · up to 3 MB</p>
          </Field>

          <Field label="Content" error={errors.content}><RichTextEditor value={form.content} onChange={(content) => setForm((f) => ({ ...f, content }))} error={errors.content} /></Field>

          <div className="sticky bottom-3 z-10 flex flex-wrap items-center justify-between gap-3 rounded-xl2 bg-white/95 p-3 shadow-lift backdrop-blur-sm">
            <span className="px-2 text-sm text-ink-soft">{published ? 'Currently published' : 'Draft – not visible to readers'}</span>
            <div className="flex flex-wrap gap-2">
              <Link to="/dashboard" className="btn-ghost">Cancel</Link>
              {published ? (
                <>
                  <button type="button" className="btn-outline" disabled={!!busy} onClick={() => save('draft')}>{busy === 'draft' ? 'Saving…' : 'Unpublish'}</button>
                  <button type="button" className="btn-primary" disabled={!!busy} onClick={() => save('published')}>{busy === 'published' ? 'Updating…' : 'Update article'}</button>
                </>
              ) : (
                <>
                  <button type="button" className="btn-secondary" disabled={!!busy} onClick={() => save('draft')}>{busy === 'draft' ? 'Saving…' : 'Save draft'}</button>
                  <button type="button" className="btn-primary" disabled={!!busy} onClick={() => save('published')}>{busy === 'published' ? 'Publishing…' : 'Publish'}</button>
                </>
              )}
            </div>
          </div>
        </form>
      )}
    </div>
  );
}
