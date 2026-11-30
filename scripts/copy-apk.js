// Copies the signed release APK to dist/EasyGymTrack-<version>.apk after `npm run apk:release`.
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const { version } = require(path.join(root, 'package.json'));
const src = path.join(root, 'android/app/build/outputs/apk/release/app-release.apk');
if (!fs.existsSync(src)) {
  console.error('No signed APK at ' + src + '. Did you create android/keystore.properties? See README.');
  process.exit(1);
}
fs.mkdirSync(path.join(root, 'dist'), { recursive: true });
const dest = path.join(root, 'dist', `EasyGymTrack-${version}.apk`);
fs.copyFileSync(src, dest);
console.log('APK ready: ' + dest);
