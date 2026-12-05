# FitPilot AI

**Don't just plan your workout. Master it.**

FitPilot is a personal fitness agent that builds a weekly training plan and balanced meals from a short profile, counts exercise repetitions in real time with on-device pose tracking, and adjusts the next session from your feedback.

**Live demo:** https://yuxiangzheng-cmd.github.io/fitpilot/

## What it does

| Area | Behaviour |
| --- | --- |
| Onboarding | Age group, experience, goal, equipment, training days, session length, diet, allergies, budget, recovery status and limitations. Saved in LocalStorage. |
| Dashboard | Today's session, weekly calendar, completion progress, recovery status, coach notes, live agent log and today's meals. |
| Workout planner | Exercise cards with muscle group, sets × reps, load guidance, rest, instructions, per-set actual reps and completion. Replace individual exercises and reschedule days. |
| Live Coach | Real MediaPipe Pose Landmarker on the webcam: 33 landmarks, skeleton overlay, joint angle, movement phase, rep counting, coaching cues and optional voice feedback. |
| Nutrition | Breakfast, lunch, dinner and optional snacks filtered by diet and allergies, with ingredients, preparation, nutrition notes, substitutions and an exportable shopping list. |
| Adaptive agent | After each workout, difficulty, fatigue, discomfort and available time feed back into the next plan. |
| English / 中文 | A header toggle switches the whole app instantly, including onboarding, agent logs, saved history and the spoken coach. The choice persists across visits. |

## Agent design

The agent exposes six tools: `getUserProfile`, `getWorkoutHistory`, `generateWorkoutPlan`, `generateMealPlan`, `validatePlan` and `updatePlan`. Each workflow calls the tools it needs, validates the generated plan (exercise volume, rest, reported limitations, allergens, restricted-dieting language) and saves the result. Every tool call is written to the activity log shown in the app.

**No LLM is used.** No API key is configured, so planning is done by a deterministic rule-based planner, and the UI labels it that way. Pose tracking is real on-device AI inference through `@mediapipe/tasks-vision`. Nothing fakes tool execution or tracking.

## Architecture

```
src/
  agent/tools.js     Rule-based agent: six tools, plan validation, adjustment logic
  lib/data.js        Exercise and meal library (language-independent IDs)
  lib/store.jsx      Reducer store persisted to LocalStorage (profile, plan, history, log, progress)
  lib/pose.js        MediaPipe Pose Landmarker loader (model and WASM served from /public)
  lib/repCounter.js  Joint-angle measurement and rep state machine
  lib/i18n.jsx       Language context, EN/ZH dictionaries, translator for stored content
  lib/locales/       English and Simplified Chinese dictionaries
  pages/             Onboarding, Dashboard, Workout, LiveCoach, Nutrition, Profile
  components/        Shared UI, feedback dialog, exercise illustrations
public/
  models/            pose_landmarker_lite.task
  mediapipe/         MediaPipe vision WASM runtime
  meals/             Meal photos
```

The app is a single-page React app with no backend. Content is stored with language-independent IDs and translated at render time, so saved plans and logs display correctly in either language. The production build sets `base: /fitpilot/` (see `vite.config.js`) so every asset resolves under the GitHub Pages sub-path.

## Qoder's contribution

The application was built with [Qoder](https://qoder.com), a coding agent, from a written product brief. Qoder wrote and revised the code, including the bilingual mode, and set up the GitHub Pages deployment. The product requirements, design direction and feature decisions came from the project owner.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:8000.

Requirements: Node 18+, a modern browser (Chrome or Edge recommended) and a webcam for the Live Coach. The browser only allows camera access on `localhost` or HTTPS.

## Deployment

The site is served from the `gh-pages` branch, which holds the contents of `dist/` built with `base: /fitpilot/`. `.github/workflows/deploy.yml` is prepared to build and deploy automatically on every push to `main` once the repository's Pages source is switched from the `gh-pages` branch to "GitHub Actions".

## Known limitations

- Planning is rule-based; there is no LLM, login, server or cross-device sync. Data lives in one browser's LocalStorage.
- Rep counting supports a small set of exercises and depends on camera angle, lighting and the person staying fully in frame.
- The camera requires HTTPS or `localhost`. Voice feedback depends on which speech voices are installed in the browser.
- The Chinese voice coach and live camera counting were not exercised end to end during development.
- FitPilot offers general fitness guidance, not medical advice.

## Privacy

- Profile, plans, history and logs stay in this browser's LocalStorage.
- Camera frames are processed locally and never uploaded or stored.
- No authentication, database or server.

## Safety

FitPilot provides general fitness guidance, not medical advice. Rep counting uses movement heuristics, not medical standards. Reported pain replaces the next session with a low-intensity recovery workout and advises seeking professional guidance. Meals never prescribe calorie deficits or restrictive dieting.

## Tech

React, Vite, Tailwind CSS, Lucide icons, MediaPipe Pose Landmarker, Web Speech API, LocalStorage.
