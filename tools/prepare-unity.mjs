// Assemble the Unity export before Vite copies public/ into dist/.
// Keep the binary parts outside public/ so they are not deployed twice.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';

const build = new URL('../public/play/Build/', import.meta.url);
mkdirSync(build,{recursive:true});
const exports = [
  ['data',17,'82e51bd77033b27e1c27262e6673a549b8c7c979eed6e2445cd3a27aa594a86f'],
  ['wasm',2,'f616fec0fe988fd1a9ede6853b474504e0198b0964c40234051fbd8990df3af2']
];
for (const [kind,count,digest] of exports) {
  const parts = Array.from({length:count},(_,i) =>
    readFileSync(new URL('../web-release/'+kind+'-a'+String.fromCharCode(97+i),import.meta.url)));
  const bytes = Buffer.concat(parts);
  if (createHash('sha256').update(bytes).digest('hex')!==digest)
    throw new Error('Invalid Unity '+kind+' export');
  writeFileSync(new URL('Serpent.'+kind+'.unityweb',build),bytes);
}
