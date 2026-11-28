/* Philmography Photo Walk Route Planner — Singapore
   All logic runs in the browser. No account, no tracking.
   Distances are approximate: haversine × 1.3 for real streets,
   walked at a relaxed 4.5 km/h. */
'use strict';

/* ------------------------------------------------------------------ */
/* Data                                                               */
/* ------------------------------------------------------------------ */

var SPOTS = [
  { id: 'haji',        name: 'Haji Lane',                 area: 'Kampong Glam',   lat: 1.3020, lng: 103.8590, best: 'Morning golden hour', mins: 30, mrt: 'Bugis',          note: 'Colourful shophouses glow in low morning sun, and the lane is quiet before the shops open.' },
  { id: 'mosque',      name: 'Sultan Mosque & Arab St',   area: 'Kampong Glam',   lat: 1.3021, lng: 103.8597, best: 'Morning golden hour', mins: 25, mrt: 'Bugis',          note: 'Warm light across the mosque dome and textiles — best before the midday crowds.' },
  { id: 'bussorah',    name: 'Bussorah Street',           area: 'Kampong Glam',   lat: 1.3027, lng: 103.8597, best: 'Morning golden hour', mins: 20, mrt: 'Bugis',          note: 'Café tables and the mosque at the end of the street — the classic Kampong Glam frame.' },
  { id: 'littleindia', name: 'Little India · Tekka',      area: 'Little India',   lat: 1.3059, lng: 103.8496, best: 'Morning golden hour', mins: 35, mrt: 'Little India',   note: 'Saturated colour everywhere — murals, flower garlands, shopfronts — in soft morning light.' },
  { id: 'chinatown',   name: 'Chinatown · Pagoda St',     area: 'Chinatown',      lat: 1.2836, lng: 103.8443, best: 'Late afternoon',      mins: 35, mrt: 'Chinatown',      note: 'Lanterns, shophouses and five-foot ways catch the last warm light of the day.' },
  { id: 'keongsaik',   name: 'Keong Saik & Duxton Hill',  area: 'Chinatown',      lat: 1.2795, lng: 103.8413, best: 'Late afternoon',      mins: 25, mrt: 'Outram Park',    note: 'Restored shophouses and quiet lanes — portraits with texture, no crowds.' },
  { id: 'clarkequay',  name: 'Clarke Quay',               area: 'Riverside',      lat: 1.2906, lng: 103.8466, best: 'Blue hour',           mins: 30, mrt: 'Clarke Quay',    note: 'Neon and river reflections once the sky goes deep blue — bring a steady hand.' },
  { id: 'fortcanning', name: 'Fort Canning Park',         area: 'Riverside',      lat: 1.2922, lng: 103.8440, best: 'Morning golden hour', mins: 30, mrt: 'Fort Canning',   note: 'Shade, staircases and old trees — good when the sun is already strong elsewhere.' },
  { id: 'merlion',     name: 'Marina Bay waterfront',     area: 'Marina Bay',     lat: 1.2868, lng: 103.8545, best: 'Evening golden hour',  mins: 30, mrt: 'Raffles Place',  note: 'Skyline backlight and long reflections on the water as the sun drops behind the city.' },
  { id: 'esplanade',   name: 'Esplanade',                 area: 'Marina Bay',     lat: 1.2897, lng: 103.8553, best: 'Evening golden hour',  mins: 20, mrt: 'Esplanade',      note: 'Theatres on the Bay — curves, steps and skyline views across the water.' },
  { id: 'gardens',     name: 'Gardens by the Bay',        area: 'Marina Bay',     lat: 1.2828, lng: 103.8636, best: 'Evening → blue hour',  mins: 45, mrt: 'Gardens by the Bay', note: 'Supertrees light up as the sky turns blue. The crossover from golden to blue hour is the shot.' },
  { id: 'botanic',     name: 'Singapore Botanic Gardens', area: 'Tanglin',        lat: 1.3138, lng: 103.8159, best: 'Morning golden hour', mins: 45, mrt: 'Botanic Gardens', note: 'Dappled light through the rain trees — soft, green, and calm before the heat.' },
  { id: 'tiongbahru',  name: 'Tiong Bahru',               area: 'Tiong Bahru',    lat: 1.2862, lng: 103.8266, best: 'Morning golden hour', mins: 30, mrt: 'Tiong Bahru',    note: 'Art-deco blocks and quiet streets; gentle light suits the neighbourhood’s slow pace.' },
  { id: 'eastcoast',   name: 'East Coast Park',           area: 'East Coast',     lat: 1.3028, lng: 103.9075, best: 'Morning golden hour', mins: 40, mrt: 'Mountbatten · 15-min walk', note: 'One of the few places you can watch the sun come up over the sea in Singapore.' },
  { id: 'joochiat',    name: 'Joo Chiat · Koon Seng Rd',  area: 'East Coast',     lat: 1.3102, lng: 103.8989, best: 'Morning golden hour', mins: 30, mrt: 'Dakota',         note: 'Peranakan shophouses in pastel rows — the most photographed street in the east.' },
  { id: 'tanjong',     name: 'Tanjong Beach, Sentosa',    area: 'Sentosa',        lat: 1.2506, lng: 103.8090, best: 'Evening golden hour',  mins: 40, mrt: 'HarbourFront + Sentosa Express', note: 'Proper sunset over the water, and one of the least built-up stretches of coast.' },
  { id: 'jewel',       name: 'Jewel Changi',              area: 'Changi',         lat: 1.3601, lng: 103.9893, best: 'Any time — indoors',  mins: 40, mrt: 'Changi Airport', note: 'The Rain Vortex is sheltered, so this is the rainy-day backup that still looks spectacular.' },
  { id: 'henderson',   name: 'Henderson Waves',           area: 'Southern Ridges', lat: 1.2805, lng: 103.8107, best: 'Morning golden hour', mins: 25, mrt: 'HarbourFront · then bus', note: 'The wave bridge over the treetops — best in soft morning light, before the heat.' }
];

var PRESETS = [
  { name: 'Kampong Glam morning', spots: ['haji', 'mosque', 'bussorah', 'littleindia'], start: '08:00',
    blurb: 'Shophouses, mosque, cafés — then the colour of Little India. 4 stops.' },
  { name: 'Downtown golden hour', spots: ['fortcanning', 'clarkequay', 'esplanade', 'merlion', 'gardens'], start: '16:30',
    blurb: 'Park shade to river neon to Supertrees at blue hour. 5 stops.' },
  { name: 'Heritage morning', spots: ['tiongbahru', 'chinatown', 'keongsaik', 'clarkequay'], start: '08:30',
    blurb: 'Art-deco streets, lanterns and shophouses, ending at the river. 4 stops.' },
  { name: 'East Coast morning', spots: ['eastcoast', 'joochiat'], start: '07:00',
    blurb: 'Sunrise over the sea, then pastel Peranakan shophouses. 2 stops.' }
];

var START_PRESETS = [
  { label: 'Sunrise · 7:00', value: '07:00' },
  { label: 'Morning · 8:30', value: '08:30' },
  { label: 'Afternoon · 16:00', value: '16:00' },
  { label: 'Golden hour · 17:45', value: '17:45' }
];

var WALK_KMH = 4.5;      // relaxed walking pace
var STREET_FACTOR = 1.3; // streets are not straight lines
var AREAS = ['All'].concat(SPOTS.map(function (s) { return s.area; }).filter(function (v, i, a) { return a.indexOf(v) === i; }));

/* ------------------------------------------------------------------ */
/* Pure logic (also exercised by the node test harness)               */
/* ------------------------------------------------------------------ */

function spotById(id) {
  for (var i = 0; i < SPOTS.length; i++) if (SPOTS[i].id === id) return SPOTS[i];
  return null;
}

function haversineKm(a, b) {
  var R = 6371, dLat = (b.lat - a.lat) * Math.PI / 180, dLng = (b.lng - a.lng) * Math.PI / 180;
  var la1 = a.lat * Math.PI / 180, la2 = b.lat * Math.PI / 180;
  var h = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(la1) * Math.cos(la2) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return 2 * R * Math.asin(Math.sqrt(h));
}

function walkKm(a, b) { return haversineKm(a, b) * STREET_FACTOR; }
function walkMinutes(a, b) { return walkKm(a, b) / WALK_KMH * 60; }

function routeDistanceKm(order) {
  var total = 0;
  for (var i = 0; i + 1 < order.length; i++) total += walkKm(order[i], order[i + 1]);
  return total;
}

/* Nearest-neighbour from a given start, then 2-opt improvement. */
function optimiseFrom(start, rest) {
  var order = [start], remaining = rest.slice();
  while (remaining.length) {
    var last = order[order.length - 1], best = 0, bestD = Infinity;
    for (var i = 0; i < remaining.length; i++) {
      var d = walkKm(last, remaining[i]);
      if (d < bestD) { bestD = d; best = i; }
    }
    order.push(remaining.splice(best, 1)[0]);
  }
  var improved = true;
  while (improved) {
    improved = false;
    for (var a = 0; a + 2 < order.length; a++) {
      for (var b = a + 2; b < order.length; b++) {
        var before = walkKm(order[a], order[a + 1]) + (b + 1 < order.length ? walkKm(order[b], order[b + 1]) : 0);
        var after = walkKm(order[a], order[b]) + (b + 1 < order.length ? walkKm(order[a + 1], order[b + 1]) : 0);
        if (after < before - 0.001) {
          order = order.slice(0, a + 1).concat(order.slice(a + 1, b + 1).reverse()).concat(order.slice(b + 1));
          improved = true;
        }
      }
    }
  }
  return order;
}

/* Try every spot as the start and keep the shortest route. */
function optimiseRoute(spots) {
  if (spots.length < 2) return spots.slice();
  var best = null, bestD = Infinity;
  for (var i = 0; i < spots.length; i++) {
    var rest = spots.filter(function (s) { return s !== spots[i]; });
    var order = optimiseFrom(spots[i], rest);
    var d = routeDistanceKm(order);
    if (d < bestD) { bestD = d; best = order; }
  }
  return best;
}

function parseTime(str) {
  var p = (str || '08:00').split(':');
  return (parseInt(p[0], 10) || 0) * 60 + (parseInt(p[1], 10) || 0);
}
function fmtClock(totalMins) {
  var m = ((Math.round(totalMins) % 1440) + 1440) % 1440;
  var h = Math.floor(m / 60), mm = m % 60;
  return (h < 10 ? '0' : '') + h + ':' + (mm < 10 ? '0' : '') + mm;
}
function fmtDuration(mins) {
  mins = Math.round(mins);
  if (mins < 60) return mins + ' min';
  var h = Math.floor(mins / 60), m = mins % 60;
  return h + ' h' + (m ? ' ' + m + ' min' : '');
}

/* Build the timed itinerary: list of {type:'stop'|'walk', ...}. */
function buildItinerary(order, startMins) {
  var items = [], t = startMins;
  for (var i = 0; i < order.length; i++) {
    items.push({ type: 'stop', spot: order[i], arrive: t, depart: t + order[i].mins });
    t += order[i].mins;
    if (i + 1 < order.length) {
      var w = walkMinutes(order[i], order[i + 1]);
      items.push({ type: 'walk', from: order[i], to: order[i + 1], km: walkKm(order[i], order[i + 1]), mins: w, start: t, end: t + w });
      t += w;
    }
  }
  return { items: items, end: t };
}

function routeTotals(order) {
  var walk = 0, shoot = 0;
  for (var i = 0; i < order.length; i++) shoot += order[i].mins;
  for (var i = 0; i + 1 < order.length; i++) walk += walkMinutes(order[i], order[i + 1]);
  return { distanceKm: routeDistanceKm(order), walkMins: walk, shootMins: shoot, totalMins: walk + shoot };
}

/* .ics for the whole walk (single event, itinerary in the description). */
function buildIcs(order, startMins, dateStr) {
  var itin = buildItinerary(order, startMins);
  var d = dateStr || new Date().toISOString().slice(0, 10);
  function stamp(mins) {
    var base = new Date(d + 'T00:00:00+08:00').getTime() + mins * 60000;
    var x = new Date(base);
    function p(n) { return (n < 10 ? '0' : '') + n; }
    return x.getUTCFullYear() + p(x.getUTCMonth() + 1) + p(x.getUTCDate()) + 'T' + p(x.getUTCHours()) + p(x.getUTCMinutes()) + '00Z';
  }
  var lines = itin.items.map(function (it) {
    if (it.type === 'stop') return fmtClock(it.arrive) + '–' + fmtClock(it.depart) + '  ' + it.spot.name + ' (' + it.spot.mins + ' min)';
    return '  walk ' + fmtClock(it.start) + '–' + fmtClock(it.end) + '  ' + it.from.name + ' → ' + it.to.name + ' (' + it.km.toFixed(1) + ' km)';
  });
  var totals = routeTotals(order);
  var desc = 'Philmography photo walk — ' + order.length + ' stops, ' + totals.distanceKm.toFixed(1) + ' km walking, about ' + fmtDuration(totals.totalMins) + ' total.\\n\\n' + lines.join('\\n');
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Philmography//Route Planner//EN',
    'BEGIN:VEVENT', 'UID:philmography-walk-' + d + '@github.io',
    'DTSTAMP:' + stamp(0).replace(/T000000Z$/, 'T000000Z'),
    'DTSTART:' + stamp(startMins), 'DTEND:' + stamp(itin.end),
    'SUMMARY:Philmography photo walk — ' + order.map(function (s) { return s.name; }).join(' → '),
    'DESCRIPTION:' + desc, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
}

/* ------------------------------------------------------------------ */
/* Browser UI                                                         */
/* ------------------------------------------------------------------ */

if (typeof document !== 'undefined') {
  var selected = [];   // spot ids, in pick order
  var filter = 'All';
  var startMode = 'auto';
  var reversed = false;

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  function readHash() {
    var m = (location.hash || '').match(/route=([a-z0-9,]+)/);
    if (m) {
      var ids = m[1].split(',').filter(function (id) { return spotById(id); });
      if (ids.length) selected = ids;
    }
    var s = (location.hash || '').match(/start=(\d{2}:\d{2})/);
    if (s) $('start-time').value = s[1];
  }

  function writeHash() {
    var h = selected.length ? '#route=' + selected.join(',') + '&start=' + $('start-time').value : '#';
    try { history.replaceState(null, '', h); } catch (e) { location.hash = h; }
  }

  function renderPresets() {
    $('presets').innerHTML = PRESETS.map(function (p, i) {
      return '<button type="button" class="preset" data-preset="' + i + '"><strong>' + esc(p.name) + '</strong><span>' + esc(p.blurb) + '</span></button>';
    }).join('');
    Array.prototype.forEach.call(document.querySelectorAll('[data-preset]'), function (btn) {
      btn.addEventListener('click', function () {
        var p = PRESETS[+btn.getAttribute('data-preset')];
        selected = p.spots.slice();
        $('start-time').value = p.start;
        startMode = 'auto'; $('start-mode').value = 'auto'; reversed = false;
        render();
        document.getElementById('route').scrollIntoView({ behavior: 'smooth' });
      });
    });
  }

  function renderFilters() {
    $('filters').innerHTML = AREAS.map(function (a) {
      return '<button type="button" class="filter' + (a === filter ? ' active' : '') + '" data-area="' + esc(a) + '">' + esc(a) + '</button>';
    }).join('');
    Array.prototype.forEach.call(document.querySelectorAll('[data-area]'), function (btn) {
      btn.addEventListener('click', function () { filter = btn.getAttribute('data-area'); renderSpots(); renderFilters(); });
    });
  }

  function renderSpots() {
    var list = SPOTS.filter(function (s) { return filter === 'All' || s.area === filter; });
    $('spots-grid').innerHTML = list.map(function (s) {
      var sel = selected.indexOf(s.id) !== -1;
      return '<button type="button" class="place' + (sel ? ' selected' : '') + '" data-spot="' + s.id + '" aria-pressed="' + sel + '">' +
        '<span class="place-num">' + (sel ? (selected.indexOf(s.id) + 1) : '＋') + '</span>' +
        '<h3>' + esc(s.name) + '</h3>' +
        '<p class="best">' + esc(s.best) + ' · ' + s.mins + ' min</p>' +
        '<p>' + esc(s.note) + '</p>' +
        '<p class="place-meta">' + esc(s.area) + ' · MRT: ' + esc(s.mrt) + '</p></button>';
    }).join('');
    $('spots-count').textContent = selected.length + ' spot' + (selected.length === 1 ? '' : 's') + ' picked · ' + SPOTS.length + ' spots in total.';
    Array.prototype.forEach.call(document.querySelectorAll('[data-spot]'), function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-spot');
        var i = selected.indexOf(id);
        if (i === -1) selected.push(id); else selected.splice(i, 1);
        reversed = false;
        render();
      });
    });
  }

  /* Schematic map: project lat/lng onto a 900×520 box. */
  function project(lat, lng) {
    var x = (lng - 103.60) / (104.05 - 103.60) * 880 + 10;
    var y = (1.47 - lat) / (1.47 - 1.24) * 500 + 10;
    return [x, y];
  }

  function renderMap(order) {
    var pts = order.map(function (s) { var p = project(s.lat, s.lng); return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ');
    var markers = order.map(function (s, i) {
      var p = project(s.lat, s.lng);
      return '<g><circle cx="' + p[0] + '" cy="' + p[1] + '" r="15" class="map-dot"/><text x="' + p[0] + '" y="' + (p[1] + 5) + '" class="map-num">' + (i + 1) + '</text>' +
        '<title>' + esc((i + 1) + '. ' + s.name) + '</title></g>';
    }).join('');
    var labels = order.map(function (s, i) {
      var p = project(s.lat, s.lng);
      return '<text x="' + (p[0] + 18) + '" y="' + (p[1] + 4) + '" class="map-label">' + esc(s.name) + '</text>';
    }).join('');
    $('map-wrap').innerHTML =
      '<svg viewBox="0 0 900 520" role="img" aria-label="Schematic map of the route">' +
      '<rect width="900" height="520" class="map-sea"/>' +
      '<path class="map-land" d="M40,300 Q120,240 220,230 Q300,180 380,200 Q470,150 560,180 Q660,150 760,210 Q830,240 860,300 Q840,360 760,380 Q660,420 560,390 Q470,430 380,400 Q280,420 200,380 Q110,380 60,340 Z"/>' +
      (order.length > 1 ? '<polyline points="' + pts + '" class="map-route"/>' : '') +
      markers + labels + '</svg>';
  }

  function currentOrder() {
    var spots = selected.map(spotById).filter(Boolean);
    if (spots.length < 2) return spots;
    var order = startMode === 'first' ? optimiseFrom(spots[0], spots.slice(1)) : optimiseRoute(spots);
    return reversed ? order.slice().reverse() : order;
  }

  function renderRoute() {
    var order = currentOrder();
    renderMap(order);
    var startMins = parseTime($('start-time').value);

    if (order.length === 0) {
      $('route-summary').textContent = 'Pick at least two spots and the planner will order them into the shortest walking route.';
      $('totals').innerHTML = '<p class="muted">No spots picked yet.</p>';
      $('route-order').innerHTML = '<li class="muted">Your route will appear here.</li>';
      $('itinerary-list').innerHTML = '<p class="muted">Pick some spots to see your timed itinerary.</p>';
      $('download-ics').disabled = true;
      return;
    }
    if (order.length === 1) {
      $('route-summary').textContent = 'One spot picked — add another to build a walking route.';
      $('totals').innerHTML = '<p><strong>' + esc(order[0].name) + '</strong> · ' + order[0].mins + ' min shooting</p>';
      $('route-order').innerHTML = '<li><strong>1 · ' + esc(order[0].name) + '</strong><span class="muted"> — ' + esc(order[0].note) + '</span></li>';
      $('itinerary-list').innerHTML = '<p class="muted">Add a second stop to see walking legs and times.</p>';
      $('download-ics').disabled = false;
      return;
    }

    var totals = routeTotals(order);
    var itin = buildItinerary(order, startMins);
    $('route-summary').textContent = order.length + ' stops · ' + totals.distanceKm.toFixed(1) + ' km walking · about ' + fmtDuration(totals.totalMins) + ' from ' + fmtClock(startMins) + ' to ' + fmtClock(itin.end) + '.';
    $('totals').innerHTML =
      '<div class="total-row"><span>Walking</span><strong>' + totals.distanceKm.toFixed(1) + ' km · ' + fmtDuration(totals.walkMins) + '</strong></div>' +
      '<div class="total-row"><span>Shooting</span><strong>' + fmtDuration(totals.shootMins) + '</strong></div>' +
      '<div class="total-row"><span>Total</span><strong>' + fmtDuration(totals.totalMins) + '</strong></div>' +
      '<div class="total-row"><span>Finish</span><strong>' + fmtClock(itin.end) + '</strong></div>';
    $('route-order').innerHTML = order.map(function (s, i) {
      var leg = i + 1 < order.length ? '<span class="leg">↓ ' + walkKm(s, order[i + 1]).toFixed(1) + ' km · ' + Math.round(walkMinutes(s, order[i + 1])) + ' min walk</span>' : '';
      return '<li><strong>' + (i + 1) + ' · ' + esc(s.name) + '</strong><span class="muted"> — ' + esc(s.best) + ' · ' + s.mins + ' min · MRT: ' + esc(s.mrt) + '</span>' + leg + '</li>';
    }).join('');
    $('itinerary-list').innerHTML = itin.items.map(function (it) {
      if (it.type === 'stop') {
        return '<div class="itin-row stop"><span class="itin-time">' + fmtClock(it.arrive) + ' – ' + fmtClock(it.depart) + '</span><span><strong>' + esc(it.spot.name) + '</strong><span class="muted"> — shoot for ' + it.spot.mins + ' min · ' + esc(it.spot.best) + '</span></span></div>';
      }
      return '<div class="itin-row walk"><span class="itin-time">' + fmtClock(it.start) + ' – ' + fmtClock(it.end) + '</span><span class="muted">Walk ' + it.km.toFixed(1) + ' km · ' + Math.round(it.mins) + ' min · ' + esc(it.from.name) + ' → ' + esc(it.to.name) + '</span></div>';
    }).join('') +
    '<div class="itin-row stop"><span class="itin-time">' + fmtClock(itin.end) + '</span><span><strong>Walk finished</strong><span class="muted"> — ' + totals.distanceKm.toFixed(1) + ' km walked, ' + fmtDuration(totals.totalMins) + ' total</span></span></div>';
    $('download-ics').disabled = false;
  }

  function render() {
    renderSpots();
    renderRoute();
    writeHash();
  }

  function downloadIcs() {
    var order = currentOrder();
    if (!order.length) return;
    var blob = new Blob([buildIcs(order, parseTime($('start-time').value))], { type: 'text/calendar' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'philmography-photo-walk.ics';
    document.body.appendChild(a); a.click(); a.remove();
    $('share-status').textContent = 'Calendar file downloaded — open it to add the walk to your calendar.';
  }

  function copyLink() {
    writeHash();
    var url = location.href;
    function done() { $('share-status').textContent = 'Share link copied — it opens this exact route and start time.'; }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(done, function () { $('share-status').textContent = 'Copy this link: ' + url; });
    } else {
      $('share-status').textContent = 'Copy this link: ' + url;
    }
  }

  function init() {
    renderPresets();
    renderFilters();
    $('preset-times').innerHTML = START_PRESETS.map(function (p) {
      return '<button type="button" class="chip" data-time="' + p.value + '">' + esc(p.label) + '</button>';
    }).join('');
    Array.prototype.forEach.call(document.querySelectorAll('[data-time]'), function (btn) {
      btn.addEventListener('click', function () { $('start-time').value = btn.getAttribute('data-time'); render(); });
    });
    $('start-time').addEventListener('change', render);
    $('start-mode').addEventListener('change', function (e) { startMode = e.target.value; render(); });
    $('clear-route').addEventListener('click', function () { selected = []; reversed = false; render(); });
    $('reverse-route').addEventListener('click', function () { reversed = !reversed; render(); });
    $('download-ics').addEventListener('click', downloadIcs);
    $('copy-link').addEventListener('click', copyLink);
    $('print-itinerary').addEventListener('click', function () { window.print(); });
    readHash();
    if (!selected.length) { selected = PRESETS[1].spots.slice(); $('start-time').value = PRESETS[1].start; }
    render();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
}

if (typeof module !== 'undefined') {
  module.exports = { SPOTS: SPOTS, PRESETS: PRESETS, haversineKm: haversineKm, walkKm: walkKm, walkMinutes: walkMinutes, optimiseRoute: optimiseRoute, optimiseFrom: optimiseFrom, routeDistanceKm: routeDistanceKm, buildItinerary: buildItinerary, routeTotals: routeTotals, buildIcs: buildIcs, parseTime: parseTime, fmtClock: fmtClock, fmtDuration: fmtDuration, spotById: spotById };
}
