// Assemble the Unity export before Vite copies public/ into dist/.
// Keep the binary parts outside public/ so they are not deployed twice.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';

const build = new URL('../public/play/Build/', import.meta.url);
mkdirSync(build,{recursive:true});
const exports = [
  ['data',17,'c97c8de490751108dd2eef8a1433f4250fcbda71458eda8aeef5430279bf1f83'],
  ['wasm',2,'10ab167b500314a7ec6722dd222ccc977116b36da9347d38122b1373d7e155a3']
];
for (const [kind,count,digest] of exports) {
  const parts = Array.from({length:count},(_,i) =>
    readFileSync(new URL('../web-release/'+kind+'-a'+String.fromCharCode(97+i),import.meta.url)));
  const bytes = Buffer.concat(parts);
  if (createHash('sha256').update(bytes).digest('hex')!==digest)
    throw new Error('Invalid Unity '+kind+' export');
  writeFileSync(new URL('Serpent.'+kind+'.unityweb',build),bytes);
}
