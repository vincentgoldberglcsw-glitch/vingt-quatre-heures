// The existing adaptive renderer may lower this ceiling further during a drive.
const storageKey = 'vqh-resolution';
const select = document.createElement('select');
select.id = 'resolution';
select.setAttribute('aria-label', 'Resolution');
for (const [value, name] of [['auto','Auto'],['balanced','Balanced'],['light','Performance']])
  select.add(new Option('Resolution · ' + name, value));
try { select.value = localStorage.getItem(storageKey) || 'auto'; } catch {}
if (!select.value) select.value = 'auto';
select.style.cssText = 'font:16px Georgia;color:#efe6cc;background:#231e18;border:1px solid #ae966e;border-radius:4px;padding:6px;max-width:100%';
const desk = document.querySelector('#desk');
if (desk) desk.prepend(select);
else (document.querySelector('#simpleStartPanel') || document.querySelector('#title')).append(select);
select.addEventListener('keydown', e => e.stopPropagation());
select.onchange = () => {
  try { localStorage.setItem(storageKey, select.value); } catch {}
  select.blur();
  dispatchEvent(new Event('resize'));
};
export function resolution(defaultLimit) {
  const limit = select.value === 'balanced' ? 1 : select.value === 'light' ? .75 : defaultLimit;
  // Also cap total pixels on large desktop displays and iPads.
  const budget = select.value === 'balanced' ? 1440000 : select.value === 'light' ? 810000 : Infinity;
  return Math.min(defaultLimit, devicePixelRatio || 1, limit,
    Math.sqrt(budget / Math.max(1, innerWidth * innerHeight)));
}

// Canvas attributes truncate fractional pixels. Assigning even the same size
// clears the bitmap and resets the drawing context, so compare integers first.
export function sizeInstrument(canvas, width, height, scale) {
  const w = Math.floor(width * scale), h = Math.floor(height * scale);
  if (canvas.width !== w) canvas.width = w;
  if (canvas.height !== h) canvas.height = h;
}
