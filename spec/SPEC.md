# HeatSetu — SPEC (GNEC Hackathon 2027 Winter, SDG 13 Climate Action)

Prep prototype built 20 Dec 2026, before the event window
(26 Jan–26 Mar 2027). The Devpost page states no built-during-window or
AI-voice rule as of 20 Dec 2026; even so, this is disclosed as prep and
the submitted build/demo should be refreshed in-window before filing.

## Problem
Outdoor workers in Indian cities — street vendors, delivery riders,
construction crews — face rising heat stress, but generic weather apps
only show temperature. They do not answer: "How many minutes can I work
this hour, how much water do I need, and when must I stop?" NGOs and
small employers have no simple tool to plan a heat-safe shift or size
shade/water for a crew. SDG 13.1 (resilience to climate hazards) and
13.3 (education/awareness).

## Users
1. Outdoor worker planning today's shift (mobile, low bandwidth).
2. NGO / contractor / vendor-association coordinator sizing water,
   shade and rest capacity for a crew.

## Requirements
- R1 Heat-index engine: Rothfusz regression from temperature + humidity,
  NWS-style risk bands (low / caution / extreme caution / danger /
  extreme danger).
- R2 Shift planner: per-hour work/rest minutes by band, workload
  (light/moderate/heavy) and acclimatisation; hydration ml/hour;
  stop-work alert at extreme danger.
- R3 Synthetic scenarios (clearly labelled synthetic): vendor afternoon,
  humid delivery shift, construction morning — hourly temp/RH profiles.
  No live weather claim; user can override temp/humidity manually.
- R4 Readiness checklist (shade, water, ORS, rest area, buddy, hat)
  scored as a percentage with missing-item actions.
- R5 Crew planner: N workers → total drinking water, shade seats needed
  at peak rest, rest-minutes total. Deterministic arithmetic.
- R6 Export the shift plan as CSV; printable summary.
- R7 English/Hindi label toggle for core worker-facing labels.
- R8 Honest methodology section: formulas, band thresholds, limits
  (not medical advice, not a forecast, synthetic demo data).

## Non-goals
No live weather API, no medical diagnosis, no employer surveillance,
no accounts, no location tracking.

## Success measures (demo)
- A worker gets a full shift plan in under a minute.
- Engine tests cover heat index, bands, work/rest, hydration, crew
  totals, CSV and validation.
