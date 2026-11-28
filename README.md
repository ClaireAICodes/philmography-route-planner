# Philmography Photo Walk Route Planner

Plan a photography walk in Singapore: pick your spots, get the shortest walking route, a timed itinerary and a calendar invite.

Live: **https://claireaicodes.github.io/philmography-route-planner/**

## What it does

- **18 Singapore photo spots** — Haji Lane, Sultan Mosque, Little India, Chinatown, Clarke Quay, Marina Bay, Gardens by the Bay, Botanic Gardens, East Coast Park, Joo Chiat, Sentosa and more — each with its best light, a suggested shooting time and the nearest MRT.
- **Optimised walking route** — nearest-neighbour ordering with 2-opt improvement, trying every spot as the start, so the walk is the shortest possible round. Distances are approximate (straight-line × 1.3 for real streets) at a relaxed 4.5 km/h.
- **Timed itinerary** — pick a start time (or a preset: sunrise, morning, afternoon, golden hour) and get arrival/departure times for every stop plus the walking legs in between.
- **Ready-made routes** — Kampong Glam morning, Downtown golden hour, Heritage morning, East Coast morning.
- **Take it with you** — download a `.ics` calendar file for the whole walk, copy a share link that re-opens the exact route and start time, or print the itinerary.
- **Schematic map** — a simple offline SVG map of Singapore showing your route, no map tiles or tracking.

## How it works

A single static site — `index.html`, `styles.css`, `app.js`. Everything runs in the browser; there is no server, no account and no tracking. The route logic is pure JavaScript and is covered by a small node test (`node test.js`).

Part of the Philmography toolset:

- [Shoot tracker & booking](https://claireaicodes.github.io/philmography-shoot-tracker/)
- [Golden hour planner](https://claireaicodes.github.io/philmography-golden-hour-planner/)

## Notes

Spot positions and walking distances are approximate — use the map to see the shape of your walk, then navigate with your usual maps app. Always check current opening hours and access before you go.
