// Image helpers for the profile picture.
//
// Photos from phones are often 3–10 MB, far too big for localStorage (about 5 MB in total).
// So we draw the picture onto a small square <canvas>, cropping the centre, and export it
// as a compressed JPEG "data URL" (the image as text), which is usually only 15–40 KB.

export const MAX_UPLOAD_MB = 10;
const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

// Returns an error message for an unusable file, or null if it is fine.
export function validateImage(file) {
  if (!file) return 'No file selected.';
  if (!ACCEPTED.includes(file.type)) return 'Please choose a JPG, PNG, WebP or GIF image.';
  if (file.size > MAX_UPLOAD_MB * 1024 * 1024) return `That image is too large (max ${MAX_UPLOAD_MB} MB).`;
  return null;
}

// Loads a File into an <img> element.
function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url); // free the memory once loaded
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('This file could not be read as an image.'));
    };
    img.src = url;
  });
}

// Crops the centre square of the image and scales it to size × size pixels.
export async function resizeToSquare(file, size = 256) {
  const img = await loadImage(file);
  const side = Math.min(img.naturalWidth, img.naturalHeight);
  const sx = (img.naturalWidth - side) / 2;
  const sy = (img.naturalHeight - side) / 2;

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#ffffff'; // JPEG has no transparency: give transparent PNGs a white background
  ctx.fillRect(0, 0, size, size);
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);

  return canvas.toDataURL('image/jpeg', 0.85);
}
