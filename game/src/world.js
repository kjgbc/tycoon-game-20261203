// Noodle House Tycoon — world state and simulation.
// Screens: 'title' | 'play' | 'profit'. Customers walk in, sit at a table,
// order noodles (needs a stall), pay, and leave happy or angry.
import { BUILDINGS, CUSTOMER_COLORS, CUSTOMER_NAMES, DAY_SECONDS, DRINK_PRICE, NOODLE_PRICE, PLOT, WAGE_PER_BUILDING } from './config.js';
import { makeRng, pick } from './random.js';

export function newWorld() {
  const rng = makeRng(20261203);
  const slots = [];
  for (let r = 0; r < PLOT.rows; r++) {
    for (let c = 0; c < PLOT.cols; c++) slots.push({ row: r, col: c, building: null });
  }
  return {
    screen: 'title', day: 1, money: 300, time: 0, speed: 1, paused: false,
    slots, customers: [], log: ['Welcome to Noodle House Tycoon!', 'Build a Table and a Noodle Stall, then open the doors.'],
    dayIncome: 0, dayExpenses: 0, served: 0, happy: 0, angry: 0,
    selected: 'table', hoverSlot: -1, spawnTimer: 2.5, nextCustomer: 0,
    profit: null, rng, rating: 3,
  };
}

export function slotCenter(slot) {
  return {
    x: PLOT.x + slot.col * (PLOT.cell + PLOT.gap) + PLOT.cell / 2,
    y: PLOT.y + slot.row * (PLOT.cell + PLOT.gap) + PLOT.cell / 2,
  };
}

export function countBuilt(world, id) {
  return world.slots.filter((s) => s.building === id).length;
}

export function buildAt(world, index) {
  const slot = world.slots[index];
  if (!slot || slot.building) return false;
  const def = BUILDINGS[world.selected];
  if (world.money < def.cost) { log(world, `Not enough money for a ${def.name} ($${def.cost}).`); return false; }
  world.money -= def.cost;
  slot.building = world.selected;
  log(world, `Built a ${def.name} for $${def.cost}.`);
  return true;
}

export function log(world, msg) {
  world.log.push(`Day ${world.day} — ${msg}`);
  if (world.log.length > 7) world.log.shift();
}

function spawnCustomer(world) {
  const tables = world.slots.filter((s) => s.building === 'table');
  if (tables.length === 0) return;
  const free = tables.filter((t) => !world.customers.some((c) => c.table === t && c.state !== 'leaving'));
  if (free.length === 0) return;
  const table = free[Math.floor(world.rng() * free.length)];
  const name = pick(world.rng, CUSTOMER_NAMES);
  const color = pick(world.rng, CUSTOMER_COLORS);
  const c = slotCenter(table);
  world.customers.push({
    name, color, table, state: 'walking', x: 40, y: 440, tx: c.x, ty: c.y,
    timer: 0, paid: 0, mood: 'ok',
  });
  world.nextCustomer++;
}

export function endDay(world) {
  const buildings = world.slots.filter((s) => s.building).length;
  const wages = buildings * WAGE_PER_BUILDING;
  world.money -= wages;
  world.dayExpenses = wages;
  const total = world.served + world.angry;
  world.rating = total === 0 ? 3 : Math.max(1, Math.min(5, Math.round(1 + (4 * world.happy) / Math.max(1, total))));
  world.profit = {
    day: world.day, income: world.dayIncome, expenses: wages,
    profit: world.dayIncome - wages, served: world.served, happy: world.happy, angry: world.angry,
    rating: world.rating, money: world.money,
  };
  world.screen = 'profit';
  log(world, `Day ${world.day} ended: profit $${world.dayIncome - wages}.`);
}

export function nextDay(world) {
  world.day++;
  world.time = 0;
  world.dayIncome = 0; world.dayExpenses = 0; world.served = 0; world.happy = 0; world.angry = 0;
  world.customers = []; world.profit = null; world.screen = 'play';
  log(world, `Day ${world.day} begins. Customers are hungry!`);
}

export function step(world, dt) {
  if (world.screen !== 'play' || world.paused) return;
  const sdt = dt * world.speed;
  world.time += sdt;
  if (world.time >= DAY_SECONDS) { endDay(world); return; }

  // Spawn a customer every ~2.5s, faster as days pass and rating rises.
  world.spawnTimer -= sdt;
  if (world.spawnTimer <= 0) {
    spawnCustomer(world);
    const base = Math.max(1.2, 2.8 - world.day * 0.15 - world.rating * 0.1);
    world.spawnTimer = base + world.rng() * 1.5;
  }

  const hasStall = countBuilt(world, 'stall') > 0;
  const hasDrink = countBuilt(world, 'drink') > 0;
  for (const c of world.customers) {
    if (c.state === 'walking') {
      const dx = c.tx - c.x, dy = c.ty - c.y, d = Math.hypot(dx, dy);
      const stepLen = 140 * sdt;
      if (d <= stepLen) { c.x = c.tx; c.y = c.ty; c.state = hasStall ? 'eating' : 'waiting'; c.timer = hasStall ? 3 : 5; }
      else { c.x += (dx / d) * stepLen; c.y += (dy / d) * stepLen; }
    } else if (c.state === 'eating' || c.state === 'waiting') {
      c.timer -= sdt;
      if (c.timer <= 0) {
        if (c.state === 'eating') {
          let pay = NOODLE_PRICE + (hasDrink ? DRINK_PRICE : 0);
          world.money += pay; world.dayIncome += pay; world.served++; world.happy++;
          c.paid = pay; c.mood = 'happy';
          log(world, `${c.name} paid $${pay} and left happy.`);
        } else {
          world.angry++; c.mood = 'angry';
          log(world, `${c.name} left angry — no Noodle Stall!`);
        }
        c.state = 'leaving'; c.tx = 40; c.ty = 440;
      }
    } else if (c.state === 'leaving') {
      const dx = c.tx - c.x, dy = c.ty - c.y, d = Math.hypot(dx, dy);
      const stepLen = 160 * sdt;
      if (d <= stepLen) c.gone = true;
      else { c.x += (dx / d) * stepLen; c.y += (dy / d) * stepLen; }
    }
  }
  world.customers = world.customers.filter((c) => !c.gone);
}
