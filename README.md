# HeatSetu — climate-safe shift planner for outdoor workers

Weather apps show temperature. HeatSetu answers the outdoor worker's
question: **work how many minutes, rest how many, drink how much — hour
by hour** — and helps NGOs/contractors size drinking water and shade
for a whole crew. Built for UN SDG 13 (Climate Action), targets 13.1
(resilience) and 13.3 (climate education).

**Live demo:** https://heatsetu-gnec.vercel.app

## What it does
- Heat-index engine (Rothfusz regression, NWS) from temperature +
  humidity, with NWS-style risk bands up to "extreme danger — stop work".
- Hour-by-hour shift plan: work/rest minutes by workload and
  acclimatisation, hydration ml/hour, danger/stop-work alerts.
- Three labelled **synthetic** demo shifts (street vendor, delivery
  rider, construction crew) with temperature/humidity adjustments.
  No live-forecast claim.
- Heat-readiness checklist scored with concrete missing-item actions.
- Crew planner: total drinking water, peak-hour shade seats, total rest.
- English/Hindi toggle for worker-facing labels; CSV plan download.

## Run it
Static site, zero dependencies, no build step:

```sh
python3 -m http.server 4173   # then open http://localhost:4173
npm test                      # engine tests (node --test)
```

## Honesty notes
- All demo weather data is synthetic and labelled in the UI.
- Work/rest and hydration tables are conservative planning guidance,
  **not medical advice**. Anyone dizzy, nauseous or confused needs
  shade, water and medical help immediately.
- Prep prototype for the GNEC Hackathon 2027 Winter (SDG 13), built
  before the event window (26 Jan–26 Mar 2027) and disclosed as prep;
  the submitted build/demo should be refreshed in-window.
- No accounts, no tracking, no location data.

## Structure
`engine.js` pure logic (shared by browser + Node tests) · `app.js` UI ·
`index.html` / `styles.css` · `spec/` SPEC, DESIGN, TASKS ·
`tests/engine.test.js` 14 tests.
