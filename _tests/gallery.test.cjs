const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../assets/gallery.js'), 'utf8');

function gallery(paths) {
  const requests = [];
  const button = {addEventListener(type, handler) { this[type] = handler; }};
  const face = paths.length ? {src: paths[0]} : null;
  const nodes = {
    face, 'next-portrait': button, 'portrait-status': {},
    portraits: {textContent: JSON.stringify(paths)},
  };
  vm.runInNewContext(source, {
    document: {getElementById: id => nodes[id]},
    Math: {floor: Math.floor, random: () => 0},
    Image: class {constructor() {requests.push(this);}},
  });
  return {button, face, requests, status: nodes['portrait-status']};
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
