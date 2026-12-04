import test from 'node:test';import assert from 'node:assert/strict';
import {assetURL} from '../src/asset-url.js';
test('public game art follows both development and GitHub project base paths',()=>{
 assert.equal(assetURL('run19.png','/'),'/assets/run19.png');
 assert.equal(assetURL('rattler.png','/gi-joe-operation-iron-serpent/'),'/gi-joe-operation-iron-serpent/assets/rattler.png');
 assert.equal(assetURL('/scarlett.png','/game'),'/game/assets/scarlett.png');
});
