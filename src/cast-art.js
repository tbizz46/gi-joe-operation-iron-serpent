import {inkFrame} from './ink.js';
import {assetURL} from './asset-url.js';
import {figureCells} from './sprite-cells.js';

// Left-to-right identities in each illustrated lineup. Sprite IDs are shared
// with the existing animation atlases, crew renderer and mission scripts.
export const lineups = [
  [0, 1, 2, 6],
  [7, 8, 9, 10],
  [11, 12, 13, 14],
  [3, 4, 15, 16],
  [17, 18, 19, 5],
  [20, 21, 22, 23],
  [24, 25, 26, 27],
  [28, 29, 30, 31, 32, 33],
];

// Use the same forehead registration as the run cycle. A long barrel or
// trailing cape can otherwise shift the body sideways as the actor stops.
function registerStance(sprite) {
  const {width, height} = sprite;
  const {data} = sprite.getContext('2d').getImageData(0, 0, width, Math.ceil(height * .16));
  let front = 0;
  for (let p = 3; p < data.length; p += 4) {
    if (data[p] > 240) front = Math.max(front, (p - 3) / 4 % width);
  }
  if (front) sprite.stanceAnchor = front / width - .075 * height / width;
}

export async function loadCastArt() {
  const cast = {};
  await Promise.all(lineups.map(async (ids, sheet) => {
    const image = new Image();
    image.src = assetURL('cast-' + sheet + '.webp');
    try {
      await image.decode();
      const sprites = figureCells(image, ids.length, 1, true);
      if (sprites.some(sprite => sprite.height < image.height * .42)) {
        throw new Error('Incomplete silhouette');
      }
      ids.forEach((id, i) => {
        if (id < 20 || id > 23) registerStance(sprites[i]);
        cast['a' + id] = inkFrame(sprites[i]);
      });
    } catch (error) {
      // Missing optional art must never prevent squad deployment.
      console.warn('Using original sprites for lineup', sheet, error);
    }
  }));
  return cast;
}
