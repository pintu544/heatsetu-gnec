# HeatSetu — DESIGN

Static site, zero dependencies, no build step: `index.html`, `styles.css`,
`engine.js` (pure logic, shared by browser + Node tests), `app.js` (UI).
Deploys anywhere static; demo on personal Vercel.

## Engine (`engine.js`, UMD-style export for Node tests)
- `heatIndexC(tempC, rh)` — Rothfusz regression in °F, returned in °C,
  with low/high humidity adjustments; simple-formula fallback below 80°F.
- `riskBand(hiC)` — thresholds 27 / 32 / 41 / 54 °C.
- `workRest(band, workload, acclimatised)` — work minutes per hour table
  (heavier work and unacclimatised workers get more rest; extreme
  danger = 0 work minutes, stop-work).
- `hydrationMl(band, workload)` — ml per hour, capped.
- `planShift({profile, startHour, hours, workload, acclimatised})` —
  per-hour rows + totals (work, rest, water litres, peak band, alerts).
- `readiness(checklist)` — % + missing actions.
- `crewPlan(plan, workers)` — water litres, peak shade seats, rest total.
- `planCsv(plan)` — CSV with proper quoting.
- Validation throws on out-of-range temp/RH/hours/workers.

## UI
Warm sand/terracotta/teal palette (heat + shade), large tap targets,
mobile-first single column widening to two columns. Scenario chips,
sliders, segmented workload, toggles, hourly heat bars coloured by
band, result cards, checklist, crew planner, CSV download, Hindi toggle
for core labels, methodology + synthetic-data disclosure footer.

Audience note: worker-facing copy is short, concrete, numbers first
("Work 30 min, rest 30 min, drink 750 ml this hour"), Hindi toggle for
the labels a worker actually reads.
