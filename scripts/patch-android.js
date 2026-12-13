scripts/patch-android.js
const fs = require('fs');
const path = require('path');

const manifestPath = path.join(__dirname, '..', 'android', 'app', 'src', 'main', 'AndroidManifest.xml');

if (!fs.existsSync(manifestPath)) {
  console.error('AndroidManifest.xml não encontrado em:', manifestPath);
  process.exit(1);
}

let xml = fs.readFileSync(manifestPath, 'utf8');

if (!xml.includes('com.android.vending.BILLING')) {
  xml = xml.replace(
    '<application',
    '    <uses-permission android:name="com.android.vending.BILLING" />\n\n    <application'
  );
}

const admobId = 'ca-app-pub-3940256099942544~3347511713';
if (!xml.includes('com.google.android.gms.ads.APPLICATION_ID')) {
  xml = xml.replace(
    '</application>',
    `        <meta-data\n            android:name="com.google.android.gms.ads.APPLICATION_ID"\n            android:value="${admobId}"/>\n    </application>`
  );
}

fs.writeFileSync(manifestPath, xml, 'utf8');
console.log('AndroidManifest.xml atualizado com sucesso!');
