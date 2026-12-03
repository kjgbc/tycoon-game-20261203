// Noodle House Tycoon — configuration.
// An original restaurant tycoon. All art is drawn in code; no images,
// fonts or sounds are loaded from anywhere.
export const VIEW = { width: 1280, height: 480 };
export const TOP_BAR = 44;

// Plot: 3x3 buildable slots on the left.
export const PLOT = { x: 24, y: 86, cols: 3, rows: 3, cell: 108, gap: 8 };
export const PANEL_X = 440;
export const PANEL_W = 300;
export const LOG_X = 764;
export const LOG_W = 492;

// Building types: id, name, glyph, colour, cost ($), income effect.
export const BUILDINGS = {
  table: { name: 'Table', glyph: '▣', color: '#c98a4b', cost: 80, desc: 'Seats 2 customers' },
  stall: { name: 'Noodle Stall', glyph: '🍜', color: '#e07a5f', cost: 150, desc: 'Cooks noodles: $12 / order' },
  drink: { name: 'Drink Stand', glyph: '🥤', color: '#5aa9e6', cost: 120, desc: 'Sells drinks: +$5 / order' },
  plant: { name: 'Lucky Plant', glyph: '❀', color: '#7fb069', cost: 40, desc: '+1 star rating, happier guests' },
};
export const BUILD_ORDER = ['table', 'stall', 'drink', 'plant'];
export const WAGE_PER_BUILDING = 15; // $ per building per day (staff + upkeep)
export const NOODLE_PRICE = 12;
export const DRINK_PRICE = 5;
export const DAY_SECONDS = 45; // one game day at 1x speed

export const CUSTOMER_NAMES = ['Ari', 'Ben', 'Cleo', 'Dev', 'Ema', 'Finn', 'Gia', 'Hugo', 'Ivy', 'Jay', 'Kai', 'Lena', 'Milo', 'Nia', 'Omar', 'Pia'];
export const CUSTOMER_COLORS = ['#e07a5f', '#81b29a', '#f2cc8f', '#6d9dc5', '#c08497', '#90be6d', '#f28482', '#84a59d', '#e9c46a', '#b5838d', '#8ecae6', '#ffb703', '#a3b18a', '#f4a261', '#e76f51', '#2a9d8f'];
