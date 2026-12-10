ARCHIVED 2026-11-03: work completed and merged; main @ 80a3a6d (last session commit d8b3c12, PR #43).

# Handoff: AI SDK v7, Node 24, lint in CI en chat-fixes

Datum: 2026-11-03
Repo: Prometheus1993/my-portfolio, branch `main` @ `80a3a6d`

## Doel
De drie Dependabot-PRs voor de AI SDK (#30, #32, #33) waren kapot. Die zijn opgelost, en de problemen die daarbij aan het licht kwamen ook.

## Status: KLAAR
- Productie: https://my-portfolio-k2im.vercel.app draait `80a3a6d`, deploy geslaagd.
- Smoke-test: `/` 200, `/work/road-to-ragnarok` 200, `GET /api/chat` 405.
- CI en CodeQL op `main` zijn groen voor `d8b3c12` en `80a3a6d`.
- De gebruiker heeft de chat getest op de preview en lokaal. Productie is daarna niet meer in de browser getest.
- Geen open branches of PRs uit deze sessie.

## Gemerged
| PR | Inhoud |
|---|---|
| #34 | `ai` ^7, `@ai-sdk/google` ^4, `@ai-sdk/react` ^4. Node 24: CI `node-version: 24`, `.nvmrc` 24, `engines.node` "24.x". In `route.ts`: `isStepCount` en `createUIMessageStreamResponse` + `toUIMessageStream`. Inputvalidatie aangescherpt: `detectInjection` draait op elke user-turn en alleen de rollen user/assistant zijn toegestaan. Superseded #30/#32/#33 (gesloten). |
| #39 | 15 lint-problemen opgelost zonder eslint-disable. `npm run lint` draait nu in de CI-job "Build & guardrail gates". |
| #40 | `dependabot.yml`: de groep `ai-sdk` (alleen majors, staat bovenaan) en een `ignore` voor `typescript` semver-major. |
| #42 | Comment in `route.ts`: de output-lek-check (`isOutputSafe` in `onFinish`) is bewust monitoring-only. De bot-thread op #34 is beantwoord. |
| #43 | Case studies (`getAllCaseStudies()`) zitten nu in de systeemprompt, plus lenient name matching. Assistant-turns gaan weer mee: alleen tekst, gesanitized, max 1500 tekens. Naam overal "Jesus O.Bulan". |
| #41 | Dependabot: TypeScript 5.8.3 -> 5.9.3, alleen de lockfile. |

## Beslissingen (door de gebruiker)
- Volledige upgrade naar v7 en Node 24. Vercel is door de gebruiker zelf op Node 24 gezet.
- De Dependabot-groep `ai-sdk` alleen voor majors. /worth-it gaf SHRINK: minor/patch blijven in `prod-minor-patch`.
- TS 7 nog niet. `typescript-eslint` 8.72.1 crasht erop met "typescript-eslint does not support TS 7.0". #36 gesloten zonder merge.
- Output-lek-risico geaccepteerd (laag): de model-context bevat alleen publieke portfoliodata en geen secrets.
- Het telefoonnummer blijft in `portfolio-data.ts` staan.
- Naam: "Jesus O.Bulan". Email, domein en CV-bestandsnamen ongewijzigd. De CV-PDFs zijn niet aangepast; de gebruiker vindt dat niet nodig.
- Dependabot-alert #33 (minimatch, dev-only via typescript-eslint) is dismissed als `not_used`. Er zijn 0 open alerts.

## Open items (geen actie nodig nu)
1. **Projectvragen zonder tekst** (eigenaar: gebruiker, beslissing). Vragen als "tell me about road to ragnarok" geven alleen de `showProjects`-kaart en geen tekst. Oorzaak: regel 6 in `src/lib/ai/prompt.ts` laat het model de tool gebruiken bij projectvragen. Mogelijke fix: de kaart alleen tonen bij een overzichtsvraag en bij één project in tekst antwoorden. De gebruiker heeft dit afgewezen voor nu.
2. **TS 7** (eigenaar: toekomstige sessie). Haal de `ignore` in `.github/dependabot.yml` (regels 12-17) pas weg als `eslint-config-next` een `typescript-eslint` meelevert die TS 7 ondersteunt. Test daarna lint op Node 24.

## Bewijs
- Run-ID's CI op `main`: 41647842718 (80a3a6d) en 41647784599 (d8b3c12). CodeQL: 41647843293 en 41647784505. Alle vier success.
- De TS 7-test (lint crash, tsc/build/verify pass) staat in het builder-rapport van deze sessie. Lokaal geen artefacten.
- Lokale repro van de chat-bug en -fix: scratchpad-kopie in `/private/tmp/claude-501/-Users-jesusobulan-Desktop-personal-my-portfolio/29d3679b-53f6-43cd-bb71-79e9c5b830f6/scratchpad/app` (tijdelijk, mag weg).

## Omgeving
- Node via absoluut pad: `export PATH=~/.nvm/versions/node/v24.22.2/bin:$PATH`. De node/npm shell-functies zijn kapot.
- `gh pr merge` wordt geblokkeerd door de auto-mode classifier. Mergen doet de gebruiker zelf.
- `/api/chat` vereist een `Origin`/`Referer` van localhost, jesusobulan.xyz of *.vercel.app, en heeft een rate limit van 10 verzoeken per uur per IP.

## Volgende stap
Geen. Bij een nieuwe sessie: begin bij open item 1 of 2, als de gebruiker daarom vraagt.
