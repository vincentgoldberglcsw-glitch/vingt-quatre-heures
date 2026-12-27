// The map for the Alameda drive (owner 2026-12-27): a close-up that turns with the car, and the whole route at the press of Tab or a click.
const BLUE = '#255B99', CREAM = '#fff3d6', GOLD = '#ffc94a', FONT = '"Arial Narrow",Arial,sans-serif';
/** P: points of the road; places: [[index, name, note]]; seg: metres between points; bakery: index or null. */
export function bayMap({canvas, P, NS, places, seg, marks = []}) {
  const S = 240, c = canvas.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1); canvas.width = canvas.height = S * dpr; canvas.style.cursor = 'pointer'; canvas.title = 'Open the map (Tab)';
  const names = places.map(([i, n]) => ({i, n})).filter((p, k, a) => !k || a[k - 1].n !== p.n);
  const ahead = i => { for (const p of names) if (p.i > i + 4) return {n: p.n, d: (p.i - i) * seg}; return {n: 'HOME', d: Math.max(0, NS - i) * seg}; };
  const dist = d => d < 400 ? Math.round(d / 10) * 10 + ' m' : (d / 1609.34).toFixed(1) + ' mi';
  const arrow = (g, x, y, a, s) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, -s); g.lineTo(s * .72, s * .8); g.lineTo(0, s * .42); g.lineTo(-s * .72, s * .8); g.closePath(); g.fillStyle = GOLD; g.strokeStyle = '#1b2430'; g.lineWidth = 2; g.stroke(); g.fill(); g.restore(); };
  function draw(x, z, h, i) {
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, S, S); c.save(); c.beginPath(); c.roundRect(2, 2, S - 4, S - 4, 14); c.fillStyle = 'rgba(37,91,153,.86)'; c.fill(); c.clip();
    const k = S / 900, cx = S / 2, cy = S * .62, co = Math.cos(h), si = Math.sin(h);   // 900 m across, the way ahead at the top
    const at = p => { const dx = p.x - x, dz = p.z - z; return [cx + (-dx * co + dz * si) * k, cy - (dx * si + dz * co) * k]; };
    const line = (w, col) => { c.strokeStyle = col; c.lineWidth = w; c.lineJoin = c.lineCap = 'round'; c.beginPath(); let on = false; for (let j = 0; j <= NS; j += 3) { const p = P[j % NS]; if (Math.abs(p.x - x) + Math.abs(p.z - z) > 1500) { on = false; continue; } const [a, b] = at(p); on ? c.lineTo(a, b) : c.moveTo(a, b); on = true; } c.stroke(); };
    line(11, 'rgba(14,34,60,.8)'); line(6.5, CREAM);
    c.font = `700 12px ${FONT}`; c.textAlign = 'center'; const spots = [...marks, ...names.map(p => ({...p, small: 1}))];
    for (const m of spots) { const [a, b] = at(P[m.i % NS]); if (a < 8 || a > S - 8 || b < 8 || b > S - 50) continue; c.beginPath(); c.arc(a, b, m.small ? 3.5 : 6, 0, 7); c.fillStyle = m.small ? BLUE : '#d8412f'; c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#fff'; c.stroke(); if (!m.small) { c.lineWidth = 3; c.strokeStyle = '#17375f'; c.strokeText(m.n, a, b - 10); c.fillStyle = '#fff'; c.fillText(m.n, a, b - 10); } }
    arrow(c, cx, cy, 0, 12);
    const nx = ahead(i); c.fillStyle = 'rgba(14,34,60,.9)'; c.fillRect(0, S - 40, S, 40); c.textAlign = 'left'; c.fillStyle = '#cfe0f5'; c.font = `700 10px ${FONT}`; c.fillText('NEXT', 12, S - 25); c.fillStyle = '#fff'; c.font = `700 14px ${FONT}`; c.fillText(nx.n, 12, S - 9, S - 84); c.textAlign = 'right'; c.fillStyle = GOLD; c.fillText(dist(nx.d), S - 12, S - 9); c.fillStyle = '#cfe0f5'; c.font = `700 10px ${FONT}`; c.fillText('TAB · FULL MAP', S - 12, S - 25);
    c.restore(); if (box) big(x, z, h, i);
  }
  let box = null, bc = null;
  function big(x, z, h, i) {
    const W = box.clientWidth, H = box.clientHeight; if (!W) return; if (bc.width !== Math.round(W * dpr) || bc.height !== Math.round(H * dpr)) { bc.width = Math.round(W * dpr); bc.height = Math.round(H * dpr); }
    const g = bc.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = BLUE; g.fillRect(0, 0, W, H);
    let a = 1e9, b = -1e9, d = 1e9, e = -1e9; for (const p of P) { a = Math.min(a, p.x); b = Math.max(b, p.x); d = Math.min(d, p.z); e = Math.max(e, p.z); }
    const pad = Math.min(130, W * .15), top = 64, k = Math.min((W - pad * 2) / (b - a), (H - top - 60) / (e - d)), ox = (W - (b - a) * k) / 2, oy = top + (H - top - 44 - (e - d) * k) / 2, at = p => [ox + (p.x - a) * k, oy + (p.z - d) * k];
    g.lineJoin = g.lineCap = 'round'; const path = (from, to, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); for (let j = from; j <= to; j += 4) { const [u, v] = at(P[j % NS]); j === from ? g.moveTo(u, v) : g.lineTo(u, v); } g.stroke(); };
    path(0, NS, 11, 'rgba(14,34,60,.75)'); path(0, NS, 6, CREAM); if (i > 4) path(0, i, 6, GOLD);
    g.textBaseline = 'middle'; const used = [], road = []; for (let j = 0; j < NS; j += 6) road.push(at(P[j])); const put = (m, red) => { const [u, v] = at(P[m.i % NS]); g.beginPath(); g.arc(u, v, red ? 6 : 4.5, 0, 7); g.fillStyle = red ? '#d8412f' : '#fff'; g.fill(); g.lineWidth = 1.5; g.strokeStyle = red ? '#fff' : '#17375f'; g.stroke(); g.font = `700 ${red ? 14 : 13}px ${FONT}`; const w = g.measureText(m.n).width;
      for (const [sx, sy] of [[1, 0], [-1, 0], [0, -24], [0, 24], [1, -18], [-1, -18], [1, 18], [-1, 18], [0, -20], [0, 20], [1, 36], [-1, 36], [1, -36], [-1, -36], [1, 46], [1, 60], [-1, 60]]) { const l = sx > 0 ? u + 12 : sx < 0 ? u - 12 - w : u - w / 2, y = v + sy, r = [l - 3, y - 9, l + w + 3, y + 9]; if (r[0] < 6 || r[2] > W - 6 || used.some(q => r[0] < q[2] && r[2] > q[0] && r[1] < q[3] && r[3] > q[1]) || road.some(q => q[0] > r[0] - 3 && q[0] < r[2] + 3 && q[1] > r[1] - 2 && q[1] < r[3] + 2)) continue; used.push(r); g.textAlign = 'left'; g.lineWidth = 4; g.strokeStyle = '#17375f'; g.strokeText(m.n, l, y); g.fillStyle = '#fff'; g.fillText(m.n, l, y); return; } };
    for (const m of marks) put(m, 1); for (const p of names) if (!/SAN ANTONIO|WILMA|TOLL|GRAND ST|BUENA|EMERYVILLE|I-880|^ALAMEDA/.test(p.n)) put(p, 0);
    const [u, v] = at({x, z}); arrow(g, u, v, Math.atan2(Math.sin(h), -Math.cos(h)), 14);
    g.textAlign = 'left'; g.fillStyle = '#fff'; g.font = '700 26px Georgia,serif'; g.fillText('Around the Bay', 24, 34); g.textAlign = 'right'; g.font = `700 13px ${FONT}`; g.fillText('TAB OR CLICK TO CLOSE', W - 24, 34);
    g.textAlign = 'left'; g.fillStyle = GOLD; g.fillText('GOLD: ROAD YOU HAVE COVERED', 24, H - 22);
  }
  const close = () => { box?.remove(); box = null; };
  const toggle = () => { if (box) return close(); box = document.createElement('div'); box.id = 'bigmap'; box.style.cssText = 'position:fixed;inset:7vh 7vw;z-index:60;border-radius:16px;overflow:hidden;box-shadow:0 12px 60px rgba(0,0,0,.6);cursor:pointer'; bc = document.createElement('canvas'); bc.style.cssText = 'width:100%;height:100%;display:block'; box.append(bc); box.onclick = close; document.body.append(box); };
  canvas.style.pointerEvents = 'auto'; canvas.addEventListener('click', toggle);
  return {draw, toggle, close, get open() { return !!box; }};
}
