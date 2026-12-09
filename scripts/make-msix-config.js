/* Generate electron-builder.msix.json from Partner Center identity env vars.
 * Required env (set as GitHub Actions Variables/Secrets, or locally):
 *   MSIX_IDENTITY_NAME        e.g. 12345Publisher.ConstructionManager (from Partner Center)
 *   MSIX_PUBLISHER            e.g. CN=XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX
 *   MSIX_PUBLISHER_DISPLAY    publisher display name reserved in Partner Center
 * Without these, the package identity will not match the Store reservation
 * and Microsoft Store will reject the upload. Exits non-zero if missing.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const pkg = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'package.json'), 'utf8'));
const need = ['MSIX_IDENTITY_NAME', 'MSIX_PUBLISHER', 'MSIX_PUBLISHER_DISPLAY'];
const missing = need.filter((k) => !process.env[k]);
if (missing.length) {
  console.error('Missing env: ' + missing.join(', ') +
    ' - reserve the app name in Partner Center first and copy Identity/Publisher from there.');
  process.exit(1);
}
const cfg = Object.assign({}, pkg.build, {
  win: Object.assign({}, pkg.build.win, { target: [{ arch: ['x64'], target: 'appx' }] }),
  appx: Object.assign({}, pkg.build.appx, {
    identityName: process.env.MSIX_IDENTITY_NAME,
    publisher: process.env.MSIX_PUBLISHER,
    publisherDisplayName: process.env.MSIX_PUBLISHER_DISPLAY,
  }),
});
fs.writeFileSync(path.join(__dirname, '..', 'electron-builder.msix.json'),
  JSON.stringify(cfg, null, 2) + '\n');
console.log('electron-builder.msix.json written, version ' + pkg.version);
