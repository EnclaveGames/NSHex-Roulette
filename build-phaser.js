const fs = require('fs');
const path = require('path');
const webpack = require('webpack');

const phaserDir = path.dirname(require.resolve('phaser/package.json'));
const version = require('phaser/package.json').version;

webpack({
  mode: 'production',
  entry: path.join(phaserDir, 'src/phaser-no-3d.js'),
  output: {
    path: path.resolve('src'),
    filename: `phaser.${version}-no-3d.min.js`,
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
  console.log(stats.toString({ assets: true, modules: false, colors: false }));
});
