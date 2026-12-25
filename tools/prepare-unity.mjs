// Assemble the Unity export before Vite copies public/ into dist/.
// Keep the binary parts outside public/ so they are not deployed twice.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';

const build = new URL('../public/play/Build/', import.meta.url);
mkdirSync(build,{recursive:true});
const exports = [
  ['data',17,'090c7944852e961c458f9656bdd41c4b72051f9df8aa96cccd6890f779f59ddb'],
  ['wasm',2,'cf49fe1117935dff86ad7f79beb9ac454a062a100fc36354c60058521f23a87e']
];
for (const [kind,count,digest] of exports) {
  const parts = Array.from({length:count},(_,i) =>
    readFileSync(new URL('../web-release/'+kind+'-a'+String.fromCharCode(97+i),import.meta.url)));
  const bytes = Buffer.concat(parts);
  if (createHash('sha256').update(bytes).digest('hex')!==digest)
    throw new Error('Invalid Unity '+kind+' export');
  writeFileSync(new URL('Serpent.'+kind+'.unityweb',build),bytes);
}
