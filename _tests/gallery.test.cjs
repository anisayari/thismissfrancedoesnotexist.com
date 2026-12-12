const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../assets/gallery.js'), 'utf8');

function gallery(paths) {
  const requests = [];
  const timers = new Map();
  const button = {
    disabled: false,
    addEventListener(type, handler) { this[type] = handler; },
    setAttribute(key, value) { this[key] = value; },
    removeAttribute(key) { delete this[key]; },
  };
  const face = paths.length ? {src: paths[0]} : null;
  const nodes = {
    face, 'next-portrait': button, 'portrait-status': {},
    portraits: {textContent: JSON.stringify(paths)},
  };
  vm.runInNewContext(source, {
    document: {getElementById: id => nodes[id]},
    Math: {floor: Math.floor, random: () => 0},
    Image: class {
      constructor() { requests.push(this); }
      removeAttribute(key) { delete this[key]; }
    },
    setTimeout(callback, ms) { timers.set(callback, ms); return callback; },
    clearTimeout(callback) { timers.delete(callback); },
  });
  return {button, face, requests, timers, status: nodes['portrait-status']};
}

test('a failed download neither replaces the face nor repeats it on the next click', () => {
  const {button, face, requests, status} = gallery(['a', 'b', 'c']);
  requests[0].onload();
  button.click();
  assert.equal(requests[1].src, 'b');
  requests[1].onerror();
  assert.equal(face.src, 'a');
  assert.match(status.textContent, /impossible/);
  assert.equal(button.disabled, false);
  button.click();
  assert.equal(requests[2].src, 'c');
  requests[2].onload();
  assert.equal(face.src, 'c');
  assert.equal(status.textContent, 'Portrait 3 sur 3');
});

test('retry an exhausted set only on request, preserving the visible portrait', () => {
  const {button, face, requests} = gallery(['a', 'b']);
  requests[0].onload();
  button.click();
  requests[1].onerror();
  assert.equal(requests.length, 2);
  assert.equal(button.textContent, 'Réessayer');
  button.click();
  assert.equal(requests[2].src, 'b');
  requests[2].onload();
  assert.equal(face.src, 'b');
  assert.equal(button.textContent, 'Autre portrait');
});

test('no portraits means no request, and one broken portrait can be retried', () => {
  assert.equal(gallery([]).requests.length, 0);
  const {button, requests} = gallery(['a']);
  requests[0].onerror();
  assert.equal(button.hidden, false);
  button.click();
  requests[1].onload();
  assert.equal(button.hidden, true);
});

test('multiple errors remain bounded and another click recovers a missing image', () => {
  const {button, face, requests} = gallery(['a', 'b', 'c']);
  requests[0].onload();
  button.click();
  button.click();
  assert.equal(requests.length, 2);
  requests[1].onerror();
  button.click();
  requests[2].onerror();
  assert.equal(button.textContent, 'Réessayer');
  assert.equal(face.src, 'a');
  button.click();
  assert.equal(requests[3].src, 'b');
  requests[3].onload();
  assert.equal(face.src, 'b');
});

test('each round visits every portrait once, including at the round boundary', () => {
  const paths = Array.from({length: 418}, (_, index) => String(index));
  const {button, face, requests, timers} = gallery(paths);
  const visited = [];
  for (let index = 0; index < paths.length * 2; index++) {
    if (index) button.click();
    assert.equal(button['aria-disabled'], 'true');
    assert.equal(button.disabled, false);
    requests[index].onload();
    assert.equal(timers.size, 0);
    assert.notEqual(face.src, visited.at(-1));
    visited.push(face.src);
  }
  assert.equal(new Set(visited.slice(0, paths.length)).size, paths.length);
  assert.equal(new Set(visited.slice(paths.length)).size, paths.length);
});

test('a stalled request unlocks the button and late callbacks cannot replace the next portrait', () => {
  const {button, face, requests, status, timers} = gallery(['a', 'b', 'c']);
  requests[0].onload();
  button.click();
  const lateLoad = requests[1].onload;
  const lateError = requests[1].onerror;
  const [[timeout, delay]] = timers;
  assert.equal(delay, 15000);
  timeout();
  assert.equal(face.src, 'a');
  assert.match(status.textContent, /impossible/);
  assert.equal(requests.length, 2);
  assert.equal(requests[1].src, undefined);
  assert.equal(button['aria-disabled'], undefined);
  button.click();
  lateLoad();
  assert.equal(button['aria-disabled'], 'true');
  requests[2].onload();
  lateError();
  assert.equal(face.src, 'c');
  assert.equal(status.textContent, 'Portrait 3 sur 3');
  assert.equal(timers.size, 0);
});

test('a failed URL waits until the next round even after a successful download', () => {
  const {button, requests} = gallery(['a', 'b', 'c', 'd']);
  requests[0].onload();
  button.click();
  requests[1].onerror();
  button.click();
  requests[2].onload();
  button.click();
  assert.equal(requests[3].src, 'd');
});
