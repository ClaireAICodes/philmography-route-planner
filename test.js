/* Node test for the pure route logic in app.js. Run: node test.js */
'use strict';
var lib = require('./app.js');
var assert = require('assert');

function ids(order) { return order.map(function (s) { return s.id; }); }

var haji = lib.spotById('haji'), mosque = lib.spotById('mosque');
assert(haji && mosque, 'spots resolve by id');
// Haji Lane and Sultan Mosque are ~80 m apart
assert(lib.haversineKm(haji, mosque) < 0.15, 'Haji–Mosque haversine under 0.15 km, got ' + lib.haversineKm(haji, mosque));

lib.PRESETS.forEach(function (p) {
  assert(p.spots.every(function (id) { return lib.spotById(id); }), 'preset "' + p.name + '" references unknown spot');
  var spots = p.spots.map(lib.spotById);
  var order = lib.optimiseRoute(spots);
  assert.equal(order.length, spots.length, 'preset "' + p.name + '" keeps all spots');
  assert.equal(new Set(ids(order)).size, order.length, 'preset "' + p.name + '" has no duplicates');
  var totals = lib.routeTotals(order);
  assert(totals.distanceKm > 0 && totals.distanceKm < 15, 'preset "' + p.name + '" distance sane: ' + totals.distanceKm.toFixed(2) + ' km');
  var itin = lib.buildItinerary(order, lib.parseTime(p.start));
  assert.equal(itin.items.length, order.length * 2 - 1, 'itinerary item count for "' + p.name + '"');
  assert(itin.end > lib.parseTime(p.start), 'itinerary ends after it starts for "' + p.name + '"');
  console.log('ok  ' + p.name + ': ' + totals.distanceKm.toFixed(2) + ' km, ' + lib.fmtDuration(totals.totalMins) + ' total, ends ' + lib.fmtClock(itin.end));
});

// Optimiser beats a bad (reverse-geographic) order on the downtown set
var downtown = ['gardens', 'fortcanning', 'clarkequay', 'esplanade', 'merlion'].map(lib.spotById);
var bad = downtown.slice();
var good = lib.optimiseRoute(downtown);
assert(lib.routeDistanceKm(good) <= lib.routeDistanceKm(bad), 'optimiser is no worse than the given order');
console.log('ok  downtown optimiser: ' + lib.routeDistanceKm(good).toFixed(2) + ' km vs ' + lib.routeDistanceKm(bad).toFixed(2) + ' km unordered');

// Single spot and empty edge cases
assert.deepEqual(lib.optimiseRoute([]), [], 'empty route');
assert.equal(lib.optimiseRoute([haji]).length, 1, 'single-spot route');

// Formatting
assert.equal(lib.fmtClock(480), '08:00', 'fmtClock 480');
assert.equal(lib.fmtClock(1050), '17:30', 'fmtClock 1050');
assert.equal(lib.fmtDuration(95), '1 h 35 min', 'fmtDuration 95');
assert.equal(lib.fmtDuration(30), '30 min', 'fmtDuration 30');

// ICS
var ics = lib.buildIcs(lib.optimiseRoute(['haji', 'mosque', 'bussorah', 'littleindia'].map(lib.spotById)), lib.parseTime('08:00'));
assert(ics.indexOf('BEGIN:VCALENDAR') === 0, 'ics starts with VCALENDAR');
assert(ics.indexOf('DTSTART:') !== -1 && ics.indexOf('DTEND:') !== -1, 'ics has start/end');
assert(ics.indexOf('Haji Lane') !== -1, 'ics mentions a stop');
console.log('ok  ICS generated (' + ics.split('\r\n').length + ' lines)');

console.log('All route-planner tests passed.');
