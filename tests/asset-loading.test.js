const { test } = require('node:test');
const assert = require('node:assert/strict');
const { EventEmitter } = require('node:events');
const fs = require('node:fs');
const vm = require('node:vm');

function setup() {
  const context = vm.createContext({
    Phaser: { Scene: class {}, GameObjects: { Image: class {} } },
    console: { warn() {}, error() {}, log() {} }
  });
  for(const file of ['utils', 'Boot', 'Preloader', 'MainMenu']) {
    vm.runInContext(fs.readFileSync(`src/${file}.js`, 'utf8'), context);
  }
  const EPT = context.EPT;
  EPT.text = EPT.Lang.text.en;
  class Status extends EventEmitter {
    setOrigin() { return this; }
    setDepth() { return this; }
    setVisible(value) { this.visible = value; return this; }
    setText(value) { this.text = value; return this; }
    setInteractive() { this.interactive = true; return this; }
    disableInteractive() { this.interactive = false; return this; }
  }
  const status = new Status();
  class Loader extends EventEmitter {
    on(event, listener, context) { return super.on(event, context ? listener.bind(context) : listener); }
    once(event, listener, context) { return super.once(event, context ? listener.bind(context) : listener); }
  }
  const loader = new Loader();
  const scene = { add: { text: () => status }, scale: { width: 640 }, load: loader };
  return { context, EPT, status, loader, scene };
}

test('retry feedback clears on success and a final failure can be retried', () => {
  const { EPT, status, loader, scene } = setup();
  const loading = EPT.AssetLoading.watch(scene);
  loader.emit('loadretry', { key: 'background' });
  assert.equal(status.text, EPT.text['loading-retry']);
  assert.equal(status.visible, true);
  loader.emit('complete', loader, 1, 0);
  assert.equal(status.visible, false);

  let retries = 0;
  loading.fail(() => retries++);
  assert.equal(status.text, EPT.text['loading-failed']);
  assert.equal(status.interactive, true);
  status.emit('pointerdown');
  status.emit('pointerdown');
  assert.equal(retries, 1);
  assert.equal(status.visible, false);
  assert.equal(status.interactive, false);
});

test('failed background load waits for retry before continuing into the game', () => {
  const { context, EPT, status, loader, scene } = setup();
  const MainMenu = vm.runInContext('MainMenu', context);
  Object.setPrototypeOf(scene, MainMenu.prototype);
  scene.assetLoading = EPT.AssetLoading.watch(scene);
  scene.bgFilesLoaded = false;
  scene.waitingForStart = true;
  scene.waitingForSettings = false;
  let loads = 0, starts = 0, soundInit = 0;
  scene.addFiles = () => loads++;
  scene.clickStart = () => starts++;
  loader.start = () => {};
  EPT.Sfx.manage = () => soundInit++;

  scene.startPreloadInTheBackground();
  loader.emit('complete', loader, 1, 1);
  assert.equal(scene.bgFilesLoaded, false);
  assert.equal(starts, 0);
  assert.equal(status.interactive, true);
  status.emit('pointerdown');
  assert.equal(loads, 2);
  loader.emit('complete', loader, 1, 1);
  assert.equal(scene.bgFilesLoaded, false);
  assert.equal(starts, 0);
  status.emit('pointerdown');
  assert.equal(loads, 3);
  loader.emit('complete', loader, 1, 0);
  assert.equal(scene.bgFilesLoaded, true);
  assert.equal(starts, 1);
  assert.equal(soundInit, 2);
});

test('startup scenes do not continue on a failed load and offer restart', () => {
  const { context } = setup();
  for(const name of ['Boot', 'Preloader']) {
    let failed = false, restarted = false;
    const scene = {
      load: { totalFailed: 1 },
      assetLoading: { fail(retry) { failed = true; retry(); } },
      scene: { restart() { restarted = true; } }
    };
    vm.runInContext(name, context).prototype.create.call(scene);
    assert.equal(failed, true, name);
    assert.equal(restarted, true, name);
  }
});
