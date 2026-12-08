import { useId, useState } from 'react';
import { ArrowLeft, ArrowRight, FileText, Plus, Trash2, Upload } from 'lucide-react';
import Button from '../../components/ui/Button.jsx';
import Icon from '../../components/ui/Icon.jsx';
import { cx } from '../../lib/cx.js';
import { discardUpload, uploadFile } from './Uploader.js';
import { emptyValue } from '../formState.js';

const inputClass = 'h-control w-full rounded-pill border border-border-strong bg-white px-6 text-body text-text aria-[invalid=true]:border-error';
const areaClass = 'w-full rounded-multi border border-border-strong bg-white px-6 py-4 text-body text-text aria-[invalid=true]:border-error';

function Frame({ id, label, help, errors, required, children }) {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-label">
        {label}{required && <span className="text-error"> *</span>}
      </label>
      {children}
      {help && <p id={`${id}-help`} className="text-small text-muted">{help}</p>}
      {errors.map((message) => <p key={message} className="text-small text-error">{message}</p>)}
    </div>
  );
}

function UploadButton({ label, accept, multiple, disabled, onFiles, busy }) {
  const id = useId();
  return (
    <label htmlFor={id} className={cx('inline-flex min-h-control-sm cursor-pointer items-center gap-2 rounded-pill border border-text px-5 text-small font-medium', (disabled || busy) && 'pointer-events-none opacity-50')}>
      <Icon as={Upload} />{busy ? 'Uploading…' : label}
      <input id={id} type="file" accept={accept} multiple={multiple} disabled={disabled || busy} className="sr-only"
        onChange={(e) => { onFiles([...e.target.files]); e.target.value = ''; }} />
    </label>
  );
}

function useUploads(kind, setError) {
  const [busy, setBusy] = useState(false);
  const run = async (files) => {
    setBusy(true);
    setError('');
    const done = [];
    try {
      for (const file of files) done.push(await uploadFile(file, kind));
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
    return done;
  };
  return [busy, run];
}

function ImagesInput({ field, value, onChange, saved }) {
  const [error, setError] = useState('');
  const [busy, upload] = useUploads('image', setError);
  const left = field.max - value.length;
  const remove = (index) => {
    const asset = value[index];
    if (!saved.has(asset.publicId)) discardUpload(asset);
    onChange(value.filter((_, i) => i !== index));
  };
  const move = (index, step) => {
    const next = [...value];
    [next[index], next[index + step]] = [next[index + step], next[index]];
    onChange(next);
  };
  return (
    <div className="space-y-3">
      {value.length > 0 && (
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {value.map((photo, i) => (
            <li key={photo.url} className="space-y-2 rounded-image bg-surface p-2">
              <img src={photo.url} alt="" className="aspect-property w-full rounded-image object-cover" />
              <div className="flex justify-between gap-1">
                <button type="button" aria-label="Move left" disabled={i === 0} onClick={() => move(i, -1)} className="flex size-control-sm items-center justify-center rounded-pill bg-white disabled:opacity-50"><Icon as={ArrowLeft} /></button>
                <button type="button" aria-label="Remove photo" onClick={() => remove(i)} className="flex size-control-sm items-center justify-center rounded-pill bg-white text-error"><Icon as={Trash2} /></button>
                <button type="button" aria-label="Move right" disabled={i === value.length - 1} onClick={() => move(i, 1)} className="flex size-control-sm items-center justify-center rounded-pill bg-white disabled:opacity-50"><Icon as={ArrowRight} /></button>
              </div>
              {i === 0 && <p className="text-center text-small text-muted">Cover</p>}
            </li>
          ))}
        </ul>
      )}
      <UploadButton label={`Add photos (${left} left)`} accept="image/*" multiple disabled={left <= 0} busy={busy}
        onFiles={async (files) => onChange([...value, ...(await upload(files.slice(0, left)))])} />
      {error && <p className="text-small text-error">{error}</p>}
    </div>
  );
}

function SingleFileInput({ value, onChange, saved, kind }) {
  const [error, setError] = useState('');
  const [busy, upload] = useUploads(kind, setError);
  const clear = () => {
    if (!saved.has(value.publicId)) discardUpload(value);
    onChange(null);
  };
  return (
    <div className="space-y-3">
      {value && (
        <div className="flex flex-wrap items-center gap-3">
          {kind === 'image'
            ? <img src={value.url} alt="" className="size-fab rounded-image object-cover" />
            : <a href={value.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-blue underline"><Icon as={FileText} />Open current file</a>}
          <Button size="sm" variant="outline" icon={Trash2} onClick={clear}>Remove</Button>
        </div>
      )}
      <UploadButton label={value ? 'Replace' : kind === 'image' ? 'Upload image' : 'Upload PDF'} accept={kind === 'image' ? 'image/*' : 'application/pdf'} busy={busy}
        onFiles={async (files) => {
          const [asset] = await upload(files.slice(0, 1));
          if (!asset) return;
          if (value && !saved.has(value.publicId)) discardUpload(value);
          onChange(asset);
        }} />
      {error && <p className="text-small text-error">{error}</p>}
    </div>
  );
}

function ObjectListInput({ field, value, onChange, issues, path }) {
  const update = (index, key, v) => onChange(value.map((item, i) => (i === index ? { ...item, [key]: v } : item)));
  // New rows use each field's empty value: [] for nested lists, the default option for selects
  const blank = Object.fromEntries(field.fields.map((f) => [f.name, emptyValue(f)]));
  return (
    <div className="space-y-4">
      {value.map((item, index) => (
        <fieldset key={index} className="space-y-4 rounded-card border p-card">
          <legend className="px-2 text-label">{field.itemLabel} {index + 1}</legend>
          {field.fields.map((sub) => (
            <FormField key={sub.name} field={sub} path={`${path}.${index}.${sub.name}`} value={item[sub.name] ?? emptyValue(sub)}
              onChange={(v) => update(index, sub.name, v)} issues={issues} saved={new Set()} />
          ))}
          <Button size="sm" variant="outline" icon={Trash2} onClick={() => onChange(value.filter((_, i) => i !== index))}>Remove</Button>
        </fieldset>
      ))}
      <Button size="sm" variant="outline" icon={Plus} disabled={value.length >= field.max} onClick={() => onChange([...value, blank])}>
        Add {field.itemLabel.toLowerCase()}
      </Button>
    </div>
  );
}

/** One admin form control. path: the name used for error matching. */
export default function FormField({ field, value, onChange, issues = [], saved, path = field.name }) {
  const id = useId();
  const errors = issues.filter((i) => i.path === path || i.path.startsWith(`${path}.`)).map((i) => i.message);
  const invalid = errors.length ? 'true' : undefined;
  const described = field.help ? `${id}-help` : undefined;
  const common = { id, 'aria-invalid': invalid, 'aria-describedby': described };

  if (field.type === 'checkbox') {
    return (
      <label className="flex min-h-control-sm items-center gap-3">
        <input type="checkbox" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} className="size-icon accent-blue" />
        <span className="text-body">{field.label}</span>
      </label>
    );
  }

  let control;
  switch (field.type) {
    case 'textarea':
      control = <textarea {...common} rows={field.rows ?? 5} value={value} onChange={(e) => onChange(e.target.value)} className={areaClass} />;
      break;
    case 'list':
      control = (
        <textarea {...common} rows={Math.min(8, Math.max(3, value.length + 1))} value={value.join('\n')}
          onChange={(e) => onChange(e.target.value.split('\n').slice(0, field.max ?? 50))} className={areaClass} />
      );
      break;
    case 'select':
      control = (
        <select {...common} value={value} onChange={(e) => onChange(e.target.value)} className={inputClass}>
          {field.options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      );
      break;
    case 'number':
      control = <input {...common} type="number" inputMode="numeric" min="0" value={value} onChange={(e) => onChange(e.target.value)} className={inputClass} />;
      break;
    case 'images':
      control = <ImagesInput field={field} value={value} onChange={onChange} saved={saved} />;
      break;
    case 'image':
      control = <SingleFileInput kind="image" value={value} onChange={onChange} saved={saved} />;
      break;
    case 'file':
      control = <SingleFileInput kind="document" value={value} onChange={onChange} saved={saved} />;
      break;
    case 'objectList':
      return (
        <div className="space-y-2">
          <p className="text-label">{field.label}</p>
          {field.help && <p className="text-small text-muted">{field.help}</p>}
          <ObjectListInput field={field} value={value} onChange={onChange} issues={issues} path={path} />
        </div>
      );
    default:
      control = (
        <>
          <input {...common} type={field.type === 'password' ? 'password' : 'text'} autoComplete={field.type === 'password' ? 'new-password' : undefined} value={value} onChange={(e) => onChange(e.target.value)} className={inputClass}
            list={field.suggestions ? `${id}-list` : undefined} />
          {field.suggestions && <datalist id={`${id}-list`}>{field.suggestions.map((s) => <option key={s} value={s} />)}</datalist>}
        </>
      );
  }
  return <Frame id={id} label={field.label} help={field.help} errors={errors} required={field.required}>{control}</Frame>;
}
