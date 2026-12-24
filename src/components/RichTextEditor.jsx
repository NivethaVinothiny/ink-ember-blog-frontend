import { useEffect, useRef, useState } from 'react';
import { API_URL, errorMessage, uploadImage } from '../lib/api';
import { useToast } from '../context/ToastContext';
import { Modal } from './ui';

const exec = (cmd, val) => document.execCommand(cmd, false, val);

export default function RichTextEditor({ value, onChange, error }) {
  const ref = useRef(null);
  const saved = useRef(null);
  const fileRef = useRef(null);
  const toast = useToast();
  const [linkOpen, setLinkOpen] = useState(false);
  const [url, setUrl] = useState('https://');

  useEffect(() => {
    if (ref.current && ref.current.innerHTML !== (value || '')) ref.current.innerHTML = value || '';
  }, [value]);

  const emit = () => onChange(ref.current.innerHTML === '<br>' ? '' : ref.current.innerHTML);
  const saveRange = () => { const s = window.getSelection(); if (s.rangeCount && ref.current.contains(s.anchorNode)) saved.current = s.getRangeAt(0).cloneRange(); };
  const restoreRange = () => { ref.current.focus(); if (saved.current) { const s = window.getSelection(); s.removeAllRanges(); s.addRange(saved.current); } };
  const run = (cmd, val) => { ref.current.focus(); exec(cmd, val); emit(); };

  const insertLink = (e) => {
    e.preventDefault();
    if (!/^(https?:\/\/|mailto:)/i.test(url)) return toast('Link must start with http://, https:// or mailto:', 'error');
    restoreRange(); exec('createLink', url); emit(); setLinkOpen(false); setUrl('https://');
  };
  const pickImage = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const path = await uploadImage(file);
      restoreRange(); exec('insertImage', `${API_URL}${path}`); emit();
    } catch (err) { toast(errorMessage(err), 'error'); }
  };

  const Btn = ({ label, title, onClick, className = '' }) => (
    <button type="button" title={title || label} aria-label={title || label} onMouseDown={(e) => e.preventDefault()} onClick={onClick} className={`rounded-lg px-2.5 py-1.5 text-sm font-semibold text-ink-soft transition hover:bg-powder-50 hover:text-rust active:scale-95 ${className}`}>{label}</button>
  );

  return (
    <div className={`overflow-hidden rounded-xl border bg-white transition focus-within:border-rust focus-within:ring-2 focus-within:ring-rust/20 ${error ? 'border-red-600' : 'border-powder-dark/40'}`}>
      <div className="flex flex-wrap items-center gap-0.5 border-b border-powder/40 bg-paper px-2 py-1.5" role="toolbar" aria-label="Formatting">
        <Btn label="H2" title="Heading" onClick={() => run('formatBlock', '<h2>')} />
        <Btn label="H3" title="Subheading" onClick={() => run('formatBlock', '<h3>')} />
        <Btn label="¶" title="Paragraph" onClick={() => run('formatBlock', '<p>')} />
        <span className="mx-1 h-5 w-px bg-powder" />
        <Btn label="B" title="Bold" className="font-bold" onClick={() => run('bold')} />
        <Btn label="I" title="Italic" className="italic" onClick={() => run('italic')} />
        <Btn label="U" title="Underline" className="underline" onClick={() => run('underline')} />
        <span className="mx-1 h-5 w-px bg-powder" />
        <Btn label="❝" title="Quote" onClick={() => run('formatBlock', '<blockquote>')} />
        <Btn label="• List" title="Bulleted list" onClick={() => run('insertUnorderedList')} />
        <Btn label="1. List" title="Numbered list" onClick={() => run('insertOrderedList')} />
        <span className="mx-1 h-5 w-px bg-powder" />
        <Btn label="Link" onClick={() => { saveRange(); setLinkOpen(true); }} />
        <Btn label="Image" onClick={() => { saveRange(); fileRef.current.click(); }} />
        <Btn label="Clear" title="Clear formatting" onClick={() => { run('removeFormat'); run('formatBlock', '<p>'); }} />
        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/gif,image/webp" className="hidden" onChange={pickImage} />
      </div>
      <div
        ref={ref}
        className="editor-surface prose-article no-dropcap px-5 py-4"
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        aria-label="Article content"
        data-placeholder="Start writing your story…"
        onInput={emit}
        onBlur={emit}
        onPaste={(e) => { e.preventDefault(); exec('insertText', e.clipboardData.getData('text/plain')); }}
      />
      <Modal open={linkOpen} onClose={() => setLinkOpen(false)} title="Insert link">
        <form onSubmit={insertLink} className="space-y-4">
          <input className="input" autoFocus value={url} onChange={(e) => setUrl(e.target.value)} aria-label="Link address" />
          <div className="flex justify-end gap-2"><button type="button" className="btn-ghost" onClick={() => setLinkOpen(false)}>Cancel</button><button className="btn-primary">Add link</button></div>
        </form>
      </Modal>
    </div>
  );
}
