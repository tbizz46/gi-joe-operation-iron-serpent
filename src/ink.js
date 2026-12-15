// Match the animated frames to the stronger shadows and saturated inks of
// the standing portraits. Grade each atlas once, never in the render loop.
export function inkFrame(canvas) {
  const ctx = canvas.getContext('2d');
  if (!('filter' in ctx)) return;
  ctx.save();
  ctx.globalCompositeOperation = 'copy';
  ctx.filter = 'saturate(1.35) contrast(1.16) brightness(1.06)';
  ctx.drawImage(canvas, 0, 0);
  ctx.restore();
}
