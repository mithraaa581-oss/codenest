// PhotoPicker: upload, preview and remove a profile picture.
// You can click "Upload photo" or drag an image file onto the avatar.
import { useRef, useState } from 'react';
import { Camera, ImageUp, LoaderCircle, Trash2 } from 'lucide-react';

import Avatar from './Avatar.jsx';
import { resizeToSquare, validateImage } from '../utils/image.js';
import './PhotoPicker.css';

export default function PhotoPicker({ name, color, photo, onChange }) {
  const inputRef = useRef(null); // lets the button open the hidden <input type="file">
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);

  const handleFile = async (file) => {
    const problem = validateImage(file);
    if (problem) return setError(problem);
    setError('');
    setBusy(true);
    try {
      onChange(await resizeToSquare(file));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = ''; // allow picking the same file again
    }
  };

  const onDrop = (e) => {
    e.preventDefault(); // stop the browser from opening the image in the tab
    setDragging(false);
    handleFile(e.dataTransfer.files[0]);
  };

  return (
    <div className="photo-picker">
      <button
        type="button"
        className={`photo-picker__drop ${dragging ? 'is-dragging' : ''}`}
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        aria-label={photo ? 'Change profile photo' : 'Upload profile photo'}
      >
        <Avatar name={name} color={color} photo={photo} size={96} />
        <span className="photo-picker__overlay" aria-hidden>
          {busy ? <LoaderCircle size={26} className="spin" /> : <Camera size={26} />}
        </span>
      </button>

      <div className="photo-picker__side">
        <strong>Profile photo</strong>
        <span className="photo-picker__hint">JPG, PNG, WebP or GIF. Drag a photo onto the circle or:</span>
        <div className="photo-picker__actions">
          <button type="button" className="btn btn--secondary btn--sm" onClick={() => inputRef.current?.click()} disabled={busy}>
            <ImageUp size={16} aria-hidden /> {photo ? 'Change photo' : 'Upload photo'}
          </button>
          {photo && (
            <button type="button" className="btn btn--danger btn--sm" onClick={() => onChange(null)} disabled={busy}>
              <Trash2 size={16} aria-hidden /> Remove
            </button>
          )}
        </div>
        {error && <span className="field__error" role="alert">{error}</span>}
      </div>

      {/* Hidden native file input: our nicer buttons open it with inputRef.current.click(). */}
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        hidden
        onChange={(e) => handleFile(e.target.files[0])}
      />
    </div>
  );
}
