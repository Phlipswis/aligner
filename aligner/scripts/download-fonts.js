#!/usr/bin/env node
'use strict';

/**
 * Downloads Marcellus and Jost (Light + Regular) from Google Fonts in TTF format
 * and installs them into Android and iOS native asset directories.
 *
 * Usage:  npm run fonts   (from aligner/)
 *
 * The trick: requesting the v1 CSS API with an old Android user-agent forces
 * Google Fonts to return TTF src() URLs instead of WOFF2.
 */

const https = require('https');
const fs = require('fs');
const path = require('path');
const {execSync} = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const ASSETS_FONTS = path.join(ROOT, 'assets', 'fonts');
const ANDROID_FONTS = path.join(ROOT, 'android', 'app', 'src', 'main', 'assets', 'fonts');

let appName = 'HelloWorld';
try {
  appName = JSON.parse(fs.readFileSync(path.join(ROOT, 'app.json'), 'utf8')).name;
} catch {}
const IOS_RES_DIR = path.join(ROOT, 'ios', appName);
const IOS_PLIST = path.join(IOS_RES_DIR, 'Info.plist');
const IOS_PBXPROJ = path.join(ROOT, 'ios', `${appName}.xcodeproj`, 'project.pbxproj');

// Old Android UA → Google Fonts v1 returns TTF format
const TTF_UA =
  'Mozilla/5.0 (Linux; Android 2.2; Nexus One Build/FRF91) ' +
  'AppleWebKit/533.1 (KHTML, like Gecko) Version/4.0 Mobile Safari/533.1';

const FONTS = [
  {
    apiName: 'Marcellus',
    weights: [{w: 400, destName: 'Marcellus-Regular'}],
  },
  {
    apiName: 'Jost:300,400',
    weights: [
      {w: 300, destName: 'Jost-Light'},
      {w: 400, destName: 'Jost-Regular'},
    ],
  },
];

// ── HTTP helpers ──────────────────────────────────────────────────────────────

function getText(url) {
  return new Promise((resolve, reject) => {
    https
      .get(url, {headers: {'User-Agent': TTF_UA}}, res => {
        if (res.statusCode >= 300 && res.statusCode < 400) {
          return getText(res.headers.location).then(resolve).catch(reject);
        }
        if (res.statusCode !== 200) {
          return reject(new Error(`HTTP ${res.statusCode} fetching ${url}`));
        }
        const chunks = [];
        res.on('data', c => chunks.push(c));
        res.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
        res.on('error', reject);
      })
      .on('error', reject);
  });
}

function downloadBinary(url, dest) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(dest);
    const cleanup = () => {
      file.destroy();
      try {
        fs.unlinkSync(dest);
      } catch {}
    };
    https
      .get(url, {headers: {'User-Agent': TTF_UA}}, res => {
        if (res.statusCode >= 300 && res.statusCode < 400) {
          cleanup();
          return downloadBinary(res.headers.location, dest).then(resolve).catch(reject);
        }
        if (res.statusCode !== 200) {
          cleanup();
          return reject(new Error(`HTTP ${res.statusCode} downloading ${url}`));
        }
        res.pipe(file);
        file.on('finish', () => file.close(resolve));
        res.on('error', err => {
          cleanup();
          reject(err);
        });
      })
      .on('error', err => {
        cleanup();
        reject(err);
      });
  });
}

// ── iOS helpers ───────────────────────────────────────────────────────────────

function patchInfoPlist(fontFiles) {
  if (!fs.existsSync(IOS_PLIST)) return;
  let src = fs.readFileSync(IOS_PLIST, 'utf8');
  if (src.includes('<key>UIAppFonts</key>')) {
    console.log('  Info.plist already contains UIAppFonts');
    return;
  }
  const entries = fontFiles.map(f => `\t<string>${f}</string>`).join('\n');
  const block = `\t<key>UIAppFonts</key>\n\t<array>\n${entries}\n\t</array>\n`;
  fs.writeFileSync(IOS_PLIST, src.replace('</dict>', `${block}</dict>`), 'utf8');
  console.log('  ✓ Info.plist — UIAppFonts added');
}

function patchPbxproj(fontFiles) {
  if (!fs.existsSync(IOS_PBXPROJ)) return;
  const src = fs.readFileSync(IOS_PBXPROJ, 'utf8');
  const alreadyPresent = fontFiles.every(f => src.includes(f));
  if (alreadyPresent) {
    console.log('  pbxproj — fonts already present');
    return;
  }
  // Delegate to react-native-asset which handles pbxproj correctly
  try {
    execSync('npx --yes react-native-asset', {cwd: ROOT, stdio: 'inherit'});
    console.log('  ✓ react-native-asset — pbxproj updated');
  } catch {
    console.log('  ⚠ react-native-asset failed — run  npx react-native-asset  manually');
  }
}

// ── Main ──────────────────────────────────────────────────────────────────────

async function main() {
  console.log('\n▶ Aligner — download fonts\n');
  fs.mkdirSync(ASSETS_FONTS, {recursive: true});

  const downloaded = [];

  for (const {apiName, weights} of FONTS) {
    const family = apiName.split(':')[0];
    const cssUrl = `https://fonts.googleapis.com/css?family=${encodeURIComponent(apiName)}`;

    process.stdout.write(`Fetching ${family} CSS... `);
    let css;
    try {
      css = await getText(cssUrl);
    } catch (e) {
      console.error(`FAILED\n  ${e.message}`);
      process.exit(1);
    }
    console.log('ok');

    const blocks = css.match(/@font-face\s*\{[^}]+\}/g) || [];
    if (!blocks.length) {
      console.error('  No @font-face blocks found. The API may have changed format.');
      process.exit(1);
    }

    for (const {w, destName} of weights) {
      const block =
        blocks.find(b => {
          const m = b.match(/font-weight:\s*(\d+)/);
          return m ? parseInt(m[1], 10) === w : weights.length === 1;
        }) || (weights.length === 1 ? blocks[0] : null);

      if (!block) {
        console.error(`  No CSS block found for ${destName} (weight ${w})`);
        process.exit(1);
      }

      const urlMatch = block.match(/url\((https:\/\/fonts\.gstatic\.com[^)]+\.ttf)\)/i);
      if (!urlMatch) {
        console.error(`  No TTF URL in block for ${destName} — got:\n  ${block.trim()}`);
        console.error('\n  The old-Android UA trick may no longer force TTF from this API.');
        process.exit(1);
      }

      const fileName = `${destName}.ttf`;
      process.stdout.write(`  Downloading ${fileName}... `);
      await downloadBinary(urlMatch[1], path.join(ASSETS_FONTS, fileName));
      const kb = (fs.statSync(path.join(ASSETS_FONTS, fileName)).size / 1024).toFixed(0);
      console.log(`${kb} KB`);
      downloaded.push(fileName);
    }
  }

  // ── Android ─────────────────────────────────────────────────────────────────
  if (fs.existsSync(path.join(ROOT, 'android'))) {
    console.log('\nAndroid:');
    fs.mkdirSync(ANDROID_FONTS, {recursive: true});
    for (const f of downloaded) {
      fs.copyFileSync(path.join(ASSETS_FONTS, f), path.join(ANDROID_FONTS, f));
      console.log(`  ✓ android/app/src/main/assets/fonts/${f}`);
    }
  }

  // ── iOS ──────────────────────────────────────────────────────────────────────
  if (fs.existsSync(IOS_RES_DIR)) {
    console.log('\niOS:');
    for (const f of downloaded) {
      fs.copyFileSync(path.join(ASSETS_FONTS, f), path.join(IOS_RES_DIR, f));
      console.log(`  ✓ ios/${appName}/${f}`);
    }
    patchInfoPlist(downloaded);
    patchPbxproj(downloaded);
  }

  console.log('\n✅  Fonts installed.\n');
  if (fs.existsSync(IOS_RES_DIR)) {
    console.log('iOS next step:  cd ios && pod install && cd ..');
  }
  console.log('Then rebuild the app.\n');
}

main().catch(err => {
  console.error('\n✗', err.message);
  process.exit(1);
});
