'use strict';
const test = require('node:test');
const assert = require('node:assert');

// Load the browser module in a fake window scope so we can test its pure helpers.
function loadWx() {
  const code = require('fs').readFileSync(
    require('path').join(__dirname, '..', 'src', 'wx.js'), 'utf8');
  const sandbox = { window: {}, localStorage: undefined };
  const fn = new Function('window', code + '\nreturn window.wx;');
  return fn(sandbox.window);
}

test('unit conversions for Open-Meteo -> form units', () => {
  const wx = loadWx();
  // °C -> °F, one decimal
  assert.strictEqual(wx.toF(0), 32);
  assert.strictEqual(wx.toF(4.8), 40.6); // 40.64 -> 40.6
  assert.strictEqual(wx.toF(-10), 14);
  // km/h -> mph, round to whole
  assert.strictEqual(wx.toMph(10.4), 6); // 6.46 -> 6
  assert.strictEqual(wx.toMph(25), 16);  // 15.53 -> 16
  // meters -> feet, round to whole
  assert.strictEqual(wx.toFt(229), 751); // 751.3 -> 751
  assert.strictEqual(wx.toFt(0), 0);
});

test('precip class: none below threshold, snow below freezing, else rain', () => {
  const wx = loadWx();
  assert.strictEqual(wx.precipClass(0, 45), '');   // dry
  assert.strictEqual(wx.precipClass(0.05, 60), ''); // trace -> none
  assert.strictEqual(wx.precipClass(2, 45), 'rain'); // wet + warm
  assert.strictEqual(wx.precipClass(2, 30), 'snow'); // wet + cold
  assert.strictEqual(wx.precipClass(1, 31.9), 'snow');
  assert.strictEqual(wx.precipClass(1, 32), 'rain');
});

test('build() composes the API payload into form-ready values', () => {
  const wx = loadWx();
  const out = wx.build({ tempC: 4.8, windKmh: 10.4, precipMm: 0, elevationM: 229 });
  assert.strictEqual(out.temp, '40.6');
  assert.strictEqual(out.wind, '6');
  assert.strictEqual(out.precip, '');
  assert.strictEqual(out.altitude, '751');
});
