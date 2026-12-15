// Reuse the Marine's full animation set with a distinct bronze uniform.
export const instructorTint = 'sepia(.88) saturate(1.6) contrast(1.08)';
export function instructorArt(source) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.naturalWidth = source.width;
  canvas.height = canvas.naturalHeight = source.height;
  canvas.complete = true;
  canvas.stanceAnchor = source.stanceAnchor;
  const ctx = canvas.getContext('2d');
  ctx.filter = instructorTint;
  ctx.drawImage(source, 0, 0);
  return canvas;
}
