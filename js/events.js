// Island Life — calendar of seasonal events (uses the game clock, so ?date= works for trying them)
import { hash } from './core.js';

export function eventsOn(d, seed) {
  const m = d.getMonth() + 1, day = d.getDate(), wd = d.getDay(), out = [];
  if (m === 12) out.push({ id: 'festive', name: 'Festive season', desc: 'A twinkly tree lights up the town centre all December.' });
  if (m === 12 && (day === 24 || day === 25)) out.push({ id: 'toyday', name: 'Toy Day', desc: 'Maple has a present waiting for you!' });
  if ((m === 12 && day === 31) || (m === 1 && day === 1)) out.push({ id: 'newyear', name: 'New Year', desc: 'Fireworks over the sea from 6pm.' });
  if (m === 8 && wd === 0) out.push({ id: 'fireworks', name: 'Fireworks show', desc: 'Fireworks over the sea from 7pm.' });
  if (m === 10 && day >= 25) out.push({ id: 'halloween', name: 'Halloween week', desc: 'Pumpkins in the town centre, and Maple sells candy. Neighbours adore it.' });
  if ((m === 3 && day >= 28) || (m === 4 && day <= 12)) out.push({ id: 'bunny', name: 'Bunny Day', desc: 'Eggs are hiding in trees and under the ground. Bring Maple six!' });
  if (wd === 6) out.push({ id: 'fishcon', name: 'Fishing tourney', desc: 'Pip is hosting by the dock, 9am to 6pm.' });
  if (wd === 0) out.push({ id: 'bugcon', name: 'Bug-off', desc: 'Clove is hosting in the town centre, 9am to 6pm.' });
  if (hash(seed, d.getFullYear(), m, day, 'meteor') % 5 === 0) out.push({ id: 'meteor', name: 'Meteor shower', desc: 'Shooting stars tonight after 7pm. Press the action button to wish on one!' });
  return out;
}
