// Images des e-mails (les messageries n'ont ni nos polices ni le SVG) : le même en-tête que les PDF (entete.js) et la rosace.
//     node outils/entete-mail/generer.js      → icones/entete-mail.png et icones/logo-mail.png (à refaire si entete.js ou le logo change)
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const R = path.join(__dirname, '../..'), lire = f => fs.readFileSync(path.join(R, f), 'utf8');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 700, height: 400 }, deviceScaleFactor: 3 });
  const logo = 'data:image/svg+xml;base64,' + Buffer.from(lire('icones/logo.svg')).toString('base64');
  const [html, css] = new Function('document', lire('entete.js') + ';return [ENTETE_HTML, ENTETE_CSS]')({ addEventListener() {} });
  await p.setContent('<link href="https://fonts.googleapis.com/css2?family=Cormorant+SC:wght@400;700&display=block" rel="stylesheet"><style>body{margin:0;background:#fff}' + css
    + '.kwh-entete{font-size:30px;width:420px;padding:14px 0 6px}#l{display:block;margin-top:20px;width:64px;height:64px}</style>' + html.replace('/icones/logo.svg', logo) + '<img id="l" src="' + logo + '">', { waitUntil: 'networkidle' });
  if (!await p.evaluate(() => document.fonts.ready.then(() => document.fonts.check('700 30px "Cormorant SC"')))) throw Error('police absente');
  await p.locator('.kwh-entete').screenshot({ path: path.join(R, 'icones/entete-mail.png') });
  await p.locator('#l').screenshot({ path: path.join(R, 'icones/logo-mail.png') });
  await b.close();
})();
