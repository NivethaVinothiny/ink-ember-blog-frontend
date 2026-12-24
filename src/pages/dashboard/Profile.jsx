import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, errorMessage, fieldErrors, uploadImage } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Alert, Avatar, Field } from '../../components/ui';

export default function Profile() {
  const { user, setUser } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({ name: user.name, bio: user.bio || '', avatar: user.avatar || '' });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef(null);
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' });
  const [pwErrors, setPwErrors] = useState({});
  const [pwBusy, setPwBusy] = useState(false);

  const saveProfile = async (e) => {
    e.preventDefault(); setBusy(true); setErrors({});
    try { const { data } = await api.patch('/auth/me', form); setUser(data.user); toast('Profile updated'); } catch (err) { setErrors({ ...fieldErrors(err), form: errorMessage(err) }); } finally { setBusy(false); }
  };
  const onAvatar = async (e) => {
    const file = e.target.files?.[0]; e.target.value = '';
    if (!file) return;
    setUploading(true);
    try { const url = await uploadImage(file); setForm((f) => ({ ...f, avatar: url })); } catch (err) { toast(errorMessage(err), 'error'); } finally { setUploading(false); }
  };
  const savePassword = async (e) => {
    e.preventDefault(); setPwBusy(true); setPwErrors({});
    try { await api.patch('/auth/password', pw); toast('Password changed'); setPw({ currentPassword: '', newPassword: '' }); } catch (err) { setPwErrors({ ...fieldErrors(err), form: errorMessage(err) }); } finally { setPwBusy(false); }
  };

  return (
    <div className="space-y-8">
      <form onSubmit={saveProfile} className="card space-y-5 p-6 sm:p-8">
        <div className="flex items-center justify-between"><h2 className="text-2xl font-semibold">Author profile</h2><Link to={`/authors/${user._id}`} className="text-sm font-semibold text-rust hover:underline">View public profile</Link></div>
        {errors.form && !errors.name && !errors.bio && !errors.avatar && <Alert>{errors.form}</Alert>}
        <div className="flex items-center gap-4">
          <Avatar user={form} size={72} />
          <div className="flex gap-2"><button type="button" className="btn-secondary" onClick={() => fileRef.current.click()} disabled={uploading}>{uploading ? 'Uploading…' : 'Change photo'}</button>{form.avatar && <button type="button" className="btn-ghost" onClick={() => setForm({ ...form, avatar: '' })}>Remove</button>}</div>
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/gif,image/webp" className="hidden" onChange={onAvatar} />
        </div>
        <Field label="Name" htmlFor="p-name" error={errors.name}><input id="p-name" className={`input ${errors.name ? 'input-error' : ''}`} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
        <Field label="Email" htmlFor="p-email" hint="Email cannot be changed."><input id="p-email" className="input bg-powder-50" value={user.email} disabled /></Field>
        <Field label="Bio" htmlFor="p-bio" error={errors.bio} hint={`${form.bio.length}/400 – shown on your articles and author page`}><textarea id="p-bio" className="input min-h-[100px]" maxLength={400} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} /></Field>
        <button className="btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save profile'}</button>
      </form>

      <form onSubmit={savePassword} className="card space-y-5 p-6 sm:p-8">
        <h2 className="text-2xl font-semibold">Change password</h2>
        {pwErrors.form && !pwErrors.currentPassword && !pwErrors.newPassword && <Alert>{pwErrors.form}</Alert>}
        <Field label="Current password" htmlFor="pw-cur" error={pwErrors.currentPassword}><input id="pw-cur" type="password" autoComplete="current-password" className={`input ${pwErrors.currentPassword ? 'input-error' : ''}`} value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} required /></Field>
        <Field label="New password" htmlFor="pw-new" error={pwErrors.newPassword} hint="At least 8 characters, with a letter and a number."><input id="pw-new" type="password" autoComplete="new-password" className={`input ${pwErrors.newPassword ? 'input-error' : ''}`} value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} required /></Field>
        <button className="btn-outline" disabled={pwBusy}>{pwBusy ? 'Updating…' : 'Update password'}</button>
      </form>
    </div>
  );
}
