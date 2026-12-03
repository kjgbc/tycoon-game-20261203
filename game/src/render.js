// Noodle House Tycoon — rendering (canvas 2D, all art drawn in code).
import { BUILDINGS, BUILD_ORDER, LOG_W, LOG_X, PANEL_W, PANEL_X, PLOT, TOP_BAR, VIEW } from './config.js';
import { countBuilt, slotCenter } from './world.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

export function draw(ctx, world) {
  ctx.fillStyle = '#241d18'; ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  drawTopBar(ctx, world);
  if (world.screen === 'title') { drawTitle(ctx, world); return; }
  drawPlot(ctx, world);
  drawBuildPanel(ctx, world);
  drawLog(ctx, world);
  drawCustomers(ctx, world);
  if (world.screen === 'profit' && world.profit) drawProfit(ctx, world);
}

function drawTopBar(ctx, world) {
  ctx.fillStyle = '#3a2c22'; ctx.fillRect(0, 0, VIEW.width, TOP_BAR);
  ctx.fillStyle = '#f2cc8f'; ctx.font = 'bold 20px sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('🍜 Noodle House Tycoon', 16, TOP_BAR / 2 + 1);
  ctx.fillStyle = '#fff'; ctx.font = '16px sans-serif';
  ctx.fillText(`💰 $${world.money}`, 300, TOP_BAR / 2 + 1);
  ctx.fillText(`📅 Day ${world.day}`, 430, TOP_BAR / 2 + 1);
  ctx.fillText(`😊 Served ${world.served}  ★ ${world.rating}/5`, 560, TOP_BAR / 2 + 1);
  ctx.fillText(`⏱ ${Math.max(0, 45 - Math.floor(world.time))}s left`, 800, TOP_BAR / 2 + 1);
  // End Day button
  ctx.fillStyle = '#e07a5f'; roundRect(ctx, 1080, 7, 180, 30, 6); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('End Day ▶', 1170, TOP_BAR / 2 + 1);
  ctx.textAlign = 'left';
}

function drawTitle(ctx, world) {
  ctx.fillStyle = 'rgba(20,14,10,0.55)'; ctx.fillRect(0, TOP_BAR, VIEW.width, VIEW.height - TOP_BAR);
  ctx.fillStyle = '#f2cc8f'; ctx.font = 'bold 54px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('🍜 NOODLE HOUSE', VIEW.width / 2, 170);
  ctx.fillText('TYCOON', VIEW.width / 2, 232);
  ctx.fillStyle = '#fff'; ctx.font = '20px sans-serif';
  ctx.fillText('Build tables and stalls, serve hungry customers, and turn a profit!', VIEW.width / 2, 290);
  ctx.fillText('Click a building, then click an empty plot slot. Customers need a Table + a Noodle Stall.', VIEW.width / 2, 322);
  ctx.fillStyle = '#e07a5f'; roundRect(ctx, VIEW.width / 2 - 160, 360, 320, 52, 10); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 22px sans-serif';
  ctx.fillText('▶  Open the Restaurant', VIEW.width / 2, 387);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#cbb'; ctx.font = '14px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('Keyboard: 1-4 pick a building · Space pause · E end day', VIEW.width / 2, 450);
  ctx.textAlign = 'left';
}

function drawPlot(ctx, world) {
  ctx.fillStyle = '#2e2620'; roundRect(ctx, 12, 52, 412, 416, 10); ctx.fill();
  ctx.fillStyle = '#f2cc8f'; ctx.font = 'bold 16px sans-serif';
  ctx.fillText('🏠 Your Restaurant Plot', 24, 72);
  for (let i = 0; i < world.slots.length; i++) {
    const slot = world.slots[i];
    const x = PLOT.x + slot.col * (PLOT.cell + PLOT.gap);
    const y = PLOT.y + slot.row * (PLOT.cell + PLOT.gap);
    ctx.fillStyle = world.hoverSlot === i ? '#4a3a2c' : '#3a2f26';
    roundRect(ctx, x, y, PLOT.cell, PLOT.cell, 8); ctx.fill();
    ctx.strokeStyle = '#6b543a'; ctx.lineWidth = 2; ctx.stroke();
    if (slot.building) {
      const def = BUILDINGS[slot.building];
      ctx.fillStyle = def.color; ctx.font = '44px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(def.glyph, x + PLOT.cell / 2, y + PLOT.cell / 2 + 2);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 13px sans-serif';
      ctx.fillText(def.name, x + PLOT.cell / 2, y + PLOT.cell - 16);
      ctx.textAlign = 'left';
    } else {
      ctx.fillStyle = '#8a7a68'; ctx.font = '28px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('+', x + PLOT.cell / 2, y + PLOT.cell / 2 + 8);
      ctx.textAlign = 'left';
    }
  }
  // Door at the bottom of the plot
  ctx.fillStyle = '#5aa9e6'; ctx.font = '13px sans-serif';
  ctx.fillText('🚪 Customers enter here', 24, 448);
}

function drawBuildPanel(ctx, world) {
  ctx.fillStyle = '#2e2620'; roundRect(ctx, PANEL_X, 52, PANEL_W, 416, 10); ctx.fill();
  ctx.fillStyle = '#f2cc8f'; ctx.font = 'bold 16px sans-serif';
  ctx.fillText('🔨 Build Menu', PANEL_X + 14, 74);
  BUILD_ORDER.forEach((id, i) => {
    const def = BUILDINGS[id];
    const y = 92 + i * 78;
    const sel = world.selected === id;
    ctx.fillStyle = sel ? '#5a4632' : '#3a2f26';
    roundRect(ctx, PANEL_X + 12, y, PANEL_W - 24, 68, 8); ctx.fill();
    if (sel) { ctx.strokeStyle = '#f2cc8f'; ctx.lineWidth = 2; ctx.stroke(); }
    ctx.fillStyle = def.color; ctx.font = '30px sans-serif'; ctx.textAlign = 'left';
    ctx.fillText(def.glyph, PANEL_X + 24, y + 40);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 15px sans-serif';
    ctx.fillText(`${def.name}  —  $${def.cost}`, PANEL_X + 66, y + 24);
    ctx.fillStyle = '#cbb'; ctx.font = '12px sans-serif';
    ctx.fillText(def.desc, PANEL_X + 66, y + 46);
    ctx.fillStyle = '#8ecae6'; ctx.font = '12px sans-serif';
    ctx.fillText(`Built: ${countBuilt(world, id)}`, PANEL_X + 66, y + 62);
  });
  ctx.fillStyle = '#cbb'; ctx.font = '13px sans-serif';
  ctx.fillText('Tip: 1 Table + 1 Stall = first', PANEL_X + 14, 424);
  ctx.fillText('paying customer. Plants lift', PANEL_X + 14, 444);
  ctx.fillText('your ★ rating.', PANEL_X + 14, 462);
}

function drawLog(ctx, world) {
  ctx.fillStyle = '#2e2620'; roundRect(ctx, LOG_X, 52, LOG_W, 416, 10); ctx.fill();
  ctx.fillStyle = '#f2cc8f'; ctx.font = 'bold 16px sans-serif';
  ctx.fillText('🧾 Customers & Staff', LOG_X + 14, 74);
  ctx.fillStyle = '#fff'; ctx.font = '14px sans-serif';
  world.log.slice(-6).forEach((line, i) => ctx.fillText('• ' + line.slice(0, 58), LOG_X + 14, 104 + i * 24));
  // Staff view: the cook and the waiters on duty
  const y0 = 260;
  ctx.fillStyle = '#f2cc8f'; ctx.font = 'bold 15px sans-serif';
  ctx.fillText('👨‍🍳 Staff on duty', LOG_X + 14, y0);
  ctx.fillStyle = '#fff'; ctx.font = '14px sans-serif';
  const stalls = countBuilt(world, 'stall'), tables = countBuilt(world, 'table'), drinks = countBuilt(world, 'drink');
  ctx.fillText(`Cooks: ${stalls}  ·  Waiters: ${tables}  ·  Bar: ${drinks}`, LOG_X + 14, y0 + 26);
  ctx.fillText(`Today: income $${world.dayIncome}  ·  wages $${world.slots.filter((s) => s.building).length * 15}/day`, LOG_X + 14, y0 + 52);
  ctx.fillText(`Customers in house: ${world.customers.length}`, LOG_X + 14, y0 + 78);
  ctx.fillText('Press E or click End Day for the', LOG_X + 14, y0 + 118);
  ctx.fillText('profit screen.', LOG_X + 14, y0 + 140);
}

function drawCustomers(ctx, world) {
  for (const c of world.customers) {
    ctx.fillStyle = c.color;
    ctx.beginPath(); ctx.arc(c.x, c.y - 8, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(c.x - 9, c.y + 2, 18, 16);
    ctx.fillStyle = '#fff'; ctx.font = '11px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(c.name, c.x, c.y + 32);
    if (c.state === 'eating') { ctx.fillText('🍜', c.x, c.y - 22); }
    else if (c.state === 'waiting') { ctx.fillText('⏳', c.x, c.y - 22); }
    else if (c.state === 'leaving' && c.mood === 'happy') { ctx.fillText('😊', c.x, c.y - 22); }
    else if (c.state === 'leaving') { ctx.fillText('😠', c.x, c.y - 22); }
    ctx.textAlign = 'left';
  }
}

function drawProfit(ctx, world) {
  const p = world.profit;
  ctx.fillStyle = 'rgba(15,10,8,0.72)'; ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const x = 390, y = 60, w = 500, h = 360;
  ctx.fillStyle = '#f7ead2'; roundRect(ctx, x, y, w, h, 14); ctx.fill();
  ctx.fillStyle = '#241d18'; ctx.font = 'bold 30px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(`📊 Day ${p.day} — Profit Report`, x + w / 2, y + 48);
  ctx.font = '20px sans-serif'; ctx.textAlign = 'left';
  const rows = [
    [`Income from customers`, `$${p.income}`],
    [`Wages & upkeep`, `-$${p.expenses}`],
    [`Profit`, `$${p.profit}`],
    [`Customers served`, `${p.served}`],
    [`Happy / angry`, `${p.happy} / ${p.angry}`],
    [`Rating`, `★ ${p.rating}/5`],
    [`Money now`, `$${p.money}`],
  ];
  rows.forEach(([label, val], i) => {
    const ry = y + 86 + i * 28;
    ctx.fillStyle = '#241d18'; ctx.fillText(label, x + 40, ry);
    ctx.fillStyle = i === 2 ? (p.profit >= 0 ? '#2a7a3b' : '#c0392b') : '#241d18';
    ctx.font = i === 2 ? 'bold 20px sans-serif' : '20px sans-serif';
    ctx.textAlign = 'right'; ctx.fillText(val, x + w - 40, ry); ctx.textAlign = 'left'; ctx.font = '20px sans-serif';
  });
  ctx.fillStyle = '#e07a5f'; roundRect(ctx, x + 130, y + 292, 240, 44, 8); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 18px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('▶  Start Day ' + (p.day + 1), x + w / 2, y + 320);
  ctx.textAlign = 'left';
}
