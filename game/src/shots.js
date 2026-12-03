// Screenshot scenes (?shot=start|build|customers|profit): deterministic
// preset states so the 4 screenshots show the game's full range.
import { buildAt, endDay } from './world.js';

export function applyShot(world, shot) {
  if (shot === 'start') { world.screen = 'title'; return; }
  if (shot === 'build') {
    world.screen = 'play';
    world.selected = 'stall';
    world.slots[0].building = 'table';
    world.slots[1].building = 'table';
    world.slots[3].building = 'stall';
    world.slots[4].building = 'drink';
    world.money = 220;
    return;
  }
  if (shot === 'customers') {
    world.screen = 'play';
    world.slots[0].building = 'table';
    world.slots[1].building = 'table';
    world.slots[2].building = 'table';
    world.slots[3].building = 'stall';
    world.slots[4].building = 'drink';
    world.slots[6].building = 'plant';
    world.money = 486; world.dayIncome = 186; world.served = 12; world.happy = 11;
    world.time = 22;
    world.customers = [
      { name: 'Ari', color: '#e07a5f', table: world.slots[0], state: 'eating', x: 78, y: 140, tx: 78, ty: 140, timer: 2, paid: 0, mood: 'ok' },
      { name: 'Ben', color: '#81b29a', table: world.slots[0], state: 'eating', x: 104, y: 158, tx: 104, ty: 158, timer: 1, paid: 0, mood: 'ok' },
      { name: 'Cleo', color: '#f2cc8f', table: world.slots[1], state: 'waiting', x: 194, y: 140, tx: 194, ty: 140, timer: 3, paid: 0, mood: 'ok' },
      { name: 'Dev', color: '#6d9dc5', table: world.slots[2], state: 'walking', x: 300, y: 400, tx: 310, ty: 140, timer: 0, paid: 0, mood: 'ok' },
      { name: 'Ema', color: '#c08497', table: world.slots[1], state: 'eating', x: 220, y: 158, tx: 220, ty: 158, timer: 2, paid: 0, mood: 'ok' },
    ];
    world.log.push('Day 1 — Ari paid $17 and left happy.');
    world.log.push('Day 1 — Ben paid $12 and left happy.');
    return;
  }
  if (shot === 'profit') {
    world.screen = 'play';
    world.slots[0].building = 'table';
    world.slots[1].building = 'table';
    world.slots[3].building = 'stall';
    world.slots[4].building = 'drink';
    world.money = 300; world.dayIncome = 186; world.served = 14; world.happy = 12; world.angry = 2;
    endDay(world);
    return;
  }
}
