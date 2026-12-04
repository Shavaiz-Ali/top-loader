import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { setTimeout as delay } from 'node:timers/promises';
import { test } from 'node:test';
import { createTopLoader } from '@shavaizali/top-loader';

function deferred() {
  let resolve;
  let reject;
  const promise = new Promise((done, fail) => { resolve = done; reject = fail; });
  return { promise, resolve, reject };
}

test('imports with no DOM via ES modules and CommonJS', () => {
  const require = createRequire(import.meta.url);
  const core = require('@shavaizali/top-loader');
  assert.equal(typeof core.createTopLoader, 'function');
  assert.equal(core.createLoadline, core.createTopLoader);
  assert.equal(core.createRoutebar, core.createTopLoader);
  assert.equal(core.createTopLoader().getState().phase, 'idle');
  assert.equal(typeof createTopLoader, 'function');
});

test('tracks concurrent requests and preserves the resolved value and thrown error', async () => {
  const loader = createTopLoader();
  const first = deferred();
  const second = deferred();
  const one = loader.track(() => first.promise);
  const two = loader.track(() => second.promise);
  assert.equal(loader.getState().phase, 'loading');
  first.resolve('value');
  assert.equal(await one, 'value');
  assert.equal(loader.getState().phase, 'loading');
  const failure = new Error('broken');
  const rejected = assert.rejects(two, (error) => error === failure);
  second.reject(failure);
  await rejected;
  assert.equal(loader.getState().progress, 100);
  loader.destroy();
});

test('allows restart before an old completion timer and clamps manual progress', async () => {
  const loader = createTopLoader({ speed: 10, initialPosition: .2 });
  loader.start();
  assert.equal(loader.getState().progress, 20);
  loader.setProgress(-1);
  assert.equal(loader.getState().progress, 0);
  loader.setProgress(1000);
  loader.setProgress(NaN);
  assert.equal(loader.getState().progress, 100);
  loader.finish();
  loader.start();
  await delay(25);
  assert.equal(loader.getState().phase, 'loading');
  assert.equal(loader.getState().progress, 20);
  loader.finish();
  await delay(25);
  assert.equal(loader.getState().phase, 'idle');
  loader.destroy();
});

test('manual and tracked tasks cooperate, and reset invalidates stale callbacks', () => {
  const loader = createTopLoader();
  const old = loader.begin();
  loader.reset();
  loader.start();
  const active = loader.begin();
  old();
  loader.finish();
  assert.equal(loader.getState().phase, 'loading');
  active();
  active();
  assert.equal(loader.getState().phase, 'finishing');
  loader.destroy();
});

test('destroy clears subscribers and prevents reuse', () => {
  const loader = createTopLoader();
  const snapshots = [];
  const unsubscribe = loader.subscribe((state) => snapshots.push(state.phase));
  loader.start();
  unsubscribe();
  loader.finish();
  loader.destroy();
  loader.destroy();
  loader.start();
  loader.begin()();
  assert.deepEqual(snapshots, ['loading']);
  assert.equal(loader.getState().phase, 'idle');
});
