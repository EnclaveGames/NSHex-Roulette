const fs = require('fs');
const path = require('path');
const webpack = require('webpack');

const phaserDir = path.dirname(require.resolve('phaser/package.json'));
const version = require('phaser/package.json').version;
const emitterDir = path.dirname(require.resolve('eventemitter3/package.json', { paths: [phaserDir] }));
const filename = `phaser.${version}-no-3d.min.js`;

webpack({
  mode: 'production',
  entry: path.join(phaserDir, 'src/phaser-no-3d.js'),
  output: {
    path: path.resolve('src'),
    filename,
    globalObject: 'this',
    library: { name: 'Phaser', type: 'umd', umdNamedDefine: true }
  },
  performance: { hints: false },
  plugins: [new webpack.DefinePlugin({
    'typeof CANVAS_RENDERER': JSON.stringify(true),
    'typeof WEBGL_RENDERER': JSON.stringify(true),
    'typeof WEBGL_DEBUG': JSON.stringify(false),
    'typeof FEATURE_SOUND': JSON.stringify(true)
  })]
}, (error, stats) => {
  if(error || stats.hasErrors()) {
    console.error(error || stats.toString({ all: false, errors: true }));
    process.exitCode = 1;
    return;
  }
  fs.copyFileSync(path.join(phaserDir, 'LICENSE.md'), 'src/phaser.LICENSE.txt');
  const bundlePath = path.join('src', filename);
  const marker = `/*! For license information please see ${filename}.LICENSE.txt */\n`;
  const bundle = fs.readFileSync(bundlePath, 'utf8');
  if(!bundle.startsWith(marker)) {
    throw new Error('Phaser bundle is missing the expected license notice');
  }
  const licenses = [
    fs.readFileSync(path.join(phaserDir, 'LICENSE.md'), 'utf8'),
    fs.readFileSync(path.join(emitterDir, 'LICENSE'), 'utf8')
  ].join('\n');
  const notices = fs.readFileSync(bundlePath + '.LICENSE.txt', 'utf8');
  fs.writeFileSync(bundlePath, `/*\n${licenses}\n*/\n${notices}\n${bundle.slice(marker.length)}`);
  console.log(stats.toString({ assets: true, modules: false, colors: false }));
});
