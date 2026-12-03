// Noodle House Tycoon — input: mouse clicks + keyboard.
import { BUILD_ORDER, PANEL_W, PANEL_X, PLOT } from './config.js';
import { buildAt, endDay, nextDay } from './world.js';

export function attachInput(canvas, world) {
  canvas.addEventListener('click', (e) => {
    const r = canvas.getBoundingClientRect();
    const x = (e.clientX - r.left) * (canvas.width / r.width);
    const y = (e.clientY - r.top) * (canvas.height / r.height);
    handleClick(world, x, y);
  });
  canvas.addEventListener('mousemove', (e) => {
    const r = canvas.getBoundingClientRect();
    const x = (e.clientX - r.left) * (canvas.width / r.width);
    const y = (e.clientY - r.top) * (canvas.height / r.height);
    world.hoverSlot = slotAt(x, y);
  });
  window.addEventListener('keydown', (e) => {
    if (e.key >= '1' && e.key <= '4') world.selected = BUILD_ORDER[Number(e.key) - 1];
    if (e.key === ' ') { world.paused = !world.paused; e.preventDefault(); }
    if (e.key === 'e' || e.key === 'E') {
      if (world.screen === 'play') endDay(world);
      else if (world.screen === 'profit') nextDay(world);
    }
    if (e.key === 'Enter' && world.screen === 'title') world.screen = 'play';
    if (e.key === 'Enter' && world.screen === 'profit') nextDay(world);
  });
}

function slotAt(x, y) {
  for (let i = 0; i < 9; i++) {
    const row = Math.floor(i / 3), col = i % 3;
    const sx = PLOT.x + col * (PLOT.cell + PLOT.gap), sy = PLOT.y + row * (PLOT.cell + PLOT.gap);
    if (x >= sx && x < sx + PLOT.cell && y >= sy && y < sy + PLOT.cell) return i;
  }
  return -1;
}

export function handleClick(world, x, y) {
  if (world.screen === 'title') {
    if (x > 480 && x < 800 && y > 360 && y < 412) world.screen = 'play';
    return;
  }
  if (world.screen === 'profit') {
    if (x > 520 && x < 760 && y > 352 && y < 396) nextDay(world);
    return;
  }
  // End Day button
  if (x >= 1080 && x <= 1260 && y >= 7 && y <= 37) { endDay(world); return; }
  // Build menu
  if (x >= PANEL_X + 12 && x <= PANEL_X + PANEL_W - 12) {
    for (let i = 0; i < 4; i++) {
      const by = 92 + i * 78;
      if (y >= by && y < by + 68) { world.selected = BUILD_ORDER[i]; return; }
    }
  }
  // Plot slot
  const slot = slotAt(x, y);
  if (slot >= 0) buildAt(world, slot);
}
