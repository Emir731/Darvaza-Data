# Android 13-member quality gate

This evaluation applies **only to the Android application**. It must never be added to, injected into, or used to modify the live website. All implementation and evaluation changes belong on the `android` branch.

## Scoring protocol

- Each reviewer perspective gives one independent score from 0 to 100.
- Overall result is the arithmetic mean of all 13 scores: `sum(scores) / 13`.
- Release target: **strictly greater than 90.00** (not 90.00 rounded up).
- Every score must cite observable evidence: a screen, interaction, data record, test result, source citation, or reproducible defect.
- Do not award points for visual polish when the underlying data or functionality is absent.
- Do not infer that a feature works from a label, placeholder, catalogue record, screenshot, or successful compilation.
- If a reviewer cannot verify a criterion, record it as unverified and do not invent evidence.
- Re-evaluate all 13 perspectives after each substantial revision. Preserve prior scores and explain every score change.
- A build passing is necessary but does not establish scientific validity, usability, or a 90+ result.

## The 13 reviewer perspectives

| # | Reviewer | Distinct main question | Evidence expected |
|---|---|---|---|
| 1 | Physical geography professor | Do the terrain, landforms, coordinates, scale and geographic interpretations agree with authoritative geographic evidence? | Correct CRS and coordinates, elevation provenance, scale/resolution, terrain caveats, and no unsupported landform claims. |
| 2 | Remote-sensing and climate professor | Are satellite products, time comparisons, climate variables and uncertainty interpreted scientifically? | Sensor/product identity, acquisition dates, QA/cloud/valid-pixel handling, units, processing provenance, uncertainty and independent validation limits. |
| 3 | Computer-science professor | Is the native app architecture reliable, maintainable, secure and correct from source retrieval through display? | Kotlin/Compose structure, network error handling, parsing, caching, lifecycle, accessibility, tests and reproducible builds. |
| 4 | Teacher — clarity | Can a learner understand each module without specialist knowledge? | Plain-language explanations, defined terms, readable labels and understandable legends. |
| 5 | Teacher — usability | Can a first-time visitor complete the main tasks without confusion? | Navigation, search/filter behaviour, state feedback, empty/error states and consistent controls. |
| 6 | Teacher — evidence | Does every factual claim visibly connect to an appropriate source and its limitations? | Traceable citations, source dates, provenance, distinction between discovery and processed measurements. |
| 7 | Teacher — educational value | Does the app teach geographic and scientific reasoning rather than only display numbers? | Explanations of methods, interpretation examples, uncertainty and learning outcomes. |
| 8 | Teacher — presentation | Is the information hierarchy coherent, readable and consistent without decorative claims? | Typography, contrast, layout, chart/legend readability and visual consistency on supported screen sizes. |
| 9 | High-school student — first use | Can a student understand what the app is and where to begin within the first minute? | First-run experience, onboarding by content hierarchy, obvious next action and useful initial screen. |
| 10 | High-school student — mobile experience and curiosity | Does the app feel natural on a phone and motivate exploration without misleading gamification? | Touch targets, scrolling, responsiveness, performance, language selection and meaningful discovery. |
| 11 | School principal | Does the complete project demonstrate integrity, reliability, coherence and competition readiness? | Consistent scope, honest status labels, reproducible evidence, operational stability and clear project purpose. |
| 12 | Practical visitor — patience and direct usefulness | Can a visitor quickly find the location, understand what the data says and what it does not say? | Fast access to key facts, useful defaults, concise explanations and no unnecessary steps. |
| 13 | Practical visitor — real-world value over show | Does the app provide dependable information and usable results rather than impressive-looking but empty features? | Working data, honest offline/online behaviour, meaningful outputs, clear limitations and no fake live indicators. |

## Review record template

For every iteration, record:

| Reviewer | Score / 100 | Evidence | Main deduction | Required fix |
|---|---:|---|---|---|
| 1–13 | Not yet assessed | Must be recorded | Must be recorded | Must be recorded |

**Do not publish a 90+ claim until all 13 perspectives have evidence-backed scores and the unrounded mean is greater than 90.00.** A model-assisted review is a preliminary engineering assessment, not a substitute for an actual human jury or device testing.
