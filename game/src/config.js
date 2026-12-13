// Lantern Tide — species, spots and gear tables. Every name here is original.
export const W = 1280, H = 720;
export const WATER_Y = 430;

export const SPOTS = [
  { id: 'reeds', name: 'Reed Shallows', depth: '0.5-2 m', tint: '#2e8f86', hint: 'fast dawn bites' },
  { id: 'pool', name: 'Lantern Pool', depth: '3-7 m', tint: '#1d6f8e', hint: 'heavy dusk fish' },
  { id: 'falls', name: 'Rocky Falls', depth: '1-4 m', tint: '#3a9db8', hint: 'sideways fighters' },
];

export const SPECIES = [
  { id: 'dawn-minnow', name: 'Dawn Minnow', spot: 'reeds', minKg: 0.1, maxKg: 0.5, price: 4, fight: 0.25, body: '#f2c14e', belly: '#fff3c4', fin: '#e07b39', pattern: 'stripe' },
  { id: 'reed-perch', name: 'Reed Perch', spot: 'reeds', minKg: 0.4, maxKg: 1.6, price: 11, fight: 0.45, body: '#7fb069', belly: '#e8f5d8', fin: '#386641', pattern: 'bars' },
  { id: 'glass-eel', name: 'Glass Eel', spot: 'reeds', minKg: 0.3, maxKg: 1.1, price: 18, fight: 0.55, body: '#a8dadc', belly: '#f1faee', fin: '#457b9d', pattern: 'long' },
  { id: 'lantern-carp', name: 'Lantern Carp', spot: 'pool', minKg: 1.8, maxKg: 6.5, price: 26, fight: 0.7, body: '#e76f51', belly: '#ffe8d6', fin: '#9d3b26', pattern: 'scales' },
  { id: 'moon-catfish', name: 'Moon Catfish', spot: 'pool', minKg: 2.5, maxKg: 9.0, price: 38, fight: 0.85, body: '#5e548e', belly: '#cfc7e8', fin: '#352c5e', pattern: 'whiskers' },
  { id: 'ember-koi', name: 'Ember Koi', spot: 'pool', minKg: 1.2, maxKg: 4.2, price: 64, fight: 0.65, body: '#f4f1de', belly: '#ffffff', fin: '#e07a5f', pattern: 'spots' },
  { id: 'falls-trout', name: 'Falls Trout', spot: 'falls', minKg: 0.6, maxKg: 2.8, price: 22, fight: 0.75, body: '#81b29a', belly: '#f2cc8f', fin: '#3d405b', pattern: 'speckle' },
  { id: 'stone-sturgeon', name: 'Stone Sturgeon', spot: 'falls', minKg: 3.0, maxKg: 11.0, price: 55, fight: 1.0, body: '#6c757d', belly: '#dee2e6', fin: '#343a40', pattern: 'plates' },
];

export const GEAR = [
  { id: 'rod', name: 'Bamboo Rod > Cedar Rod', cost: 60, desc: '+25% cast power, softer tension' },
  { id: 'lure', name: 'Cork Bobber > Firefly Lure', cost: 45, desc: 'Bites sooner, rarer fish notice you' },
  { id: 'line', name: 'Hemp Line > Silk Line', cost: 80, desc: 'Tension red zone shrinks' },
  { id: 'net', name: 'Woven Creel > Cedar Creel', cost: 35, desc: 'Fish keep +20% value at market' },
];

export const TIMES = ['Dawn 05:40', 'Morning 08:10', 'Midday 12:30', 'Afternoon 15:50', 'Dusk 18:20', 'Lantern-lit 19:40'];
export function speciesAtSpot(spotId) { return SPECIES.filter(s => s.spot === spotId); }
export function fishValue(species, kg, creelLevel) {
  return Math.max(1, Math.round(species.price * (0.55 + kg / species.maxKg) * (1 + creelLevel * 0.2)));
}
