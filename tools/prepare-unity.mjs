// Assemble the Unity export before Vite copies public/ into dist/.
// Keep the binary parts outside public/ so they are not deployed twice.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';

const build = new URL('../public/play/Build/', import.meta.url);
mkdirSync(build,{recursive:true});
const exports = [
  ['data',17,'6c4dfdb7a676155e52e18c698440a587d283c1faf33e9c8c58fd629fbe429698'],
  ['wasm',2,'7da7b22c62447f1a906d31708d0fc6c3df8602eeb8590fba8d45aae003a99661']
];
for (const [kind,count,digest] of exports) {
  const parts = Array.from({length:count},(_,i) =>
    readFileSync(new URL('../web-release/'+kind+'-a'+String.fromCharCode(97+i),import.meta.url)));
  const bytes = Buffer.concat(parts);
  if (createHash('sha256').update(bytes).digest('hex')!==digest)
    throw new Error('Invalid Unity '+kind+' export');
  writeFileSync(new URL('Serpent.'+kind+'.unityweb',build),bytes);
}
