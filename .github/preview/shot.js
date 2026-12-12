// Önizleme: Instagram tarayıcısında "Hikâyede paylaş" → görsel büyük açılır.
const { chromium } = require('playwright');
const S = 'http://localhost:4000';
const IG = 'Mozilla/5.0 (Linux; Android 14; 24117RK2CG Build/UP1A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0.0.0 Mobile Safari/537.36 Instagram 357.0.0.25.101 Android';
(async () => {
  const b = await chromium.launch().catch(() => chromium.launch({ channel: 'chrome' }));
  for (const [loc, url, f, theme] of [['tr-TR', '/tr/', 'tr', 'dark'], ['de-DE', '/de/', 'de', 'light']]) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: loc, userAgent: IG });
    ctx.setDefaultTimeout(8000);
    await ctx.addInitScript(t => { try { localStorage.setItem('tema', t); } catch (e) {} }, theme);
    const p = await ctx.newPage();
    await p.goto(S + url, { waitUntil: 'load' }); await p.waitForTimeout(2000);
    await p.locator('[data-you]').first().click(); await p.waitForTimeout(400);
    await p.click('#toPredict'); await p.waitForTimeout(2400);
    const g = p.locator('[data-g]'); if (await g.count()) await g.first().click();
    else await p.evaluate(() => { const r = document.querySelector('#range'); r.value = 40; r.dispatchEvent(new Event('input')); });
    await p.waitForTimeout(500); await p.click('#lock'); await p.waitForTimeout(5000);
    await p.locator('#story').scrollIntoViewIfNeeded(); await p.waitForTimeout(500);
    await p.screenshot({ path: 'shots/' + f + '-1-sonuc.png' });
    await p.click('#story'); await p.waitForTimeout(2500);
    const ov = await p.evaluate(() => { const o = document.querySelector('.story-ov'); return o ? 'AÇILDI: ' + o.querySelector('p').textContent + ' | img ' + (o.querySelector('img').naturalWidth) + 'px' : 'YOK'; });
    console.log(f + ' hikâye: ' + ov);
    await p.screenshot({ path: 'shots/' + f + '-2-gorsel.png' });
    await p.click('.story-ov button').catch(() => {}); await p.waitForTimeout(400);
    console.log(f + ' kapat: ' + (await p.locator('.story-ov').count() ? 'KAPANMADI' : 'kapandı'));
    await ctx.close();
  }
  await b.close();
})().catch(e => { console.log('HATA: ' + e.message.split('\n')[0]); });
