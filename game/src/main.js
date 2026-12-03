// Noodle House Tycoon — entry point: game loop + ?shot= scenes.
import { VIEW } from './config.js';
import { newWorld, step } from './world.js';
import { draw } from './render.js';
import { attachInput } from './input.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const world = newWorld();
attachInput(canvas, world);

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) applyShot(world, shot);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  step(world, dt);
  draw(ctx, world);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
