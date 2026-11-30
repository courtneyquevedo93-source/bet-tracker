const test = require('node:test');
const assert = require('node:assert/strict');
const { lookup, TEAMS, STADIUMS } = require('../src/sports/nfl-teams.js');

test('every NFL franchise is present', () => {
  assert.equal(TEAMS.length, 32);
});

test('a full name resolves to its home stadium', () => {
  assert.equal(lookup('Kansas City Chiefs').stadium, 'GEHA Field at Arrowhead Stadium');
  assert.equal(lookup('Dallas Cowboys').stadium, 'AT&T Stadium');
});

test('nickname and city-only lookups resolve too', () => {
  assert.equal(lookup('Chiefs').stadium, 'GEHA Field at Arrowhead Stadium');
  assert.equal(lookup('chiefs').stadium, 'GEHA Field at Arrowhead Stadium');
  assert.equal(lookup('Kansas City').stadium, 'GEHA Field at Arrowhead Stadium');
});

test('shared-stadium teams distinguish by nickname', () => {
  assert.equal(lookup('Giants').stadium, 'MetLife Stadium');
  assert.equal(lookup('Jets').stadium, 'MetLife Stadium');
  assert.equal(lookup('Rams').stadium, 'SoFi Stadium');
  assert.equal(lookup('Chargers').stadium, 'SoFi Stadium');
});

test('unknown team returns null', () => {
  assert.equal(lookup('No Such Team'), null);
});

test('stadium list is unique', () => {
  assert.equal(new Set(STADIUMS).size, STADIUMS.length);
});
