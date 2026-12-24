// Assemble the Unity export before Vite copies public/ into dist/.
// Keep the binary parts outside public/ so they are not deployed twice.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';

const build = new URL('../public/play/Build/', import.meta.url);
mkdirSync(build,{recursive:true});
const exports = [
  ['data',17,'368eb6193db44f5f1c2c18a22e4e44f3cafb1242558d217cc3a1021e7b32e22c'],
  ['wasm',2,'85fdd2f6ffe2687cc38613b4e335a2ca352c1b2768251b6c4ea7ba96bac53180']
];
for (const [kind,count,digest] of exports) {
  const parts = Array.from({length:count},(_,i) =>
    readFileSync(new URL('../web-release/'+kind+'-a'+String.fromCharCode(97+i),import.meta.url)));
  const bytes = Buffer.concat(parts);
  if (createHash('sha256').update(bytes).digest('hex')!==digest)
    throw new Error('Invalid Unity '+kind+' export');
  writeFileSync(new URL('Serpent.'+kind+'.unityweb',build),bytes);
}
