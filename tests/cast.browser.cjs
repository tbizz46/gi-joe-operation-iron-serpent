const {chromium} = require('playwright');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({executablePath:'/usr/bin/chromium', args:['--no-sandbox']});
  try {
    const page = await browser.newPage();
    await page.goto(process.env.GAME_URL || 'http://127.0.0.1:3000');
    const sprites = await page.evaluate(async () => {
      const {loadCastArt} = await import('/src/cast-art.js');
      const {portraitURL} = await import('/src/expanded-art.js');
      const cast = await loadCastArt();
      return Object.entries(cast).map(([key, sprite]) => ({
        key, width:sprite.width, height:sprite.height,
        portrait:portraitURL(sprite).length,
      }));
    });
    assert.deepEqual(new Set(sprites.map(s => s.key)), new Set(Array.from({length:34}, (_, i) => 'a'+i)));
    for (const {key, width, height, portrait} of sprites) {
      assert.ok(width > 100 && height > 200 && width < height * 1.5, key);
      assert.ok(portrait > 2000, key+' portrait');
    }
    await page.route('**/cast-0.webp', route => route.abort());
    await page.reload();
    await page.waitForFunction(() => window.gameSnapshot?.().assetsReady, null, {timeout:90000});
    await page.click('#deploy');
    await page.click('#squad-deploy');
    await page.click('#story-skip');
    assert.equal(await page.evaluate(() => gameSnapshot().mode), 'playing');
    console.log('All 34 silhouettes and portraits present. Fallback deployment passed.');
  } finally {
    await browser.close();
  }
})();
