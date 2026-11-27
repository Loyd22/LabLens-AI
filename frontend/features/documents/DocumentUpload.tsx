import { FileImage, ScanLine, UploadCloud } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import FocusCorners from '@/components/ui/FocusCorners';

type Props = {
  file: File | null;
  selectFile: (file: File | null) => void;
  progress: string;
  analyze: () => void;
  error: string;
};

function FilePreview({ file }: { file: File }) {
  const preview = useRef<HTMLImageElement>(null);
  const canPreview = file.type === 'image/png' || file.type === 'image/jpeg' || file.type === 'image/jpg'
    || (!file.type && /\.(?:png|jpe?g)$/i.test(file.name));

  useEffect(() => {
    if (!canPreview || !preview.current) return;
    const url = URL.createObjectURL(file);
    preview.current.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file, canPreview]);

  return (
    <div className="file-preview">
      {canPreview ? (
        // eslint-disable-next-line @next/next/no-img-element -- This browser-only preview uses a temporary blob URL.
        <img ref={preview} width={88} height={76} alt="Preview of the selected report" />
      ) : <FileImage aria-hidden="true" />}
    </div>
  );
}

function fileSize(size: number) {
  if (size >= 1024 ** 2) return `${(size / 1024 ** 2).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(size / 1024))} KB`;
}

export default function DocumentUpload({ file, selectFile, progress, analyze, error }: Props) {
  const [dragging, setDragging] = useState(false);
  const field = useRef<HTMLInputElement>(null);
  const fieldId = useId();
  const busy = Boolean(progress);

  return (
    <section className="work-panel upload-panel" aria-labelledby="upload-title">
      <div className="panel-heading">
        <span className="surface-icon"><UploadCloud aria-hidden="true" /></span>
        <div><h3 id="upload-title">Report image</h3><p>Choose a clear, complete image.</p></div>
      </div>
      <div
        className={`upload-target${dragging ? ' is-dragging' : ''}`}
        onDragOver={event => {
          event.preventDefault();
          if (!busy) {
            event.dataTransfer.dropEffect = 'copy';
            setDragging(true);
          }
        }}
        onDragLeave={event => {
          if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) {
            setDragging(false);
          }
        }}
        onDrop={event => {
          event.preventDefault();
          setDragging(false);
          if (!busy) selectFile(event.dataTransfer.files[0] ?? null);
        }}
      >
        <input type="file" id={fieldId} ref={field} accept=".jpg,.jpeg,.png,.gif,.tif,.tiff"
          className="sr-only upload-input" aria-label={file ? 'Replace report image' : 'Choose a report image'}
          aria-describedby={`${fieldId}-hint${error ? ` ${fieldId}-error` : ''}`}
          disabled={busy} tabIndex={file ? -1 : undefined} aria-hidden={file ? true : undefined}
          onChange={event => {
            const chosen = event.currentTarget.files?.[0];
            if (chosen) selectFile(chosen);
            event.currentTarget.value = '';
          }}
        />
        {file ? (
          <div className="selected-file">
            <FilePreview file={file} />
            <div className="selected-file-info">
              <strong>{file.name}</strong>
              <p className="muted numeric">{fileSize(file.size)}</p>
              <div className="file-actions">
                <button type="button" className="inline-action" onClick={() => field.current?.click()} disabled={busy}>Replace</button>
                <button type="button" className="inline-action file-remove" disabled={busy} onClick={() => {
                  selectFile(null);
                  requestAnimationFrame(() => field.current?.focus());
                }}>Remove</button>
              </div>
            </div>
          </div>
        ) : (
          <label htmlFor={fieldId} className="drop-label">
            <FocusCorners />
            <span className="drop-glyph"><UploadCloud strokeWidth={1.5} aria-hidden="true" /></span>
            <strong>Drop your report here</strong>
            <span>or <span className="label-action">choose a file</span></span>
          </label>
        )}
      </div>
      <p className="upload-hint muted" id={`${fieldId}-hint`}>JPEG, PNG, GIF, or TIFF · Up to 10 MB</p>
      {error && <p className="inline-error" id={`${fieldId}-error`} role="alert">{error}</p>}
      <button type="button" className="button button--primary button--wide" onClick={analyze} disabled={!file || busy}>
        {busy ? <span className="spinner" aria-hidden="true" /> : <ScanLine aria-hidden="true" />}
        {progress || 'Analyze document'}
      </button>
      <p className="sr-only" role="status">{progress}</p>
    </section>
  );
}
