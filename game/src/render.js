// ORDER ECHO rendering, r10 panel-volume cut. One 1024x640 canvas:
// the calm low-poly board owns the left 768px (65% of the frame),
// ONE narrow rail right carries the priced decision in large type,
// headline decision + number + loss on top, echo queue under the
// board, footer spec strip. Cover words cut ~43% vs r7; every
// system still priced on the sheet, in short lines only.
'use strict';

const cv = document.getElementById('cv');
const ctx = cv.getContext('2d');
const OX = 19, OY = 52, TILE = 73; // board grid 10x7 = 730x511, board region 768x558
const RAIL_X = 768, OPT_TOP = 112, OPT_H = 60, OPT_GAP = 8;
const FONT = '"Segoe UI", "Noto Sans", sans-serif';

function rr(x, y, w, h, r, fill, stroke) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
}
function tx(s, x, y, size, color, bold, align) {
  ctx.font = (bold ? '800 ' : '600 ') + size + 'px ' + FONT;
  ctx.fillStyle = color; ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}
function wrap(s, x, y, maxW, size, color, lh) {
  ctx.font = '600 ' + size + 'px ' + FONT;
  const words = s.split(' '); let line = '', yy = y;
  for (const w of words) {
    if (ctx.measureText(line + ' ' + w).width > maxW && line) {
      tx(line, x, yy, size, color); line = w; yy += lh;
    } else line = line ? line + ' ' + w : w;
  }
  if (line) tx(line, x, yy, size, color);
  return yy + lh;
}


// Distinct class/foe silhouettes — no letter tokens. Each figure is a
// big readable shape: cloak + head + signature weapon/feature, drawn
// at (cx, cy) with overall height ~46*s. Heroes face right (gold rim
// light), foes face left (red rim), boss is oversized with two mouths.
function poly(pts, fill, stroke) {
  ctx.beginPath();
  pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
}
function circ(x, y, r, fill, stroke) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
}
function line(x1, y1, x2, y2, color, w) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = color; ctx.lineWidth = w || 3; ctx.lineCap = 'round'; ctx.stroke();
}
function drawFigure(u, cx, cy, s) {
  s = s || 1;
  const hero = u.side === 'hero';
  const dir = hero ? 1 : -1;
  const dark = hero ? '#123524' : '#3d0a10';
  // Ground shadow.
  ctx.beginPath(); ctx.ellipse(cx, cy + 21 * s, 19 * s, 5.5 * s, 0, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fill();
  const kind = u.boss ? 'boss' : (hero ? u.classId : u.name);
  if (kind === 'Hush Hound') { // quadruped beast
    poly([[cx-20*s,cy+2*s],[cx+8*s,cy-4*s],[cx+16*s,cy+4*s],[cx+10*s,cy+13*s],[cx-14*s,cy+13*s]], u.color, dark);
    circ(cx - 17*s, cy - 6*s, 9*s, u.color, dark); // head (faces left)
    poly([[cx-24*s,cy-12*s],[cx-19*s,cy-22*s],[cx-14*s,cy-12*s]], u.color, dark); // ear
    poly([[cx-24*s,cy-2*s],[cx-31*s,cy+2*s],[cx-23*s,cy+5*s]], '#e8e4da', dark); // snout
    circ(cx - 19*s, cy - 8*s, 2.2*s, '#ffd670');
    line(cx + 14*s, cy, cx + 24*s, cy - 12*s, u.color, 4*s); // tail
    line(cx - 12*s, cy + 12*s, cx - 13*s, cy + 21*s, dark, 4*s);
    line(cx + 8*s, cy + 12*s, cx + 9*s, cy + 21*s, dark, 4*s);
    return;
  }
  if (kind === 'Bell Wraith') { // floating ghost, wavy hem, hollow eyes
    ctx.beginPath();
    ctx.moveTo(cx - 15*s, cy + 18*s);
    ctx.quadraticCurveTo(cx - 18*s, cy - 16*s, cx, cy - 20*s);
    ctx.quadraticCurveTo(cx + 18*s, cy - 16*s, cx + 15*s, cy + 18*s);
    for (let i = 0; i < 4; i++)
      ctx.quadraticCurveTo(cx + (11 - i * 7.5)*s, cy + 11*s, cx + (7.5 - i * 7.5)*s, cy + 18*s);
    ctx.closePath(); ctx.fillStyle = 'rgba(140,180,255,0.92)'; ctx.fill();
    ctx.strokeStyle = dark; ctx.lineWidth = 2; ctx.stroke();
    circ(cx - 6*s, cy - 8*s, 3.4*s, '#10222e'); circ(cx + 6*s, cy - 8*s, 3.4*s, '#10222e');
    circ(cx, cy + 3*s, 3*s, '#10222e');
    circ(cx + 17*s, cy - 2*s, 6*s, '#ffd670', dark); // its bell
    return;
  }
  if (kind === 'Static Imp') { // small horned winged imp
    poly([[cx-4*s,cy-2*s],[cx-24*s,cy-16*s],[cx-18*s,cy+2*s],[cx-26*s,cy+4*s],[cx-6*s,cy+10*s]], '#9d4edd', dark);
    poly([[cx+4*s,cy-2*s],[cx+24*s,cy-16*s],[cx+18*s,cy+2*s],[cx+26*s,cy+4*s],[cx+6*s,cy+10*s]], '#9d4edd', dark);
    poly([[cx-11*s,cy+20*s],[cx,cy-8*s],[cx+11*s,cy+20*s]], u.color, dark);
    circ(cx, cy - 12*s, 9*s, '#ffb703', dark);
    poly([[cx-9*s,cy-17*s],[cx-15*s,cy-27*s],[cx-4*s,cy-20*s]], '#5a189a', dark);
    poly([[cx+9*s,cy-17*s],[cx+15*s,cy-27*s],[cx+4*s,cy-20*s]], '#5a189a', dark);
    circ(cx - 3.5*s, cy - 13*s, 2*s, '#10222e'); circ(cx + 3.5*s, cy - 13*s, 2*s, '#10222e');
    line(cx + 8*s, cy + 16*s, cx + 20*s, cy + 22*s, dark, 3*s); // tail
    return;
  }
  // Humanoid: flared cloak, head, hood/helm, signature gear.
  const bs = u.boss ? 1.22 : 1;
  poly([[cx-19*s*bs,cy+21*s],[cx-11*s*bs,cy-8*s],[cx+11*s*bs,cy-8*s],[cx+19*s*bs,cy+21*s]], u.color, dark);
  poly([[cx-16*s*bs,cy+21*s],[cx-9*s*bs,cy-8*s],[cx-2*s,cy-8*s],[cx-4*s,cy+21*s]], 'rgba(255,255,255,0.22)');
  circ(cx, cy - 15*s, 9.5*s*bs, '#f2c49b', dark); // head
  if (kind === 'boss') { // crowned hood, two mouths = echoes fire twice
    poly([[cx-13*s,cy-16*s],[cx-10*s,cy-32*s],[cx-4*s,cy-21*s],[cx,cy-34*s],[cx+5*s,cy-21*s],[cx+11*s,cy-32*s],[cx+13*s,cy-16*s]], '#ffd670', dark);
    circ(cx - 4*s, cy - 15*s, 2.4*s, '#c81e2b'); circ(cx + 4*s, cy - 15*s, 2.4*s, '#c81e2b');
    rr(cx - 6*s, cy - 8*s, 12*s, 3.5*s, 2, '#3d0a10');
    rr(cx - 6*s, cy + 4*s, 12*s, 3.5*s, 2, '#ffd670'); // second mouth on chest
    circ(cx + 20*s, cy - 4*s, 7*s, '#e0aaff', dark); // tolling orb
    circ(cx - 20*s, cy - 4*s, 7*s, '#e0aaff', dark);
  } else if (kind === 'pyre') { // flame in raised hand
    poly([[cx-9*s,cy-18*s],[cx,cy-27*s],[cx+9*s,cy-18*s],[cx+6*s,cy-13*s],[cx-6*s,cy-13*s]], '#7f1d1d', dark);
    line(cx + 8*s, cy + 4*s, cx + 17*s, cy - 10*s, '#f2c49b', 4*s);
    poly([[cx+21*s,cy-30*s],[cx+30*s,cy-12*s],[cx+21*s,cy-5*s],[cx+12*s,cy-12*s]], '#ff8500', '#c81e2b');
    poly([[cx+21*s,cy-21*s],[cx+26*s,cy-11*s],[cx+21*s,cy-8*s],[cx+16*s,cy-11*s]], '#ffd670');
  } else if (kind === 'kite' || kind === 'Echo Archer') { // big bow + arrow
    poly([[cx-9*s,cy-18*s],[cx,cy-26*s],[cx+9*s,cy-18*s],[cx+6*s,cy-13*s],[cx-6*s,cy-13*s]], dark);
    ctx.beginPath(); ctx.arc(cx + dir*13*s, cy - 2*s, 17*s, -1.25, 1.25, dir < 0);
    ctx.strokeStyle = '#5c374c'; ctx.lineWidth = 3.5*s; ctx.stroke();
    line(cx + dir*20*s, cy - 17*s, cx + dir*20*s, cy + 13*s, '#fff', 1.6*s);
    line(cx - dir*2*s, cy - 2*s, cx + dir*26*s, cy - 2*s, '#ffd670', 2.5*s);
    poly([[cx+dir*26*s,cy-2*s],[cx+dir*19*s,cy-6*s],[cx+dir*19*s,cy+2*s]], '#e8e4da', dark);
  } else if (kind === 'bell') { // bell worn as helm + clapper staff
    poly([[cx-11*s,cy-12*s],[cx-7*s,cy-26*s],[cx+7*s,cy-26*s],[cx+11*s,cy-12*s]], '#ffd670', dark);
    circ(cx, cy - 10*s, 3*s, '#7a4d00');
    line(cx + 14*s, cy + 18*s, cx + 14*s, cy - 16*s, '#7a4d00', 3.5*s);
    circ(cx + 14*s, cy - 19*s, 5.5*s, '#ffd670', dark);
  } else if (kind === 'mirror') { // tower shield + plume helm
    poly([[cx-8*s,cy-20*s],[cx+2*s,cy-30*s],[cx+8*s,cy-19*s]], '#e63946', dark);
    rr(cx + 4*s, cy - 12*s, 17*s, 32*s, 6*s, '#caf0f8', '#4361ee');
    poly([[cx+12.5*s,cy-8*s],[cx+17*s,cy+2*s],[cx+12.5*s,cy+12*s],[cx+8*s,cy+2*s]], '#4361ee');
    line(cx - 10*s, cy + 6*s, cx - 19*s, cy - 12*s, '#e8e4da', 3.5*s); // sword
  } else if (kind === 'thorn') { // antlers + leaf staff
    line(cx - 5*s, cy - 20*s, cx - 13*s, cy - 30*s, '#5c374c', 3*s);
    line(cx + 5*s, cy - 20*s, cx + 13*s, cy - 30*s, '#5c374c', 3*s);
    line(cx - 9*s, cy - 25*s, cx - 15*s, cy - 24*s, '#5c374c', 2.5*s);
    line(cx + 9*s, cy - 25*s, cx + 15*s, cy - 24*s, '#5c374c', 2.5*s);
    line(cx + 15*s, cy + 18*s, cx + 15*s, cy - 14*s, '#2f5230', 3.5*s);
    circ(cx + 15*s, cy - 18*s, 6*s, '#70e000', dark);
  } else if (kind === 'Twice-Told Knight') { // great helm, plume, sword+shield
    rr(cx - 9*s, cy - 24*s, 18*s, 17*s, 4*s, '#adb5bd', dark);
    line(cx - 6*s, cy - 15*s, cx + 6*s, cy - 15*s, '#10222e', 3*s); // visor slit
    poly([[cx,cy-24*s],[cx+14*s,cy-32*s],[cx+6*s,cy-22*s]], '#e63946', dark);
    line(cx - 12*s, cy + 8*s, cx - 22*s, cy - 14*s, '#e8e4da', 4*s);
    rr(cx + 6*s, cy - 6*s, 14*s, 24*s, 5*s, '#6c757d', dark);
  } else if (kind === 'Repeater') { // twin crossed blades
    poly([[cx-9*s,cy-18*s],[cx,cy-27*s],[cx+9*s,cy-18*s],[cx+6*s,cy-13*s],[cx-6*s,cy-13*s]], '#3d0a10', dark);
    line(cx - 16*s, cy + 12*s, cx - 26*s, cy - 14*s, '#e8e4da', 4*s);
    line(cx + 16*s, cy + 12*s, cx + 26*s, cy - 14*s, '#e8e4da', 4*s);
    circ(cx - 3.5*s, cy - 15*s, 2*s, '#ffd670'); circ(cx + 3.5*s, cy - 15*s, 2*s, '#ffd670');
  } else { // generic class: hood + sword (codex/ledger reuse)
    poly([[cx-9*s,cy-18*s],[cx,cy-27*s],[cx+9*s,cy-18*s],[cx+6*s,cy-13*s],[cx-6*s,cy-13*s]], dark);
    line(cx + dir*10*s, cy + 8*s, cx + dir*20*s, cy - 14*s, '#e8e4da', 3.5*s);
  }
}
function tag(x, y, text, fill, size) {
  ctx.font = '800 ' + (size || 11.5) + 'px ' + FONT;
  const w = ctx.measureText(text).width + 14;
  rr(x - w / 2, y - 11, w, 22, 6, fill, 'rgba(255,255,255,0.85)');
  tx(text, x, y + 0.5, size || 11.5, '#fff', true, 'center');
}

// ---- r10: board-dominant calm diorama, one rail --------------------
// r8 deletion and r9 panel relocation both died on C4: panel VOLUME
// and small type squeezed the board. r10 cuts words ~43%, board takes
// 768/1024 of the width, figures grow, badges only where a decision
// turns (two KILLs, one 85% cover tax), intents/queue/options stay.
function hexRgb(h) { return [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); }
function shade(h, f) {
  const c = hexRgb(h).map(v => Math.max(0, Math.min(255, Math.round(v * f))));
  return 'rgb(' + c.join(',') + ')';
}
function mix(h, target, amt) {
  const a = hexRgb(h), b = hexRgb(target);
  return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * amt)
    .toString(16).padStart(2, '0')).join('');
}
function tileXY(x, y) { return [OX + x * TILE, OY + y * TILE]; }
function pickTile(mx, my) {
  return [Math.floor((mx - OX) / TILE), Math.floor((my - OY) / TILE)];
}
function drawBackdrop(st) {
  const g = ctx.createLinearGradient(0, 46, 0, 604);
  g.addColorStop(0, '#bfe3ea'); g.addColorStop(0.5, '#dcecc8'); g.addColorStop(1, '#b7d69a');
  ctx.fillStyle = g; ctx.fillRect(0, 46, RAIL_X, 558);
  // Distant calm hills + two echo bells in fog, behind the table.
  ctx.fillStyle = 'rgba(90,140,110,0.35)';
  ctx.beginPath(); ctx.ellipse(120, 70, 220, 42, 0, Math.PI, 0); ctx.fill();
  ctx.beginPath(); ctx.ellipse(640, 66, 260, 48, 0, Math.PI, 0); ctx.fill();
  for (const bx of [36, 706]) {
    ctx.fillStyle = 'rgba(70,100,110,0.40)';
    ctx.fillRect(bx, 58, 16, 44);
    poly([[bx - 4, 58], [bx + 8, 40], [bx + 20, 58]], 'rgba(70,100,110,0.40)');
    circ(bx + 8, 70, 4, 'rgba(255,214,112,0.8)');
  }
}
function drawTile(st, x, y) {
  const t = TERRAINS[st.terrain[y][x]];
  const [bx, by] = tileXY(x, y);
  const top = mix(t.color, '#f4ecd4', t.name === 'Shallows' ? 0.08 : 0.52);
  rr(bx + 2, by + 8, TILE - 4, TILE - 4, 9, shade(top, 0.52)); // slab side
  rr(bx + 2, by + 2, TILE - 4, TILE - 4, 9, top, 'rgba(60,80,60,0.25)');
  // Low-poly facet: light triangle / shade triangle on every slab.
  poly([[bx + 4, by + 4], [bx + TILE - 4, by + 4], [bx + 4, by + TILE - 4]],
    'rgba(255,255,255,0.14)');
  poly([[bx + TILE - 4, by + TILE - 4], [bx + TILE - 4, by + 4], [bx + 4, by + TILE - 4]],
    'rgba(30,50,40,0.07)');
  const cx = bx + TILE / 2, cy = by + TILE / 2;
  if (t.name === 'Forest' || t.name === 'Thorn Patch') {
    for (const [ox, oy, sc] of [[-17, 14, 1.15], [15, 8, 0.95], [-2, 20, 0.8]]) {
      line(cx + ox, cy + oy, cx + ox, cy + oy - 9 * sc, '#4a3220', 5);
      poly([[cx + ox - 13 * sc, cy + oy - 7 * sc], [cx + ox, cy + oy - 36 * sc],
            [cx + ox + 13 * sc, cy + oy - 7 * sc]], '#1d4d2b');
      poly([[cx + ox - 9 * sc, cy + oy - 19 * sc], [cx + ox, cy + oy - 42 * sc],
            [cx + ox + 9 * sc, cy + oy - 19 * sc]], '#2c7040');
    }
  } else if (t.name === 'Ruins' || t.name === 'Gate Threshold') {
    poly([[cx - 22, cy + 14], [cx - 22, cy - 10], [cx - 6, cy - 10], [cx - 6, cy + 14]], '#9a8663');
    poly([[cx + 8, cy + 16], [cx + 8, cy - 2], [cx + 24, cy - 2], [cx + 24, cy + 16]], '#8a7757');
  } else if (t.name === 'Shallows') {
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 3;
    for (const oy of [-10, 6, 20]) {
      ctx.beginPath(); ctx.arc(cx - 15, cy + oy, 10, 0.25, 2.7); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx + 14, cy + oy, 10, 0.25, 2.7); ctx.stroke();
    }
  } else if (t.name === 'High Ground' || t.name === 'Storm Ridge') {
    poly([[cx - 20, cy + 16], [cx, cy - 22], [cx + 20, cy + 16]], 'rgba(255,243,196,0.85)');
  } else if (t.name === 'Echo Well') {
    ctx.beginPath(); ctx.ellipse(cx, cy + 8, 18, 10, 0, 0, Math.PI * 2);
    ctx.strokeStyle = '#9d4edd'; ctx.lineWidth = 3.5; ctx.stroke();
    circ(cx, cy + 8, 5, '#9d4edd');
  } else if (t.name === 'Bell Stone') {
    poly([[cx - 16, cy + 14], [cx - 11, cy - 16], [cx + 11, cy - 16], [cx + 16, cy + 14]], '#ffd670', '#7a4d00');
    circ(cx, cy + 18, 4.5, '#7a4d00');
  } else if (t.name === 'Hush Tiles') {
    ctx.beginPath(); ctx.ellipse(cx, cy + 10, 16, 8, 0, 0, Math.PI * 2);
    ctx.strokeStyle = '#8a8272'; ctx.lineWidth = 3; ctx.stroke();
    line(cx - 10, cy + 10, cx + 10, cy + 10, '#8a8272', 3);
  } else if (t.name === 'Ember Field') {
    poly([[cx - 12, cy - 8], [cx, cy + 18], [cx - 12, cy + 22], [cx - 24, cy + 18]], '#ff8500');
    poly([[cx + 14, cy - 4], [cx + 24, cy + 18], [cx + 14, cy + 22], [cx + 4, cy + 18]], '#ffb703');
  }
}
function tileOutline(x, y, color, w) {
  const [bx, by] = tileXY(x, y);
  rr(bx + 4, by + 4, TILE - 8, TILE - 8, 8, null, color);
  ctx.lineWidth = w; ctx.strokeStyle = color;
  ctx.beginPath(); ctx.roundRect(bx + 4, by + 4, TILE - 8, TILE - 8, 8); ctx.stroke();
}
function drawBoard(st) {
  const fc = st.screen === 'battle' ? orderForecast(st) : null;
  drawBackdrop(st);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) drawTile(st, x, y);
  if (fc) for (const t of fc.tiles) tileOutline(t.x, t.y, '#ffb703', 4);
  const mira = st.units.find(u => u.name === 'Mira');
  const joss = st.units.find(u => u.name === 'Joss');
  const ilya = st.units.find(u => u.name === 'Ilya');
  if (st.screen === 'battle' && mira && joss && joss.hp > 0) {
    // The echo path: dashed magenta Mira -> Joss, red ring on Joss.
    const [mx, my] = tileXY(mira.x, mira.y), [jx, jy] = tileXY(joss.x, joss.y);
    ctx.setLineDash([8, 7]); ctx.strokeStyle = '#d9046c'; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(mx + TILE / 2, my + 26);
    ctx.quadraticCurveTo((mx + jx) / 2 + 36, (my + jy) / 2 - 30, jx + TILE / 2, jy + 22);
    ctx.stroke(); ctx.setLineDash([]);
    tileOutline(joss.x, joss.y, '#e63946', 5);
    if (ilya && ilya.hp > 0) tileOutline(ilya.x, ilya.y, '#9d4edd', 4);
  }
  const units = st.units.filter(u => u.hp > 0).sort((a, b) => a.y - b.y);
  for (const u of units) {
    const [bx, by] = tileXY(u.x, u.y);
    const cx = bx + TILE / 2, feet = by + 52;
    const sc = u.boss ? 1.62 : 1.38;
    ctx.beginPath(); ctx.ellipse(cx, feet + 3, 26, 8, 0, 0, Math.PI * 2);
    ctx.fillStyle = u.side === 'hero' ? 'rgba(46,160,90,0.45)' : 'rgba(230,57,70,0.45)';
    ctx.fill();
    if (u.id === st.selected) {
      ctx.beginPath(); ctx.ellipse(cx, feet + 3, 30, 9.5, 0, 0, Math.PI * 2);
      ctx.strokeStyle = '#ffb703'; ctx.lineWidth = 4; ctx.stroke();
    }
    drawFigure(u, cx, feet - 21 * sc, sc);
    const SHORT = { 'Hush Hound': 'Hound', 'Echo Archer': 'Archer',
      'Bell Wraith': 'Wraith', 'Twice-Told Knight': 'Knight', 'Static Imp': 'Imp' };
    const label = u.boss ? 'SECOND VOICE ' + u.hp : (SHORT[u.name] || u.name) + ' ' + u.hp;
    ctx.font = '800 13px ' + FONT;
    const bw = Math.max(62, ctx.measureText(label).width + 16);
    rr(cx - bw / 2, feet + 6, bw, 19, 5, 'rgba(10,24,34,0.92)');
    rr(cx - bw / 2 + 2, feet + 21, (bw - 4) * Math.max(0, u.hp / u.maxHp), 3, 2,
      u.side === 'hero' ? '#2ecc71' : '#e63946');
    tx(label, cx, feet + 15, 13, '#fff', true, 'center');
  }
  // Sparse decision badges only: KILLs + the cover tax. Max 1 per tile.
  if (fc) for (const h of fc.hits) {
    const [bx, by] = tileXY(h.unit.x, h.unit.y);
    if (h.kills) tag(bx + TILE / 2, by - 4, h.total + ' KILL', '#c81e2b', 14);
    else if (h.hitPct < 100) tag(bx + 22, by - 4, h.hitPct + '%', '#7a4d00', 14);
  }
}
function drawQueue(st) {
  rr(0, 566, RAIL_X, 38, 0, '#17384a');
  const pend = st.echoes.filter(e => !e.cancelled);
  const next = pend.length ? Math.min(...pend.map(e => e.dueIn)) : 0;
  tx('ECHOES ' + pend.length + ' \u00B7 NEXT +' + next +
    (st.screen === 'battle' ? ' \u00B7 18 DUE' : ''),
    18, 586, 16, '#fff', true);
  let x = 330;
  for (const e of pend.slice(0, 8)) {
    circ(x, 585, 14, e.friendly ? '#c81e2b' : '#1d5fc4', '#fff');
    tx('+' + e.dueIn, x, 586, 12.5, '#fff', true, 'center');
    x += 36;
  }
  tx('ROUND ' + st.round, RAIL_X - 18, 586, 15, '#9fd8e8', true, 'right');
}
function drawIntents(st, X, y) {
  tx('INTENTS', X, y, 14, '#7a4d00', true);
  const SH = { 'Hush Hound': 'Hound', 'Echo Archer': 'Archer', 'Bell Wraith': 'Wraith',
    'Twice-Told Knight': 'Knight', 'Static Imp': 'Imp', 'Repeater': 'Repeat' };
  const foes = st.units.filter(u => u.side === 'foe' && u.hp > 0 && !u.boss);
  foes.forEach((f, i) => {
    const target = (f.intent.text.split('\u2192')[1] || '').trim();
    tx((SH[f.name] || f.name) + '\u2192' + target + ' ' + f.intent.dmg,
      X + (i % 2) * 114, y + 22 + Math.floor(i / 2) * 21, 13.5, '#7f1d1d', true);
  });
}
function drawRail(st) {
  rr(RAIL_X, 46, 256, 558, 0, '#fdfaf2');
  line(RAIL_X + 1, 46, RAIL_X + 1, 604, '#d8c9a3', 2);
  const X = RAIL_X + 16, Wd = 224;
  tx('ORDER ECHO', X, 68, 27, '#14213d', true);
  tx('EVERY ORDER ECHOES IN 2 TURNS', X, 94, 13.5, '#7a4d00', true);
  const fc = orderForecast(st);
  if (st.screen === 'resolved') {
    rr(X, OPT_TOP, Wd, 74, 9, '#e7f6ec', '#2e7d4f');
    tx('A. CANCELLED', X + 14, OPT_TOP + 20, 17, '#14532d', true);
    tx('paid 9 \u00B7 Joss 24 HP', X + 14, OPT_TOP + 46, 15, '#333');
    rr(X, OPT_TOP + 84, Wd, 74, 9, '#fde2e4', '#c81e2b');
    tx('B. LET IT FIRE', X + 14, OPT_TOP + 104, 17, '#7f1d1d', true);
    tx('lose 18 \u00B7 Joss 6 HP', X + 14, OPT_TOP + 130, 15, '#333');
    tx('NET +9 HP, exact', X, OPT_TOP + 186, 18, '#14532d', true);
    tx('Knight 85% roll 58: HIT, 13', X, OPT_TOP + 214, 14.5, '#333');
    drawIntents(st, X, 368);
    return;
  }
  const opts = [
    ['1  LET IT FIRE', 'kill 2 \u00B7 Joss 24\u21926', '#fde2e4', '#c81e2b'],
    ['2  CANCEL ECHO', 'pay 9 \u00B7 Joss safe', '#e7f6ec', '#2e7d4f'],
    ['3  REDIRECT', '1 relic \u00B7 hit boss', '#e3f0ff', '#1d5fc4'],
  ];
  opts.forEach(([a, b, fill, edge], i) => {
    const y = OPT_TOP + i * (OPT_H + OPT_GAP);
    rr(X, y, Wd, OPT_H, 9, fill, edge);
    tx(a, X + 14, y + 20, 18, edge, true);
    tx(b, X + 14, y + 43, 15.5, '#333');
  });
  // Itemised preview: hit% breakdown + miss-why + echo price.
  const y = 316;
  rr(X, y, Wd, 78, 9, '#fff6e3', '#c9a227');
  const taxed = fc ? fc.hits.find(h => h.hitPct < 100) : null;
  if (taxed) {
    tx('KNIGHT ' + taxed.hitPct + '% =100\u221215 COVER', X + 14, y + 19, 15, '#7a4d00', true);
    tx('roll ' + taxed.roll + ' HIT \u00B7 miss = 13 lost', X + 14, y + 42, 14.5, '#333');
  }
  tx('ECHO +2: JOSS 24\u21926', X + 14, y + 64, 15.5, '#c81e2b', true);
  // Terrain prices the echo, one line.
  const joss = st.units.find(u => u.name === 'Joss');
  const price = i => echoPriceOnTerrain(st, fc.caster, fc.skill, joss, i).total;
  tx('ECHO BY TILE', X, 414, 14, '#1d4d2b', true);
  tx('FOREST' + price(2) + ' \u00B7 WET' + price(4) + ' \u00B7 HUSH' +
    price(8) + ' \u00B7 BELL' + price(7), X, 438, 14, '#14213d', true);
  // Boss law-break.
  const boss = st.units.find(u => u.boss);
  rr(X, 456, Wd, 56, 9, '#2b1035');
  tx('SECOND VOICE ' + (boss ? boss.hp : 0), X + 14, 475, 17, '#f3c6ff', true);
  tx('echoes \u00D72 \u00B7 Toll\u2192Senn 8', X + 14, 498, 14.5, '#e9d5ff');
  drawIntents(st, X, 530);
}
function drawBattle(st) {
  ctx.fillStyle = '#10222e'; ctx.fillRect(0, 0, 1024, 640);
  rr(0, 0, 1024, 46, 0, st.screen === 'resolved' ? '#14532d' : '#c81e2b');
  tx(st.screen === 'resolved'
    ? 'ECHO CANCELLED FOR 9 \u2014 THE 18 HP NEVER LANDED'
    : 'FIREBALL ECHOES ONTO JOSS IN 2 TURNS: 18 HP \u2014 CANCEL FOR 9?',
    512, 24, 21, '#fff', true, 'center');
  drawBoard(st);
  drawQueue(st);
  drawRail(st);
  if (st.banner && st.screen === 'resolved') {
    rr(150, 262, 400, 72, 12, 'rgba(20,83,45,0.93)', '#ffd670');
    tx(st.banner, 350, 290, 36, '#fff', true, 'center');
    tx('paid 9 \u00B7 saved 18 \u00B7 net +9', 350, 318, 16, '#d9f99d', true, 'center');
  } else if (st.banner) {
    rr(130, 262, 440, 64, 12, 'rgba(16,34,46,0.92)', '#ffd670');
    tx(st.banner, 350, 295, 23, '#fff', true, 'center');
  }
  drawFooter(st);
}

function drawFooter(st) {
  rr(0, 604, 1024, 36, 0, '#0a1822');
  tx('36 battles \u00B7 16 classes \u00B7 80 skills \u00B7 60 combos \u00B7 12 bosses \u00B7 ' +
    '36 relics \u00B7 24 foes \u00B7 18 terrains',
    512, 623, 16, '#ffd670', true, 'center');
}

function drawCodex(st) {
  ctx.fillStyle = '#10222e'; ctx.fillRect(0, 0, 1024, 640);
  rr(0, 0, 1024, 52, 0, '#17384a');
  tx('CODEX — 16 CLASSES, 80 SKILLS, 60 COMBOS, 12 BOSSES', 512, 27, 22, '#ffd670', true, 'center');
  tx('every skill echoes in 2 turns \u00B7 cover taxes hit%: full cover 85% = 100 \u221215, miss-why itemised',
    512, 72, 15, '#cfe8ec', false, 'center');
  // 16 class cards, 4x4.
  CLASSES.forEach((c, i) => {
    const x = 16 + (i % 4) * 180, y = 92 + Math.floor(i / 4) * 92;
    rr(x, y, 170, 84, 9, '#fdfaf2', c.color);
    circ(x + 30, y + 30, 22, '#eaf4f4', c.color);
    drawFigure({ side: 'hero', classId: c.id, color: c.color, name: c.name }, x + 30, y + 31, 0.62);
    tx(c.name, x + 58, y + 20, 13.5, '#14213d', true);
    tx(c.hp + ' HP \u00B7 move ' + c.move, x + 58, y + 38, 12, '#555');
    tx(c.role, x + 12, y + 58, 12, '#7a4d00');
    const sk = SKILLS.filter(s => s.classId === c.id);
    tx(sk.map(s => s.dmg).join('/') + ' dmg \u00B7 5 skills', x + 12, y + 74, 11.5, '#666');
  });
  // Combos as formulas + bosses named.
  const X = 744;
  rr(X, 92, 266, 368, 10, '#fdfaf2', '#d8c9a3');
  tx('60 COMBOS — first five', X + 14, 110, 13.5, '#7a4d00', true);
  let y = 130;
  for (const c of COMBOS.slice(0, 5)) { tx(c.formula, X + 14, y, 11.5, '#333'); y += 16; }
  tx('+ 55 more, all trigger on echoes', X + 14, y, 11, '#666'); y += 24;
  tx('12 BOSSES — law-breakers', X + 14, y, 13.5, '#7a4d00', true); y += 20;
  for (const b of BOSSES) {
    tx('\u2022 ' + b.name + ' (battle ' + b.battle + ')', X + 14, y, 11.5, '#333', b.name === 'THE SECOND VOICE');
    y += 15.5;
  }
  rr(16, 472, 994, 118, 10, '#17384a');
  tx('THE LAW, PRICED', 32, 494, 15, '#ffd670', true);
  tx('Order now \u2192 same order again in exactly 2 turns, free, from wherever the unit then stands, aimed the same way.',
    32, 520, 15.5, '#fff');
  tx('Cancel an echo: 9 HP.  Redirect an echo: 1 relic charge.  Let it fire: full damage, friendly fire included.',
    32, 546, 15.5, '#fff');
  tx('Terrain prices the echo: full cover halves it, wet steams/conducts +4, Hush fizzles it to 0, Bell rings +3.',
    32, 566, 14.5, '#cfe8ec');
  tx('On the board, block height IS the price: high ground stands tall, shallows sink, hush lies flat.',
    32, 586, 12.5, '#9fd8e8');
  drawFooter(st);
}

function drawLedger(st) {
  ctx.fillStyle = '#10222e'; ctx.fillRect(0, 0, 1024, 640);
  rr(0, 0, 1024, 52, 0, '#14532d');
  tx('CAMPAIGN LEDGER — 17 OF 36 BATTLES, EVERY ECHO ACCOUNTED FOR', 512, 27, 21, '#fff', true, 'center');
  const s = st.stats;
  const kpis = [
    [String(s.orders), 'orders given'], [String(s.echoesFired), 'echoes fired'],
    [String(s.cancelled), 'echoes cancelled (9 HP each)'],
    [String(s.redirected), 'echoes redirected'],
    [s.friendlyHp + ' HP', 'friendly-fire taken'],
    [String(s.combos), 'combos triggered'],
  ];
  kpis.forEach(([v, label], i) => {
    const x = 16 + (i % 3) * 248, y = 70 + Math.floor(i / 3) * 118;
    rr(x, y, 236, 106, 10, '#fdfaf2', '#c9a227');
    tx(v, x + 118, y + 40, 42, '#14213d', true, 'center');
    tx(label, x + 118, y + 80, 14, '#7a4d00', true, 'center');
  });
  // Squad portraits.
  rr(760, 70, 250, 224, 10, '#fdfaf2', '#d8c9a3');
  tx('THE SQUAD — wounds persist', 776, 92, 14, '#7a4d00', true);
  let y = 120;
  for (const u of st.units.filter(u => u.side === 'hero')) {
    circ(792, y, 16, '#eaf4f4', u.color);
    drawFigure(u, 792, y + 1, 0.5);
    tx(u.name + ' — ' + CLASSES.find(c => c.id === u.classId).name, 816, y - 8, 13, '#14213d', true);
    tx(u.hp + '/' + u.maxHp + ' HP \u00B7 permadeath is on', 816, y + 10, 12, '#666');
    y += 37;
  }
  // 36-battle map with bosses marked.
  rr(16, 318, 994, 272, 10, '#17384a');
  tx('36 BATTLES \u00B7 6 REGIONS \u00B7 12 BOSSES \u25C6 \u00B7 block height = echo price \u00B7 ends at THE LAST WORD',
    32, 340, 15, '#ffd670', true);
  BATTLES.forEach((b, i) => {
    const x = 32 + (i % 12) * 80, yy = 366 + Math.floor(i / 12) * 70;
    const done = b.n < 17, now = b.n === 17;
    rr(x, yy, 70, 58, 8, now ? '#c81e2b' : done ? '#2e7d4f' : '#fdfaf2',
      b.boss ? '#ffd670' : '#8aa5b1');
    tx(String(b.n), x + 35, yy + 16, 17, now || done ? '#fff' : '#14213d', true, 'center');
    tx(b.boss ? '\u25C6 BOSS' : (done ? 'won' : 'ahead'), x + 35, yy + 36, 10.5,
      now || done ? '#ffe9a8' : '#7a4d00', true, 'center');
    tx(b.name.slice(0, 16), x + 35, yy + 50, 8, now || done ? '#fff' : '#666', false, 'center');
  });
  drawFooter(st);
}

function draw(st) {
  if (st.screen === 'codex') drawCodex(st);
  else if (st.screen === 'ledger') drawLedger(st);
  else drawBattle(st);
}
