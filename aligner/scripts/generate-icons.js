#!/usr/bin/env node
'use strict';

/**
 * Generates iOS and Android app icons from assets/icon/aligner_icon_1024.png.
 * Usage:  npm run icons   (from aligner/)
 */

const path = require('path');
const fs = require('fs');

const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'assets', 'icon', 'aligner_icon_1024.png');
const IOS_ICONSET = path.join(ROOT, 'ios', 'HelloWorld', 'Images.xcassets', 'AppIcon.appiconset');
const ANDROID_RES = path.join(ROOT, 'android', 'app', 'src', 'main', 'res');

const IOS_SPECS = [
  {size: 40,   filename: 'Icon-20@2x.png'},
  {size: 60,   filename: 'Icon-20@3x.png'},
  {size: 58,   filename: 'Icon-29@2x.png'},
  {size: 87,   filename: 'Icon-29@3x.png'},
  {size: 80,   filename: 'Icon-40@2x.png'},
  {size: 120,  filename: 'Icon-40@3x.png'},
  {size: 120,  filename: 'Icon-60@2x.png'},
  {size: 180,  filename: 'Icon-60@3x.png'},
  {size: 1024, filename: 'Icon-1024.png'},
];

const IOS_CONTENTS = {
  images: [
    {idiom: 'iphone', scale: '2x', size: '20x20',     filename: 'Icon-20@2x.png'},
    {idiom: 'iphone', scale: '3x', size: '20x20',     filename: 'Icon-20@3x.png'},
    {idiom: 'iphone', scale: '2x', size: '29x29',     filename: 'Icon-29@2x.png'},
    {idiom: 'iphone', scale: '3x', size: '29x29',     filename: 'Icon-29@3x.png'},
    {idiom: 'iphone', scale: '2x', size: '40x40',     filename: 'Icon-40@2x.png'},
    {idiom: 'iphone', scale: '3x', size: '40x40',     filename: 'Icon-40@3x.png'},
    {idiom: 'iphone', scale: '2x', size: '60x60',     filename: 'Icon-60@2x.png'},
    {idiom: 'iphone', scale: '3x', size: '60x60',     filename: 'Icon-60@3x.png'},
    {idiom: 'ios-marketing', scale: '1x', size: '1024x1024', filename: 'Icon-1024.png'},
  ],
  info: {author: 'xcode', version: 1},
};

const ANDROID_SPECS = [
  {dir: 'mipmap-mdpi',    size: 48},
  {dir: 'mipmap-hdpi',    size: 72},
  {dir: 'mipmap-xhdpi',   size: 96},
  {dir: 'mipmap-xxhdpi',  size: 144},
  {dir: 'mipmap-xxxhdpi', size: 192},
];

async function main() {
  if (!fs.existsSync(SRC)) {
    console.error(`Source icon not found: ${SRC}`);
    process.exit(1);
  }

  let sharp;
  try {
    sharp = require('sharp');
  } catch {
    console.error('sharp not installed. Run: npm install --save-dev sharp');
    process.exit(1);
  }

  console.log('\n▶ Aligner — generate icons\n');

  // iOS
  console.log('iOS:');
  for (const {size, filename} of IOS_SPECS) {
    await sharp(SRC).resize(size, size).png().toFile(path.join(IOS_ICONSET, filename));
    console.log(`  ✓ ${filename} (${size}×${size})`);
  }
  fs.writeFileSync(
    path.join(IOS_ICONSET, 'Contents.json'),
    JSON.stringify(IOS_CONTENTS, null, 2),
    'utf8',
  );
  console.log('  ✓ Contents.json');

  // Android
  console.log('\nAndroid:');
  for (const {dir, size} of ANDROID_SPECS) {
    const dirPath = path.join(ANDROID_RES, dir);
    fs.mkdirSync(dirPath, {recursive: true});
    for (const name of ['ic_launcher.png', 'ic_launcher_round.png']) {
      await sharp(SRC).resize(size, size).png().toFile(path.join(dirPath, name));
    }
    console.log(`  ✓ ${dir}/ (${size}×${size})`);
  }

  console.log('\n✅  Icons generated. Rebuild to see them.\n');
}

main().catch(err => {
  console.error('\n✗', err.message);
  process.exit(1);
});
