// Island Life — game data: items, critters, recipes, shop, villagers, daily tasks
export const FRUITS = [
  { id: 'peach', name: 'Sunpeach', col: '#ffa25c' }, { id: 'apple', name: 'Apple', col: '#e8463c' }, { id: 'pear', name: 'Pear', col: '#c9d45a' },
  { id: 'cherry', name: 'Cherries', col: '#d9234a' }, { id: 'orange', name: 'Orange', col: '#ff9a1f' },
];

export const FISH = [
  { id: 'mackerel', model: 'Tang', name: 'Horse mackerel', where: 'sea', size: 1, price: 150, w: 40, col: '#8fa9c4', q: 'It’s… a horse? No, a fish. Phew.' },
  { id: 'seabass', model: 'CoralGrouper', name: 'Sea bass', where: 'sea', size: 3, price: 400, w: 30, col: '#6d7f99', q: 'A sea bass! Again! Classic.' },
  { id: 'dab', model: 'Flatfish', s: ['winter','spring','autumn'], name: 'Dab', where: 'sea', size: 2, price: 300, w: 18, col: '#b59a76', q: 'A dab! It’s very flat about it.' },
  { id: 'puffer', model: 'Puffer', s: ['winter','summer'], name: 'Puffer fish', where: 'sea', size: 2, price: 250, w: 10, col: '#e8d27a', h: [18, 4], q: 'A puffer fish! Don’t take it personally.' },
  { id: 'snapper', model: 'RedSnapper', name: 'Red snapper', where: 'sea', size: 2, price: 3000, w: 4, col: '#e2503f', q: 'A red snapper! It looks a bit snappy.' },
  { id: 'tuna', model: 'Tuna', s: ['winter','autumn'], name: 'Tuna', where: 'sea', size: 4, price: 7000, w: 1.5, far: 1, col: '#3c5a86', q: 'A TUNA! My arms are shaking!' },
  { id: 'clownfish', model: 'Clownfish', name: 'Clownfish', where: 'sea', s: ['spring', 'summer', 'autumn'], size: 1, price: 650, w: 14, col: '#f07a2a', q: 'A clownfish! It’s not joking around.' },
  { id: 'zebraclown', model: 'ZebraClownFish', name: 'Zebra clownfish', where: 'sea', size: 1, price: 1200, w: 5, col: '#e86a3a', q: 'A zebra clownfish! Stripes AND jokes.' },
  { id: 'bluetang', model: 'BlueTang', name: 'Blue tang', where: 'sea', s: ['spring', 'summer', 'autumn'], size: 1, price: 1000, w: 9, col: '#3a6ad0', q: 'A blue tang! Just keep swimming… into my net.' },
  { id: 'yellowtang', model: 'YellowTang', name: 'Yellow tang', where: 'sea', s: ['summer'], size: 1, price: 900, w: 9, col: '#f2c230', q: 'A yellow tang! Sunshine with fins.' },
  { id: 'moorish', model: 'MoorishIdol', name: 'Moorish idol', where: 'sea', s: ['summer'], size: 2, price: 1500, w: 6, col: '#e8d27a', q: 'A Moorish idol! A true reef celebrity.' },
  { id: 'butterflyfish', model: 'ButterflyFish', name: 'Butterfly fish', where: 'sea', s: ['spring', 'summer'], size: 1, price: 1000, w: 8, col: '#f0e06a', q: 'A butterfly fish! It swims like it flutters.' },
  { id: 'parrotfish', model: 'ParrotFish', name: 'Parrotfish', where: 'sea', s: ['spring', 'summer'], size: 2, price: 1200, w: 7, col: '#3ab89a', q: 'A parrotfish! It didn’t repeat a word I said.' },
  { id: 'cardinal', model: 'CardinalFish', name: 'Cardinalfish', where: 'sea', size: 1, price: 600, w: 12, col: '#d84a3a', q: 'A cardinalfish! Small but very important.' },
  { id: 'gramma', model: 'RoyalGramma', name: 'Royal gramma', where: 'sea', size: 0, price: 1100, w: 6, col: '#9a4ad0', q: 'A royal gramma! Bow down, everyone.' },
  { id: 'cowfish', model: 'Cowfish', name: 'Cowfish', where: 'sea', size: 1, price: 800, w: 8, col: '#e8c84a', q: 'A cowfish! It mooed. I’m almost sure.' },
  { id: 'lionfish', model: 'Lionfish', name: 'Lionfish', where: 'sea', h: [17, 6], size: 2, price: 1800, w: 5, col: '#d86a4a', q: 'A lionfish! Hear it roar… quietly.' },
  { id: 'blacklion', model: 'BlackLionFish', name: 'Black lionfish', where: 'sea', h: [20, 4], size: 2, price: 2500, w: 2, col: '#4a4a52', q: 'A black lionfish! The night’s fanciest fish.' },
  { id: 'mandarin', model: 'MandarinFish', name: 'Mandarinfish', where: 'sea', h: [16, 4], size: 0, price: 2200, w: 3, col: '#3a8ad0', q: 'A mandarinfish! It’s wearing every colour at once.' },
  { id: 'humphead', model: 'Humphead', name: 'Humphead wrasse', where: 'sea', far: 1, size: 3, price: 3500, w: 2, col: '#4a8ad0', q: 'A humphead wrasse! Look at that forehead!' },
  { id: 'anglerfish', model: 'Anglerfish', name: 'Anglerfish', where: 'sea', h: [19, 5], size: 2, price: 2500, w: 2, col: '#7a4a3a', q: 'An anglerfish! It brought its own night light.' },
  { id: 'turbot', model: 'Turbot', name: 'Turbot', where: 'sea', s: ['autumn', 'winter'], size: 2, price: 1600, w: 4, col: '#a89070', q: 'A turbot! Flat out amazing.' },
  { id: 'blobfish', model: 'Blobfish', name: 'Blobfish', where: 'sea', far: 1, s: ['autumn', 'winter'], h: [20, 5], size: 2, price: 4000, w: 1, col: '#f0b0b8', q: 'A blobfish! It’s having a rough day.' },
  { id: 'sunfish', model: 'Sunfish', name: 'Ocean sunfish', where: 'sea', far: 1, s: ['summer'], size: 4, price: 4000, w: 1.2, col: '#c8ccd4', q: 'An ocean sunfish! It’s the size of a door!' },
  { id: 'swordfish', model: 'Swordfish', name: 'Swordfish', where: 'sea', far: 1, s: ['winter', 'spring'], size: 4, price: 5000, w: 1.5, col: '#5a7aa8', q: 'A swordfish! En garde!' },
  { id: 'shark', model: 'Shark', name: 'Shark', where: 'sea', far: 1, s: ['summer'], size: 4, price: 8000, w: 1, col: '#6a7a8a', q: 'A SHARK! Good thing I’m on dry land!' },
  { id: 'goblinshark', model: 'GoblinShark', name: 'Goblin shark', where: 'sea', far: 1, s: ['winter'], h: [20, 4], size: 4, price: 12000, w: 0.6, col: '#d8a0a8', q: 'A GOBLIN SHARK! What a face!' },
  { id: 'carp', name: 'Crucian carp', where: 'river', size: 1, price: 160, w: 35, col: '#a7a07a', q: 'A crucian carp! Crucial catch.' },
  { id: 'dace', name: 'Dace', where: 'river', size: 2, price: 240, w: 25, col: '#9fb2b8', q: 'A dace! Face to face with a dace.' },
  { id: 'chub', name: 'Pale chub', where: 'river', size: 1, price: 200, w: 20, col: '#c6cfd4', q: 'A pale chub! It could use some sun.' },
  { id: 'trout', s: ['spring','autumn','winter'], name: 'Rainbow trout', where: 'river', size: 2, price: 800, w: 7, col: '#d98fa0', h: [16, 9], q: 'A rainbow trout! Every colour, one fish.' },
  { id: 'goldtrout', name: 'Golden trout', where: 'river', high: 1, size: 2, price: 15000, w: 3, col: '#f2c230', q: 'A GOLDEN TROUT! Up here in the highlands!' },
  { id: 'salmon', name: 'Salmon', where: 'river', s: ['autumn'], size: 3, price: 700, w: 12, col: '#d87f6a', q: 'A salmon! It swam a long way to meet me.' },
  { id: 'tetra', model: 'Tetra', name: 'Neon tetra', where: 'river', s: ['spring', 'summer'], size: 0, price: 500, w: 12, col: '#3ac0e0', q: 'A neon tetra! It’s glowing with pride.' },
  { id: 'catfish', model: 'ArmoredCatfish', name: 'Armoured catfish', where: 'river', size: 1, price: 900, w: 6, col: '#8a7a5a', q: 'An armoured catfish! Ready for battle.' },
  { id: 'piranha', model: 'Piranha', name: 'Piranha', where: 'river', s: ['summer'], h: [9, 16], size: 2, price: 2500, w: 3, col: '#6a7ab8', q: 'A piranha! Keep it away from my fingers!' },
  { id: 'tadpole', s: ['spring','summer'], name: 'Tadpole', where: 'pond', size: 0, price: 100, w: 30, col: '#4b4f4a', q: 'A tadpole! Future frog, present wiggle.' },
  { id: 'frog', s: ['spring','summer'], name: 'Frog', where: 'pond', size: 1, price: 120, w: 28, col: '#5fae4a', q: 'A frog! It ribbits in approval.' },
  { id: 'goldfish', model: 'Goldfish', name: 'Goldfish', where: 'pond', size: 0, price: 1300, w: 6, col: '#ff8b2a', q: 'A goldfish! Worth its weight in… well.' },
  { id: 'betta', model: 'Betta', name: 'Betta', where: 'pond', size: 1, price: 1200, w: 5, col: '#d04a6a', q: 'A betta! It’s ready for its close-up.' },
  { id: 'bluegold', model: 'BlueGoldfish', name: 'Blue goldfish', where: 'pond', size: 0, price: 1500, w: 3, col: '#4a7ad0', q: 'A blue goldfish! Wait, is that allowed?' },
  { id: 'flowerhorn', model: 'FlowerHorn', name: 'Flowerhorn', where: 'pond', size: 2, price: 2000, w: 2, col: '#d06a4a', q: 'A flowerhorn! What a fancy forehead.' },
  { id: 'blackbass', name: 'Black bass', where: 'pond', size: 3, price: 400, w: 22, col: '#3b4a3a', q: 'A black bass! Moody and magnificent.' },
  { id: 'koi', model: 'Koi', name: 'Koi', where: 'pond', size: 2, price: 4000, w: 3, col: '#f4f1ea', h: [16, 9], q: 'A koi! So elegant I feel underdressed.' },
];
export const BUGS = [
  { id: 'whitebfly', s: ['spring','summer','autumn'], name: 'Cabbage white', type: 'fly', price: 160, w: 30, h: [4, 19], col: '#ffffff', near: 'flower', shape: 'bfly' },
  { id: 'yellowbfly', s: ['spring','summer'], name: 'Yellow butterfly', type: 'fly', price: 160, w: 25, h: [4, 19], col: '#ffe066', near: 'flower', shape: 'bfly' },
  { id: 'peacock', s: ['spring'], name: 'Peacock butterfly', type: 'fly', price: 2500, w: 3, h: [4, 19], col: '#4a7bd9', near: 'flower', shape: 'bfly' },
  { id: 'dragonfly', s: ['summer','autumn'], name: 'Dragonfly', type: 'fly', price: 230, w: 15, h: [8, 17], col: '#d94a3a', near: 'water', shape: 'dfly' },
  { id: 'moth', name: 'Moth', type: 'fly', price: 130, w: 22, h: [19, 4], col: '#d8c9a8', near: 'any', shape: 'bfly' },
  { id: 'firefly', s: ['spring','summer'], name: 'Firefly', type: 'fly', price: 300, w: 22, h: [19, 4], col: '#f6ff7a', near: 'water', shape: 'glow' },
  { id: 'ladybug', s: ['spring','autumn'], name: 'Ladybug', type: 'ground', price: 200, w: 15, h: [8, 17], col: '#e2392f', near: 'flower', shape: 'beetle' },
  { id: 'cricket', s: ['summer','autumn'], name: 'Cricket', type: 'ground', price: 130, w: 22, h: [17, 8], col: '#6f8d3a', near: 'any', shape: 'hopper' },
  { id: 'crab', name: 'Hermit crab', type: 'ground', price: 1000, w: 8, h: [19, 8], col: '#e98a6a', near: 'beach', shape: 'crab' },
  { id: 'pillbug', s: ['winter', 'spring', 'autumn'], name: 'Pill bug', type: 'ground', price: 250, w: 18, h: [0, 24], col: '#6b6f78', near: 'any', shape: 'beetle' },
  { id: 'snowbunting', s: ['winter'], name: 'Winter moth', type: 'fly', price: 400, w: 10, h: [6, 20], col: '#e9e2d2', near: 'any', shape: 'bfly' },
  // Seasonal collectibles that float about and are caught with the net (not logged as bugs)
  { id: 'petal', collect: 'petal', s: ['spring'], name: 'Cherry blossom petal', type: 'fly', price: 0, w: 40, h: [5, 19], col: '#f6b7cf', near: 'any', shape: 'petal' },
  { id: 'flake', collect: 'snowflake', s: ['winter'], name: 'Snowflake', type: 'fly', price: 0, w: 40, h: [0, 24], col: '#eaf6ff', near: 'any', shape: 'flake' },
  { id: 'beetle', s: ['summer'], name: 'Rhino beetle', type: 'tree', price: 1350, w: 6, h: [23, 8], col: '#3a2a24', shape: 'beetle' },
  { id: 'cicada', s: ['summer'], name: 'Robust cicada', type: 'tree', price: 250, w: 15, h: [8, 17], col: '#6b7a4a', shape: 'beetle' },
  { id: 'stick', s: ['summer','autumn'], name: 'Walking stick', type: 'tree', price: 600, w: 6, h: [4, 19], col: '#8a7a4a', shape: 'stick' },
];
export const LOGBUGS = () => BUGS.filter(b => !b.collect);
export const FOSSILS = [
  { id: 'amber', name: 'Amber', price: 1200, col: '#e8a53a' }, { id: 'ammonite', name: 'Ammonite', price: 1100, col: '#c9b48e' },
  { id: 'trilobite', name: 'Trilobite', price: 1300, col: '#9a8f80' }, { id: 'tooth', name: 'Shark tooth', price: 1000, col: '#efe6d2' },
  { id: 'fern', name: 'Fern fossil', price: 1000, col: '#a5a58a' }, { id: 'egg', name: 'Fossil egg', price: 1500, col: '#d8cdb5' },
];

const svg = s => s;
const ICON = {
  branch: svg('<path d="M6 31 32 11" stroke="#8a5a34" stroke-width="5" stroke-linecap="round"/><path d="M19 22l6 8" stroke="#8a5a34" stroke-width="3.5" stroke-linecap="round"/><ellipse cx="28" cy="31" rx="4" ry="2.4" fill="#6db85e"/>'),
  wood: '<rect x="6" y="14" width="28" height="12" rx="6" fill="#b07a4a"/><ellipse cx="30" cy="20" rx="4" ry="6" fill="#e2c08e" stroke="#8a5a34" stroke-width="1.5"/>',
  stone: '<path d="M8 28 12 15l10-5 9 6 2 12z" fill="#a6aeb2" stroke="#7d868a" stroke-width="2"/>',
  iron: '<path d="M9 27 13 16l9-4 8 6 1 9z" fill="#7f8a96" stroke="#55606b" stroke-width="2"/><path d="M15 19l5-2" stroke="#d6dde4" stroke-width="2.5"/>',
  clay: '<ellipse cx="20" cy="24" rx="13" ry="8" fill="#d98c5f"/><ellipse cx="17" cy="21" rx="5" ry="2" fill="#eaa77b"/>',
  shell: '<path d="M20 8C8 12 6 26 12 31h16c6-5 4-19-8-23z" fill="#f7c6c0" stroke="#d99a92" stroke-width="2"/><path d="M20 10l-4 21M20 10v21M20 10l4 21" stroke="#d99a92" stroke-width="1.5"/>',
  conch: '<path d="M10 28c-2-10 8-20 20-18-2 8-6 18-20 18z" fill="#f4b393" stroke="#d6866a" stroke-width="2"/><circle cx="25" cy="16" r="3" fill="#fff2e8"/>',
  coconut: '<circle cx="20" cy="22" r="11" fill="#7a5232"/><circle cx="16" cy="19" r="1.6" fill="#3b2818"/><circle cx="22" cy="18" r="1.6" fill="#3b2818"/>',
  tentkit: '<path d="M6 32 20 8l14 24z" fill="#5aa0d8"/><path d="M20 8l-3 24h6z" fill="#2f6e9e"/>',
  rod: '<path d="M8 33 31 8" stroke="#8a5a34" stroke-width="3" stroke-linecap="round"/><path d="M31 8v18" stroke="#999" stroke-width="1"/><circle cx="31" cy="28" r="3" fill="#e2503f"/>',
  rod2: '<path d="M8 33 31 8" stroke="#6a6a7a" stroke-width="3" stroke-linecap="round"/><path d="M31 8v18" stroke="#999" stroke-width="1"/><circle cx="12" cy="29" r="3" fill="#333"/><circle cx="31" cy="28" r="3" fill="#e2503f"/>',
  rod3: '<path d="M8 33 31 8" stroke="#c0392b" stroke-width="3" stroke-linecap="round"/><path d="M31 8v18" stroke="#999" stroke-width="1"/><circle cx="12" cy="29" r="3.5" fill="#f2c230"/><circle cx="31" cy="28" r="3" fill="#e2503f"/>',
  net: '<path d="M8 33 22 19" stroke="#8a5a34" stroke-width="3" stroke-linecap="round"/><circle cx="26" cy="14" r="8" fill="#ffffff88" stroke="#7a8a96" stroke-width="2"/>',
  axe: '<path d="M10 33 26 10" stroke="#8a5a34" stroke-width="3.5" stroke-linecap="round"/><path d="M22 8l9 4-5 8-7-5z" fill="#a6aeb2" stroke="#7d868a" stroke-width="1.5"/>',
  shovel: '<path d="M11 32 26 13" stroke="#8a5a34" stroke-width="3.5" stroke-linecap="round"/><path d="M24 8l8 6-4 6-8-5z" fill="#a6aeb2" stroke="#7d868a" stroke-width="1.5"/>',
  ladder: '<path d="M13 6v28M27 6v28" stroke="#b07a4a" stroke-width="3"/><path d="M13 12h14M13 20h14M13 28h14" stroke="#b07a4a" stroke-width="2.5"/>',
  seed: c => `<path d="M10 14h20v18H10z" fill="#f3e2b8" stroke="#c9b07a" stroke-width="2"/><circle cx="20" cy="22" r="5" fill="${c}"/><path d="M20 16v-6" stroke="#5fae5a" stroke-width="2"/>`,
  sapling: '<path d="M20 34V18" stroke="#8a5a34" stroke-width="3"/><circle cx="20" cy="14" r="8" fill="#5fae5a"/><ellipse cx="20" cy="34" rx="8" ry="2.5" fill="#a07850"/>',
  bait: '<ellipse cx="20" cy="24" rx="12" ry="7" fill="#c9a874"/><circle cx="15" cy="23" r="2" fill="#8a6a44"/><circle cx="24" cy="25" r="2" fill="#8a6a44"/>',
  chair: '<path d="M12 6v28M28 20v14M12 20h16" stroke="#b07a4a" stroke-width="3.5" stroke-linecap="round"/>',
  table: '<path d="M6 16h28M10 16v16M30 16v16" stroke="#b07a4a" stroke-width="4" stroke-linecap="round"/>',
  bench: '<path d="M5 20h30M8 20v12M32 20v12M5 13h30" stroke="#b07a4a" stroke-width="3.5" stroke-linecap="round"/>',
  fence: '<path d="M8 10v24M20 8v26M32 10v24M5 16h30M5 26h30" stroke="#c49a6a" stroke-width="3" stroke-linecap="round"/>',
  lantern: '<path d="M20 4v6" stroke="#55606b" stroke-width="2"/><rect x="13" y="10" width="14" height="18" rx="3" fill="#ffd34d" stroke="#8a5a34" stroke-width="2"/><path d="M14 33h12" stroke="#8a5a34" stroke-width="3"/>',
  firepit: '<ellipse cx="20" cy="30" rx="14" ry="4" fill="#9aa3a8"/><path d="M20 10c6 6 7 12 0 18-7-6-6-12 0-18z" fill="#ff8a3d"/><path d="M20 17c3 3 3 7 0 10-3-3-3-7 0-10z" fill="#ffd34d"/>',
  planter: '<path d="M9 22h22l-3 12H12z" fill="#d98c5f"/><circle cx="15" cy="16" r="4" fill="#ff8fa3"/><circle cx="25" cy="15" r="4" fill="#ffd34d"/><circle cx="20" cy="12" r="4" fill="#b48cff"/>',
  fish: c => `<path d="M6 20c6-9 18-9 24 0-6 9-18 9-24 0z" fill="${c}" stroke="#0003" stroke-width="1.5"/><path d="M30 20l6-6v12z" fill="${c}"/><circle cx="12" cy="18" r="1.8" fill="#222"/>`,
  bfly: c => `<path d="M20 20C12 8 4 12 8 20c-4 8 4 12 12 0zm0 0c8-12 16-8 12 0 4 8-4 12-12 0z" fill="${c}" stroke="#0004" stroke-width="1.2"/><path d="M20 12v16" stroke="#333" stroke-width="2"/>`,
  dfly: c => `<path d="M20 8v26" stroke="${c}" stroke-width="3.5" stroke-linecap="round"/><path d="M20 15 6 11v6zm0 0 14-4v6zm0 5-12 0 2 4zm0 0 12 0-2 4z" fill="#cfe9ff" stroke="#8ab" stroke-width="1"/>`,
  glow: c => `<circle cx="20" cy="22" r="9" fill="${c}" opacity=".5"/><ellipse cx="20" cy="20" rx="4" ry="7" fill="#3a3a2a"/><circle cx="20" cy="25" r="3" fill="${c}"/>`,
  beetle: c => `<ellipse cx="20" cy="22" rx="9" ry="11" fill="${c}" stroke="#0005" stroke-width="1.5"/><path d="M20 11v22" stroke="#0004" stroke-width="1.5"/><circle cx="20" cy="10" r="4" fill="#222"/><path d="M11 18l-5-3M11 25l-5 2M29 18l5-3M29 25l5 2" stroke="#222" stroke-width="1.5"/>`,
  hopper: c => `<ellipse cx="20" cy="22" rx="12" ry="5" fill="${c}"/><path d="M14 22l-6 8M24 22l8 8M10 18l-5-8" stroke="${c}" stroke-width="2"/>`,
  crab: c => `<path d="M10 24c0-10 20-10 20 0z" fill="#d8c2a0"/><circle cx="20" cy="26" r="7" fill="${c}"/><circle cx="9" cy="24" r="3.5" fill="${c}"/><circle cx="31" cy="24" r="3.5" fill="${c}"/>`,
  stick: c => `<path d="M6 30 34 12" stroke="${c}" stroke-width="3" stroke-linecap="round"/><path d="M14 25l-3 8M22 20l-2 8M17 23l5 6" stroke="${c}" stroke-width="1.5"/>`,
  fossil: c => `<path d="M8 30c0-14 10-22 24-20-2 14-10 22-24 20z" fill="${c}" stroke="#0003" stroke-width="2"/><path d="M14 24c4-6 8-8 12-9" stroke="#0003" stroke-width="2"/>`,
  fruit: c => `<circle cx="20" cy="23" r="11" fill="${c}"/><path d="M20 12c4-6 9-4 9-4-3 5-9 4-9 4z" fill="#6db85e"/>`,
  petal: c => `<path d="M20 8c8 6 9 16 0 24-9-8-8-18 0-24z" fill="${c}" stroke="#e48aa9" stroke-width="1.5"/><path d="M20 12v16" stroke="#e48aa9" stroke-width="1.2"/>`,
  flake: c => `<g stroke="#8ec9ee" stroke-width="2.4" stroke-linecap="round"><path d="M20 6v28M8 13l24 14M8 27l24-14"/><path d="M16 9l4 3 4-3M16 31l4-3 4 3"/></g>`,
  leaf: '<path d="M20 6l3 7 7-2-3 7 6 3-7 3 2 7-8-4-8 4 2-7-7-3 6-3-3-7 7 2z" fill="#e2702f" stroke="#b9541f" stroke-width="1.2"/><path d="M20 20v14" stroke="#8a4a1a" stroke-width="2"/>',
  summershell: '<path d="M8 28c0-12 24-12 24 0z" fill="#ffd27a" stroke="#e0a440" stroke-width="2"/><path d="M12 28l4-10M20 28V16M28 28l-4-10" stroke="#e0a440" stroke-width="1.5"/>',
  blossomlamp: '<path d="M20 22v12" stroke="#8a5a34" stroke-width="3"/><circle cx="20" cy="15" r="9" fill="#f6b7cf"/><circle cx="20" cy="15" r="4" fill="#fff3f8"/>',
  icelamp: '<rect x="12" y="8" width="16" height="22" rx="4" fill="#bfe6fb" stroke="#7ab8dc" stroke-width="2"/><path d="M14 34h12" stroke="#7ab8dc" stroke-width="3"/>',
  snowman: '<circle cx="20" cy="27" r="9" fill="#fff" stroke="#c8d8e2" stroke-width="2"/><circle cx="20" cy="13" r="6" fill="#fff" stroke="#c8d8e2" stroke-width="2"/><path d="M20 13l6 1" stroke="#f08a30" stroke-width="2.5"/>',
  leafpile: '<path d="M6 32c2-10 26-10 28 0z" fill="#e2702f"/><path d="M12 28l3-4 3 4M22 26l3-4 3 4" fill="#f0a33a"/>',
  shelllamp: '<path d="M20 22v12" stroke="#8a5a34" stroke-width="3"/><path d="M8 22c0-14 24-14 24 0z" fill="#ffd27a" stroke="#e0a440" stroke-width="2"/>',
  trophy: '<path d="M12 8h16v8a8 8 0 0 1-16 0z" fill="#f2c230" stroke="#c99a10" stroke-width="2"/><path d="M20 24v6M13 32h14" stroke="#c99a10" stroke-width="3"/><path d="M12 10H7c0 5 3 7 5 7M28 10h5c0 5-3 7-5 7" fill="none" stroke="#c99a10" stroke-width="2"/>',
  present: '<rect x="8" y="16" width="24" height="18" rx="2" fill="#e2503f"/><rect x="6" y="12" width="28" height="6" rx="2" fill="#f06a58"/><path d="M20 12v22" stroke="#ffd34d" stroke-width="4"/><path d="M20 12c-6-8-12-2-6 0m6 0c6-8 12-2 6 0" stroke="#ffd34d" stroke-width="3" fill="none"/>',
  candy: '<circle cx="20" cy="20" r="8" fill="#ff8fa3"/><path d="M20 12c3 4 3 12 0 16" stroke="#fff" stroke-width="2.5" fill="none"/><path d="M12 20 5 15v10zM28 20l7-5v10z" fill="#ffb6c6"/>',
  egg: '<ellipse cx="20" cy="21" rx="10" ry="13" fill="#bfe3ff" stroke="#7fb8e0" stroke-width="2"/><path d="M11 18c6 3 12-3 18 0M11 25c6 3 12-3 18 0" stroke="#ff9fbf" stroke-width="2.5" fill="none"/>',
  starfrag: '<path d="M20 5l4 10 10 1-8 7 3 10-9-6-9 6 3-10-8-7 10-1z" fill="#ffe27a" stroke="#e8b830" stroke-width="1.5"/>',
  moneybag: '<path d="M12 16h16l4 16H8z" fill="#e8c46a" stroke="#b0903a" stroke-width="2"/><path d="M15 16c0-5 10-5 10 0" stroke="#b0903a" stroke-width="2" fill="none"/><text x="20" y="30" text-anchor="middle" font-size="11" font-weight="700" fill="#7a5a1a">$</text>',
};

export const ITEMS = {};
const add = (id, o) => ITEMS[id] = Object.assign({ id, stack: 1, price: 0 }, o);
add('branch', { name: 'Tree branch', price: 5, stack: 30, kind: 'mat', icon: ICON.branch });
add('wood', { name: 'Wood', price: 60, stack: 30, kind: 'mat', icon: ICON.wood });
add('stone', { name: 'Stone', price: 75, stack: 30, kind: 'mat', icon: ICON.stone });
add('iron', { name: 'Iron nugget', price: 375, stack: 30, kind: 'mat', icon: ICON.iron });
add('clay', { name: 'Clay', price: 100, stack: 30, kind: 'mat', icon: ICON.clay });
add('shell', { name: 'Seashell', price: 20, stack: 30, kind: 'mat', icon: ICON.shell });
add('conch', { name: 'Conch', price: 700, stack: 10, kind: 'mat', icon: ICON.conch });
add('fruit', { name: 'Fruit', price: 100, stack: 10, kind: 'food', eat: 1, icon: ICON.fruit('#ffa25c') });
add('coconut', { name: 'Coconut', price: 250, stack: 10, kind: 'food', eat: 1, icon: ICON.coconut });
add('tentkit', { name: 'Tent kit', kind: 'special', place: 'tent', icon: ICON.tentkit });
add('rod', { name: 'Fishing rod', price: 100, kind: 'tool', tool: 'rod', dur: 30, model: 'FishingRod_Lvl1', icon: ICON.rod });
add('rod2', { name: 'Sturdy rod', price: 600, kind: 'tool', tool: 'rod', dur: 60, bite: 0.15, model: 'FishingRod_Lvl3', icon: ICON.rod2 });
add('rod3', { name: 'Pro rod', price: 2000, kind: 'tool', tool: 'rod', dur: 100, bite: 0.3, luck: 1.6, model: 'FishingRod_Lvl5', icon: ICON.rod3 });
add('net', { name: 'Bug net', price: 100, kind: 'tool', tool: 'net', dur: 30, icon: ICON.net });
add('axe', { name: 'Axe', price: 200, kind: 'tool', tool: 'axe', dur: 40, icon: ICON.axe });
add('shovel', { name: 'Shovel', price: 200, kind: 'tool', tool: 'shovel', dur: 40, icon: ICON.shovel });
add('ladder', { name: 'Ladder', price: 300, kind: 'tool', tool: 'ladder', icon: ICON.ladder });
for (const [c, n] of [['#ff6b81', 'Red'], ['#ffd34d', 'Yellow'], ['#ffffff', 'White'], ['#b48cff', 'Purple']]) add('seed:' + n.toLowerCase(), { name: n + ' flower seeds', price: 20, stack: 10, kind: 'seed', place: 'flower', col: c, icon: ICON.seed(c) });
add('sapling', { name: 'Fruit sapling', price: 100, stack: 10, kind: 'seed', place: 'sapling', icon: ICON.sapling });
add('bait', { name: 'Fish bait', price: 50, stack: 10, kind: 'special', use: 'bait', icon: ICON.bait });
for (const [id, n, p] of [['chair', 'Wooden chair', 240], ['table', 'Wooden table', 360], ['bench', 'Log bench', 330], ['fence', 'Wooden fence', 120], ['lantern', 'Lantern', 900], ['firepit', 'Fire pit', 500], ['planter', 'Flower planter', 400]])
  add(id, { name: n, price: p, stack: id === 'fence' ? 10 : 1, kind: 'furn', place: 'furn', icon: ICON[id] });
// Furniture catalogue, using KayKit models (CC0). [id, name, shop price, model, fit, collider radius, extra]
export const CATALOG = [
  ['armchair', 'Armchair', 1600, 'kk/armchair', { h: 0.8 }, 0.42], ['stool', 'Wooden stool', 600, 'kk/chair_stool_wood', { h: 0.5 }, 0.28],
  ['couch', 'Comfy couch', 2600, 'kk/couch_pillows', { h: 0.72 }, 0.7], ['bed', 'Single bed', 3000, 'kk/bed_single_A', { h: 0.5 }, 0.75],
  ['diningtable', 'Dining table', 2200, 'kk/table_medium', { h: 0.62 }, 0.55], ['lowtable', 'Low table', 1200, 'kk/table_low', { h: 0.32 }, 0.5],
  ['sidetable', 'Side table', 800, 'kk/table_small', { h: 0.45 }, 0.32], ['floorlamp', 'Floor lamp', 1400, 'kk/lamp_standing', { h: 1.45 }, 0.25, { glow: 1.25 }],
  ['tablelamp', 'Table lamp', 900, 'kk/lamp_table', { h: 0.55 }, 0.22, { glow: 0.45 }], ['cactus', 'Potted cactus', 700, 'kk/cactus_medium_A', { h: 0.6 }, 0.3],
  ['minicactus', 'Little cactus', 400, 'kk/cactus_small_A', { h: 0.35 }, 0.2], ['rug', 'Oval rug', 1000, 'kk/rug_oval_A', { w: 1.7 }, 0],
  ['stripedrug', 'Striped rug', 1000, 'kk/rug_rectangle_stripes_A', { w: 1.7 }, 0], ['bookshelf', 'Bookshelf', 2400, 'kk/shelf_B_large_decorated', { h: 1.25 }, 0.45],
  ['cabinet', 'Cabinet', 2000, 'kk/cabinet_medium_decorated', { h: 0.85 }, 0.42], ['frame', 'Picture frame', 800, 'kk/pictureframe_standing_A', { h: 0.7 }, 0.28],
  ['books', 'Pile of books', 300, 'kk/book_set', { h: 0.28 }, 0.2], ['pillow', 'Floor pillow', 400, 'kk/pillow_A', { h: 0.22 }, 0.28],
  ['parkbench', 'Park bench', 1800, 'kk/bench', { w: 1.5 }, 0.6], ['hydrant', 'Fire hydrant', 900, 'kk/firehydrant', { h: 0.6 }, 0.22],
  ['bush', 'Round bush', 600, 'kk/bush', { h: 0.7 }, 0.38], ['carrotcrate', 'Crate of carrots', 900, 'kk/crate_carrots', { w: 0.9 }, 0.42],
  ['tomatocrate', 'Crate of tomatoes', 900, 'kk/crate_tomatoes', { w: 0.9 }, 0.42], ['barrel', 'Barrel', 800, 'kk/barrel', { h: 0.75 }, 0.32],
  ['wheelbarrow', 'Wheelbarrow', 1500, 'kk/wheelbarrow', { w: 1.2 }, 0.45], ['crate', 'Wooden crate', 600, 'kk/crate_A_big', { h: 0.7 }, 0.4],
  ['flagred', 'Red flag', 700, 'kk/flag_red', { h: 1.6 }, 0.2], ['flagblue', 'Blue flag', 700, 'kk/flag_blue', { h: 1.6 }, 0.2],
  ['bucket', 'Water bucket', 500, 'kk/bucket_water', { h: 0.42 }, 0.22], ['sack', 'Flour sack', 400, 'kk/sack', { h: 0.45 }, 0.28],
  ['pumpkin', 'Pumpkin', 500, 'kk/pumpkin_orange', { h: 0.4 }, 0.3, { season: 'autumn' }], ['yellowpumpkin', 'Yellow pumpkin', 400, 'kk/pumpkin_yellow_small', { h: 0.32 }, 0.25, { season: 'autumn' }],
  ['jackolantern', 'Jack-o’-lantern', 1500, 'kk/pumpkin_orange_jackolantern', { h: 0.55 }, 0.35, { event: 'halloween', glow: 0.3 }],
  ['candles', 'Candles', 600, 'kk/candle_triple', { h: 0.35 }, 0.2, { event: 'halloween', glow: 0.3 }], ['ironfence', 'Spooky fence', 700, 'kk/fence', { w: 1.1 }, 0.45, { event: 'halloween' }],
];
for (const [id, name, cost, model, fit, r, extra] of CATALOG) add(id, { name, price: Math.round(cost / 4), cost, kind: 'furn', place: 'furn', model, fit, r, cat: 1, icon: `<image href="assets/icons/${id}.png" x="0" y="0" width="40" height="40"/>`, ...(extra || {}) });
ITEMS.chair.model = 'kk/chair_A_wood'; ITEMS.chair.fit = { h: 0.95 }; ITEMS.table.model = 'kk/table_medium'; ITEMS.table.fit = { h: 0.62 };
ITEMS.lantern.model = 'kk/lantern_standing'; ITEMS.lantern.fit = { h: 0.85 }; ITEMS.lantern.glow = 0.55;
ITEMS.wood.model = 'kk/resource_lumber'; ITEMS.wood.fit = { w: 0.6 }; ITEMS.stone.model = 'kk/resource_stone'; ITEMS.stone.fit = { w: 0.45 };
add('moneybag', { name: 'Bag of sand dollars', price: 0, kind: 'special', icon: ICON.moneybag });
for (const [id, n, p] of [['petal', 'Cherry blossom petal', 100], ['snowflake', 'Snowflake', 100], ['leaf', 'Maple leaf', 60], ['summershell', 'Summer shell', 120], ['egg', 'Bunny egg', 50], ['starfrag', 'Star fragment', 500]])
  add(id, { name: n, price: p, stack: 30, kind: 'mat', icon: ICON[id] });
for (const [id, n, p] of [['blossomlamp', 'Blossom lamp', 1200], ['icelamp', 'Ice lantern', 1400], ['snowman', 'Snowman', 800], ['leafpile', 'Leaf pile', 500], ['shelllamp', 'Shell lamp', 900], ['trophy', 'Golden trophy', 3000]])
  add(id, { name: n, price: p, kind: 'furn', place: 'furn', icon: ICON[id] });
add('present', { name: 'Wrapped present', kind: 'special', use: 'open', icon: ICON.present });
add('candy', { name: 'Candy', price: 30, stack: 30, kind: 'food', eat: 1, icon: ICON.candy });
for (const f of FISH) add('fish:' + f.id, { name: f.name, price: f.price, kind: 'fish', ref: f, icon: ICON.fish(f.col) });
for (const b of BUGS) add('bug:' + b.id, { name: b.name, price: b.price, kind: 'bug', ref: b, icon: ICON[b.shape](b.col) });
for (const f of FOSSILS) add('fossil:' + f.id, { name: f.name, price: f.price, kind: 'fossil', ref: f, icon: ICON.fossil(f.col) });
export function setFruit(fr) { ITEMS.fruit.name = fr.name; ITEMS.fruit.icon = ICON.fruit(fr.col); }

export const RECIPES = [
  { id: 'rod', needs: { branch: 5 }, tier: 0 }, { id: 'net', needs: { branch: 5 }, tier: 0 },
  { id: 'axe', needs: { branch: 5, stone: 1 }, tier: 1 }, { id: 'shovel', needs: { branch: 3, stone: 2 }, tier: 1 },
  { id: 'ladder', needs: { wood: 4, branch: 4 }, tier: 1 }, { id: 'bait', needs: { shell: 3 }, tier: 1 },
  { id: 'chair', needs: { wood: 4 }, tier: 1 }, { id: 'table', needs: { wood: 6 }, tier: 1 }, { id: 'bench', needs: { wood: 5, branch: 2 }, tier: 1 },
  { id: 'fence', needs: { wood: 2 }, makes: 3, tier: 1 }, { id: 'firepit', needs: { wood: 3, stone: 3 }, tier: 1 },
  { id: 'lantern', needs: { wood: 2, iron: 2 }, tier: 1 }, { id: 'planter', needs: { clay: 3, stone: 1 }, tier: 1 },
  // seasonal: learned the first time you pick up the seasonal material
  { id: 'blossomlamp', needs: { petal: 4, wood: 2 }, from: 'petal' }, { id: 'snowman', needs: { snowflake: 2, branch: 2 }, from: 'snowflake' }, { id: 'icelamp', needs: { snowflake: 3, iron: 1 }, from: 'snowflake' },
  { id: 'leafpile', needs: { leaf: 6 }, from: 'leaf' }, { id: 'shelllamp', needs: { summershell: 3, shell: 2 }, from: 'summershell' },
];
export const SHOP = [
  { id: 'seed:red', cost: 80 }, { id: 'seed:yellow', cost: 80 }, { id: 'seed:white', cost: 80 }, { id: 'seed:purple', cost: 80 },
  { id: 'sapling', cost: 400 }, { id: 'bait', cost: 200 }, { id: 'rod', cost: 400 }, { id: 'rod2', cost: 2500 }, { id: 'rod3', cost: 8000 }, { id: 'net', cost: 400 }, { id: 'axe', cost: 800 }, { id: 'shovel', cost: 800 },
  { id: 'up:pockets', cost: 3000, name: 'Bigger pockets', desc: '+10 pocket slots', once: 1 },
  { id: 'plotkit', cost: 3000, desc: 'Lets a new neighbour move in' }, { id: 'bridgekit', cost: 4000, desc: 'Build your own bridge across the river' }, { id: 'inclinekit', cost: 3500, desc: 'Build a slope up a cliff' },
  { id: 'up:cabin', cost: 9800, name: 'Cabin upgrade', desc: 'Turns your tent into a cosy cabin', once: 1 },
];
export const VILLAGERS = [
  { id: 'bramble', name: 'Bramble', species: 'hedgehog', col: '#9b7a5a', belly: '#f1dcc0', tag: '#8a6a4a', pitch: 0.8, likes: ['fruit', 'coconut', 'fossil'], spot: [-9, -6],
    hi: ['Oh. It’s you. …I mean, hello! Nice to see you.', 'Don’t tell anyone, but I’ve started talking to the trees.', 'My spines are extra pointy today. It’s a good sign.'],
    chat: ['I found a stone shaped like a potato. Best day of my week.', 'Do you ever just sit and listen to the river? Me neither. Starting tomorrow.', 'If you dig near the cracks in the ground, you might find old bones. Ancient ones!'] },
  { id: 'pip', name: 'Pip', species: 'duck', col: '#f6f1e6', belly: '#ffffff', tag: '#e0a020', pitch: 1.45, likes: ['fish', 'bait'], spot: [9, -7],
    hi: ['Quack-hello! Isn’t the water lovely today?', 'Pip pip! Fancy seeing you here!', 'I just did forty laps of the pond. I’m soaked and thrilled.'],
    chat: ['Fish get hungry for bait. Toss some in and see what swims up!', 'The rare fish like quiet hours. Early mornings, late evenings…', 'I saw a golden glint up the river once. Way, way up!'] },
  { id: 'clove', name: 'Clove', species: 'deer', col: '#c98a52', belly: '#f6e3c8', tag: '#b0603a', pitch: 1.15, likes: ['bug', 'seed', 'conch'], spot: [0, -12],
    hi: ['Oh, hi! I was just counting butterflies. I lost count. Twice.', 'The flowers here are so friendly.', 'Good to see you! Have you climbed the cliffs yet?'],
    chat: ['Bugs scare easily. If you tiptoe instead of running, they won’t fly off.', 'A ladder would get you up any cliff. Maple has notes on making one.', 'I want to plant flowers everywhere. Everywhere!'] },
];
// Animals who might move in later (the first three arrive with the story)
VILLAGERS.push(
  { id: 'biscuit', name: 'Biscuit', species: 'dog', model: 'ch/Pug', col: '#d9b48a', belly: '#f3e2c8', tag: '#c08040', pitch: 1.1, likes: ['fruit', 'bug'],
    hi: ['Woof-hello! Want to go for a run? Or a nap? Both?', 'I buried something near here. I forget what.', 'You smell like the beach. I love the beach!'], chat: ['Digging is my favourite hobby. Star-shaped cracks are the best spots!', 'I chased my tail for an hour today. Personal best.', 'Neighbours who chat every day make the island feel like home.'] },
  { id: 'daisy', name: 'Daisy', species: 'cow', model: 'ch/Cow', col: '#ffffff', belly: '#f2c0c8', tag: '#cc2d37', pitch: 0.9, likes: ['seed', 'fruit'],
    hi: ['Mooorning! Or afternoon. Time is a meadow.', 'The grass here tastes like sunshine.', 'Oh hello, sweet pea!'], chat: ['Flowers grow over a few days. Plant some near my tent?', 'I counted the clouds today. Seven. Very relaxing.', 'Have you visited the museum? Hoot talks about fossils for HOURS.'] },
  { id: 'mochi', name: 'Mochi', species: 'cat', col: '#f2f0ea', belly: '#ffffff', tag: '#e88fb0', pitch: 1.35, likes: ['fish'],
    hi: ['Meow there. You may pet me. Briefly.', 'I napped in a sunbeam. It was a good sunbeam.', 'Oh, it’s you! My favourite human, probably.'], chat: ['Fish taste best fresh. Not that I’d know. Ahem.', 'The dock at night is the perfect place for staring at the sea.', 'Rare fish appear when it rains. I simply know things.'] },
  { id: 'pepper', name: 'Pepper', species: 'rabbit', col: '#c9a07a', belly: '#f6e6d2', tag: '#8a5a8a', pitch: 1.5, likes: ['seed', 'fruit'],
    hi: ['Hop hop hello!', 'I’ve been up since dawn! Running laps!', 'You look like you need a carrot. Everyone does.'], chat: ['I hopped up a cliff slope today. Well, three of them.', 'Planting a sapling? It takes four days to become a tree!', 'I’d love a garden full of flowers around my tent.'] },
  { id: 'bruno', name: 'Bruno', species: 'bear', col: '#8a5a3c', belly: '#d9b48a', tag: '#5a3a2a', pitch: 0.7, likes: ['fish', 'fruit'],
    hi: ['Hrm. Hello there.', 'Good day for a long sit.', 'You’re working hard. Good. Me? Napping later.'], chat: ['Salmon in autumn. Best time of year.', 'Big furniture makes a home feel solid.', 'If a rock gives you money, hit it again. And again.'] },
  { id: 'lily', name: 'Lily', species: 'frog', col: '#7cc66a', belly: '#e9f2c0', tag: '#3f8f3c', pitch: 1.25, likes: ['bug', 'shell'],
    hi: ['Ribbit! Lovely and damp today.', 'Have you seen the lily pads? I designed them. Not really.', 'Hello hello!'], chat: ['Fireflies come out by the water at night.', 'Ponds hide goldfish. Shiny little things!', 'I collect seashells. They remind me of puddles.'] },
  { id: 'rusty', name: 'Rusty', species: 'fox', col: '#e07a3a', belly: '#fff2e0', tag: '#c0502a', pitch: 1.05, likes: ['fossil', 'bug'],
    hi: ['Hey hey! Got any treasure?', 'I’ve got a plan. It’s a secret. It’s a nap.', 'Look who it is!'], chat: ['Fossils! Hoot says I should donate mine. Maybe.', 'Shake trees after rain. Something always falls out. Probably.', 'The lucky rock moves every day. Find it!'] },
  { id: 'pebble', name: 'Pebble', species: 'penguin', col: '#3a3f52', belly: '#ffffff', tag: '#3a6ad0', pitch: 1.2, likes: ['fish', 'snowflake'],
    hi: ['Brr-illiant to see you!', 'Is it cold? I can’t tell. I’m always fine.', 'Waddle waddle, hello!'], chat: ['Winter is the best. Snowflakes make lovely lanterns.', 'I slid down a slope on my tummy. Ten out of ten.', 'Big fish lurk off the end of the dock.'] },
  { id: 'clover', name: 'Clover', species: 'sheep', col: '#fbf7ef', belly: '#ffffff', tag: '#7aa86a', pitch: 1.0, likes: ['seed', 'conch'],
    hi: ['Baa-hello, dear!', 'My wool is extra fluffy today.', 'Oh, what a lovely surprise!'], chat: ['A comfy rug ties a room together, you know.', 'I love wallpaper with little patterns.', 'Your home rating goes up with more furniture. And lamps!'] },
);
export const STARTERS = ['bramble', 'pip', 'clove'];

// Outfits from Quaternius' Ultimate Animated Character pack. [model, name, cost (0 = starter)]
export const OUTFITS = [
  ['Casual_Male', 'Casual tee', 0], ['Casual_Female', 'Casual top', 0], ['Casual2_Male', 'Hoodie', 0], ['Casual2_Female', 'Comfy jumper', 0],
  ['Casual3_Male', 'Weekend shirt', 0], ['Casual3_Female', 'Sunny dress', 0], ['Casual_Bald', 'Casual tee (no hair)', 600],
  ['Kimono_Male', 'Kimono', 2400], ['Kimono_Female', 'Floral kimono', 2400], ['Chef_Male', 'Chef whites', 1800], ['Chef_Female', 'Chef apron', 1800],
  ['Cowboy_Male', 'Cowboy', 2000], ['Cowboy_Female', 'Cowgirl', 2000], ['Pirate_Male', 'Pirate captain', 2600], ['Pirate_Female', 'Pirate', 2600],
  ['Suit_Male', 'Smart suit', 3000], ['Suit_Female', 'Smart suit (skirt)', 3000], ['OldClassy_Male', 'Old-fashioned gent', 2200], ['OldClassy_Female', 'Old-fashioned lady', 2200],
  ['Worker_Male', 'Builder', 1500], ['Worker_Female', 'Builder (overalls)', 1500], ['Wizard', 'Wizard robes', 3500], ['Witch', 'Witch outfit', 3500],
  ['Viking_Male', 'Viking', 2800], ['Viking_Female', 'Shieldmaiden', 2800], ['Ninja_Male', 'Ninja', 2600], ['Ninja_Female', 'Ninja (red)', 2600],
  ['Doctor_Female_Young', 'Lab coat', 1800], ['Doctor_Male_Young', 'Doctor’s coat', 1800], ['Elf', 'Elf tunic', 3000],
];
export const SKINS = ['#ffe0c4', '#f5c9a0', '#e0a878', '#c0845a', '#8d5a3c', '#5e3a26'];
export const HAIRS = ['#2b2230', '#5b3a29', '#a0663a', '#e8c070', '#f2f0ea', '#e8834f', '#5aa0d8', '#e88fb0'];
export const CLOTHES = [null, '#f2c94c', '#e2503f', '#5fb85a', '#5aa0d8', '#b48cff', '#ffffff', '#3a3f52', '#e88fb0'];

// Wallpaper and flooring: [id, name, cost, kind, colours, pattern]
export const DECOR = [
  ['wall_cream', 'Cream wallpaper', 0, 'wall', ['#f6ecd6', '#efe2c4'], 'plain'], ['wall_mint', 'Mint stripes', 900, 'wall', ['#d8f0e0', '#bfe3cc'], 'stripes'],
  ['wall_rose', 'Rose dots', 900, 'wall', ['#f8dbe2', '#e8a8b8'], 'dots'], ['wall_sky', 'Night sky', 1400, 'wall', ['#24345e', '#f6e58a'], 'stars'],
  ['wall_wood', 'Wood panels', 1200, 'wall', ['#c49a6a', '#a87e52'], 'planks'], ['wall_brick', 'Brick wall', 1200, 'wall', ['#c4644a', '#e8d6c0'], 'bricks'],
  ['floor_wood', 'Wooden floor', 0, 'floor', ['#c49a6a', '#b08452'], 'planks'], ['floor_check', 'Checker tiles', 1000, 'floor', ['#f2efe6', '#3a3f52'], 'checks'],
  ['floor_grass', 'Grass mat', 900, 'floor', ['#7cc66a', '#6db85e'], 'plain'], ['floor_blue', 'Blue tiles', 1000, 'floor', ['#8ccbe8', '#6ab0d8'], 'checks'],
  ['floor_carpet', 'Cosy carpet', 1200, 'floor', ['#c0505a', '#a8424c'], 'plain'],
];
const swatch = (c, p) => `<rect x="5" y="5" width="30" height="30" rx="5" fill="${c[0]}" stroke="#0002" stroke-width="1.5"/>` + (p === 'stripes' ? `<path d="M12 5v30M20 5v30M28 5v30" stroke="${c[1]}" stroke-width="3"/>` : p === 'dots' ? `<circle cx="13" cy="13" r="2.5" fill="${c[1]}"/><circle cx="27" cy="20" r="2.5" fill="${c[1]}"/><circle cx="15" cy="28" r="2.5" fill="${c[1]}"/>` : p === 'stars' ? `<path d="M14 12l1 3 3 1-3 1-1 3-1-3-3-1 3-1zM26 22l1 2 2 1-2 1-1 2-1-2-2-1 2-1z" fill="${c[1]}"/>` : p === 'planks' ? `<path d="M5 15h30M5 25h30M18 5v10M12 15v10M24 25v10" stroke="${c[1]}" stroke-width="2"/>` : p === 'bricks' ? `<path d="M5 13h30M5 21h30M5 29h30M14 5v8M26 13v8M14 21v8M26 29v6" stroke="${c[1]}" stroke-width="2"/>` : p === 'checks' ? `<path d="M5 5h10v10H5zM25 5h10v10H25zM15 15h10v10H15zM5 25h10v10H5zM25 25h10v10H25z" fill="${c[1]}"/>` : '');
for (const [id, name, cost, kind, cols, pat] of DECOR) add(id, { name, price: Math.round(cost / 4), cost, kind, cols, pat, icon: swatch(cols, pat) });
add('plotkit', { name: 'Housing plot kit', price: 0, kind: 'special', place: 'plot', icon: '<rect x="6" y="18" width="28" height="16" rx="2" fill="#c9a874"/><path d="M8 18l12-10 12 10" stroke="#e8834f" stroke-width="3" fill="none"/><path d="M20 22v8M16 26h8" stroke="#fff" stroke-width="2.5"/>' });
add('bridgekit', { name: 'Bridge kit', price: 0, kind: 'special', place: 'bridge', icon: '<path d="M4 26c8-10 24-10 32 0" stroke="#a56f42" stroke-width="5" fill="none"/><path d="M8 22v8M20 18v12M32 22v8" stroke="#8a5a34" stroke-width="3"/>' });
add('inclinekit', { name: 'Incline kit', price: 0, kind: 'special', place: 'incline', icon: '<path d="M4 32h32V12z" fill="#d9bd8c" stroke="#a88a5a" stroke-width="2"/><path d="M10 30l6-4M18 26l6-5M26 21l6-5" stroke="#a88a5a" stroke-width="2"/>' });
export const TASKS = [
  { k: 'fish', n: [2, 4], t: n => `Catch ${n} fish`, rw: 300 }, { k: 'bug', n: [2, 3], t: n => `Catch ${n} bugs`, rw: 300 },
  { k: 'shake', n: [4, 6], t: n => `Shake ${n} trees`, rw: 150 }, { k: 'sell', n: [800, 2000], t: n => `Sell ${n.toLocaleString()} sand dollars of stuff`, rw: 400, round: 100 },
  { k: 'craft', n: [1, 2], t: n => `Craft ${n} item${n > 1 ? 's' : ''}`, rw: 300 }, { k: 'dig', n: [1, 3], t: n => `Dig up ${n} buried thing${n > 1 ? 's' : ''}`, rw: 300 },
  { k: 'rock', n: [3, 6], t: n => `Hit rocks ${n} times`, rw: 250 }, { k: 'gift', n: [1, 1], t: () => 'Give a neighbour a gift', rw: 300 },
  { k: 'chat', n: [2, 3], t: n => `Chat with ${n} neighbours`, rw: 200 }, { k: 'shell', n: [4, 6], t: n => `Collect ${n} shells`, rw: 200 },
  { k: 'plant', n: [1, 2], t: n => `Plant ${n} thing${n > 1 ? 's' : ''}`, rw: 300 }, { k: 'chop', n: [3, 6], t: n => `Chop ${n} wood`, rw: 250 },
];
