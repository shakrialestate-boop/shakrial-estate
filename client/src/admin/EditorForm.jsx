import { useEffect, useMemo, useRef, useState } from 'react';
import Button from '../components/ui/Button.jsx';
import Kbd, { modKey } from '../components/ui/Kbd.jsx';
import { cx } from '../lib/cx.js';
import FormField from './fields/FormField.jsx';
import { getPath, initialValues, setPath } from './formState.js';
import { useAuth } from './AdminApp.jsx';
import { tone } from './ui.jsx';

const markers = ['blue', 'green', 'yellow', 'red'];

/** publicIds already saved, so removing them is left to the server on save. */
function savedIds(value, found = new Set()) {
  if (Array.isArray(value)) value.forEach((v) => savedIds(v, found));
  else if (value && typeof value === 'object') {
    if (value.publicId) found.add(value.publicId);
    Object.values(value).forEach((v) => savedIds(v, found));
  }
  return found;
}

/** Shared admin form: sections of fields, Ctrl/⌘+S to save, toast on success. */
export default function EditorForm({ sections, source, onSave, submitLabel = 'Save', footer, initialStatus = 'idle', successMessage = 'Saved' }) {
  const { toast } = useAuth();
  const allFields = sections.flatMap((s) => s.fields);
  const [values, setValues] = useState(() => initialValues(allFields, source));
  const [issues, setIssues] = useState([]);
  const [status, setStatus] = useState({ type: initialStatus });
  const form = useRef(null);
  const saved = useMemo(() => savedIds(source), [source]);

  useEffect(() => {
    const onKey = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 's') {
        event.preventDefault();
        form.current?.requestSubmit();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const submit = async (event) => {
    event.preventDefault();
    if (status.type === 'saving') return;
    setStatus({ type: 'saving' });
    setIssues([]);
    try {
      await onSave(values);
      setStatus({ type: 'saved' });
      toast({ message: successMessage, color: 'green', duration: 2500 });
    } catch (error) {
      setIssues(error.issues ?? []);
      setStatus({ type: 'error', message: error.message });
    }
  };

  return (
    <form ref={form} onSubmit={submit} noValidate className="space-y-6">
      {sections.map((section, i) => (
        <fieldset key={section.title ?? 'main'} className="space-y-5 border bg-white p-card">
          {section.title && (
            <legend className="float-left mb-2 flex w-full items-center gap-2 text-title">
              <span className={cx('size-2', tone(markers[i % markers.length]).bar)} aria-hidden="true" />
              {section.title}
            </legend>
          )}
          {section.fields.map((field) => (
            <FormField key={field.name} field={field} value={getPath(values, field.name)} issues={issues} saved={saved}
              onChange={(v) => setValues((current) => setPath(current, field.name, v))} />
          ))}
        </fieldset>
      ))}
      <div className="sticky bottom-0 z-sticky flex flex-wrap items-center gap-3 border bg-white p-4 shadow-raised">
        <Button type="submit" disabled={status.type === 'saving'}>
          {status.type === 'saving' ? 'Saving…' : submitLabel}
          <Kbd dark className="ml-1">{modKey}+S</Kbd>
        </Button>
        {footer}
        <p role="status" className={status.type === 'error' ? 'text-small text-pop-red' : 'text-small text-pop-green'}>
          {status.type === 'saved' && 'Saved.'}
          {status.type === 'error' && status.message}
        </p>
      </div>
    </form>
  );
}
