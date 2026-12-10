# Workspace OS: portfolio revamp spec (draft, wacht op goedkeuring)

Datum: 2026-11-14. Status: GOEDGEKEURD 2026-11-14. Sitetaal Engels (bevestigd). Chatbot heet **Winston** (gewijzigd 2026-11-14, was Clippy).

## 1. Doel
Een portfolio waarbij een tech lead bij Devoteam (en daarna andere werkgevers) denkt: "die wil ik in mijn team".
Devs en community zijn een tweede doelgroep: die bedienen we met de speelse laag (terminal, easter eggs).
Betaald werk voor mensen in de omgeving komt NIET publiek op de site (geen "hire me", geen prijzen, geen klantnamen).

## 2. Positionering
- **Student software developer** (gewijzigd 2026-11-14, was "AI-native builder"). AI is een tool, geen identiteit; in About eerlijk vermelden dat hij dagelijks met Claude Code werkt. Solace is het bewijsstuk (hero).
- Eerlijk: geen skill-niveaus en geen "expert". Skills = "wat ik oplever" + "hoe ik werk" + "gebouwd met" (stack als bewijs per project).
- Status: **Incoming Software Engineer Intern @ Devoteam, Brussel (feb tot mei 2027).** Student Bachelor IT & Software (AP, verkort traject, tot jun 2027).
- Sitetaal: Engels (zoals nu). AANNAME, te bevestigen.

## 3. Concept: Workspace OS
De site is een eigen futuristisch besturingssysteem, "Workspace OS". Niet scrollen; alles gebeurt in vensters en widgets.
De YoRHa-skin verdwijnt volledig (scanlines, HUD-haakjes, dither, NieR-verwijzingen).

### Desktop (desktop en laptop)
- **Boot:** maximaal 1,5 s, alleen bij het eerste bezoek (localStorage), met een "skip"-knop, en overgeslagen bij `prefers-reduced-motion`.
- **Bureaublad-widgets, zichtbaar zonder klik** (de recruiter-test van 10 tot 30 s):
  - Identiteit: naam, "AI-native builder", Antwerpen.
  - Status: Devoteam-stage feb tot mei 2027.
  - Featured: Solace (thumbnail of loop, knop "Open").
  - Snelle acties: CV (EN/NL), e-mail kopiëren, LinkedIn, GitHub.
- **Taakbalk onderaan:** app-iconen, open vensters, ⌘K, klok, now-playing (fase 2).
- **Vensters:** echte DOM (selecteerbaar en screenreader-vriendelijk), sleepbaar, focus, minimaliseren en sluiten, Esc.
- **Apps (fase 1):**
  - `Solace`: case in het kort, video-loops, en de link naar de gehoste demo zodra die er is.
  - `Workspace OS + Pod`: dit portfolio en de chatbot als project.
  - `Lab`: map met experimenten (Blender-assets, MCP-tools, de eigen Claude Code-setup).
  - `About`: korte bio, hoe ik werk met AI, opleiding.
  - `Contact`.
  - `Pod` (chatbot): hernoemd, nieuwe identiteit, dezelfde geharde backend.
  - `Wedding Hub`: teaser-icoon "coming soon", niet klikbaar of met alleen een melding.
- **Deep links:** elke app heeft een eigen URL (bijv. `/?app=solace` of `/apps/solace`), voor delen en SEO. Er is een SSR- of `noscript`-fallback met de kerninhoud als gewone tekst.

### Mobiel
Een aparte phone-OS-weergave op dezelfde URL: homescreen met app-iconen en widgets, apps openen fullscreen, tab bar onderaan.
Gebruikt `svh`/`dvh` in plaats van `100vh`.

## 4. Visueel systeem (voorstel, wordt in fase 1 eerst als prototype getoond)
- Donkere basis, glass-panelen (blur + subtiele rand), één accentkleur met zachte gloed, wallpaper met diepte.
- Typografie: een moderne grotesk voor de UI, mono alleen voor de terminal en metadata.
- Motion: vensters openen vanaf het icoon (spring), widgets met subtiele live-beweging, alles pauzeerbaar en uit bij reduced motion (WCAG 2.2.2).
- 3D (fase 3): een Blender-object of -wallpaper via R3F. Het laadt pas NA de eerste weergave; LCP blijft HTML of tekst (doel ≤ 2,5 s).

## 5. Wat verdwijnt
- Blog (13 Brightest-weken), de `/work/[slug]`-case studies, de Brightest-tool, Wedding Hub als case.
- Brightest, Atlas Copco en oude jobs uit de tijdlijn (keuze: alles weg). LET OP: de CV-PDF's in `public/` noemen die waarschijnlijk nog wel. Dat is oké, de CV is een apart document.
- YoRHa-componenten (`src/components/yorha/*` behalve wat herbruikbaar is voor ⌘K).
- Oude routes krijgen een redirect naar `/` (of naar de juiste app), zodat er geen 404's komen.

## 6. Wat blijft
- De chatbot-backend (`src/app/api/chat`, `src/lib/ai/*`), inclusief guard en tests. De promptcontext wordt aangepast aan de nieuwe inhoud.
- ⌘K command palette (cmdk), opnieuw gestyled, met app-launcher-acties.
- Next.js 16, Tailwind 4 en framer-motion (de vensters). GSAP en Lenis gaan eruit als ze na de ombouw niet meer nodig zijn.

## 7. Fases
| Fase | Inhoud | Klaar als |
|---|---|---|
| 0 | Klikbaar prototype van bureaublad + 1 venster + taakbalk (stijlproef) | Jesus keurt de look goed |
| 1 | Volledige kern: boot, widgets, alle apps, Pod, ⌘K, phone-OS, redirects, opruimen | build + lint + verify PASS, Jesus heeft de UI bekeken |
| 1b | Gehoste read-only Solace-demo (apart spoor in de Solace-repo) | Haalbaarheid eerst onderzocht, dan apart plan |
| 2 | Terminal-app, live GitHub-widget, Spotify now-playing (server-side token in Vercel) | werkt in productie |
| 3 | Blender-assets via Codex, 3D-wallpaper, mini-game | LCP blijft ≤ 2,5 s |

## 7a. Kenmerk (besloten 2026-11-14, na grill)
- 3D-printer rechtsonder (Codex/Blender GLB, opdracht: docs/ai/tasks/codex-3d-printer.md). Print bij laden 1x een browservenster met Solace-screenshot (6-8 s), daarna stil; hover = printkop beweegt; klik = app "Sites" (Solace + Workspace OS: screenshot, zin, stack, repo-link; geen werk voor derden).
- Achtergrond: platte lijnkaart van Antwerpen (hele Ring + marge), alle straten als haarlijnen, Ring/Leien/Singel sterker, Schelde als vlak, geen gebouwen, kathedraal subtiel gemarkeerd (3D-model later).
- Verkeer: ~20 zachte wit/blauwe lichtpuntjes langs hoofdroutes (sfeer, geen echte data, geen amber).
- Pauzeknop in taakbalk (WCAG 2.2.2) stopt verkeer + printer; reduced motion = stil; verborgen tab = stop.
- Mobiel: stilstaande printer-PNG + lijnkaart zonder verkeer.
- Afgewezen: JO-monogram, 3D-gebouwenkaart (uitvoering oogde goedkoop).

## 7c. Bureaublad zonder widgets + intro (besloten 2026-11-15, na grill)
- Linkerkolom-widgets weg (oogden goedkoop). In de plaats: naam groot als typografie op de kaart (geen kader); daaronder mono terminalregels `$ whoami` (Jesus O.Bulan, student software developer), `$ status` (incoming intern @ Devoteam, Feb to May 2027), `$ now` (building solace v0.7.0 ↗ repo-link); 1x getypt bij eerste bezoek (~1 s), anders/reduced motion direct statisch.
- Bestandsiconen (lijnstijl, mono labels): `solace/` -> Solace, `sites/` -> Sites, `about.md` -> About, `workshop.gcode` -> Workshop-venster met de 3D-printer.
- Taakbalk-systeembalk: GitHub, LinkedIn, e-mail iconen naast pauze + klok. E-mail opent Contact-venster (adres, kopieer, mail openen, "CV on request").
- CV overal weg op de branch: PDF's, links oude site, chatbot resume-tool -> "CV on request via e-mail".
- [AFGEWEZEN 2026-11-15 na review: "ziet er brak uit", volledig verwijderd] Intro (alleen eerste bezoek, desktop): printer groot in het midden, "Print my workspace", [Print] + Enter, naam klein; ~3 s print van een OS-venster, zoom in -> bureaublad. "Skip intro" rechtsboven. Geen intro bij terugkeer, deep link, reduced motion, mobiel. PNG + knop direct, 3D laadt erachter; bureaublad staat al in de HTML.

## 7d. Kleur + opschoning (besloten 2026-11-15, critique ronde 4, /worth-it SHRINK)
- Palet A "Schelde bij schemer": water #0f2630 + rand #1f4a5a, Ring/Leien #3d5f80 @70%, straten #5a6170 laag, canvas #10141a, glas rgba(16,22,30,.74), focused titelbalk #1b2430, terminal-commando's #6f8fae (token --wos-steel), achterlichten #ff8a7a @0.3. Kathedraal = amber stip (vervangt de regel "geen amber op de kaart" voor dit ene punt).
- `$ whoami` -> "student software developer · Antwerp".
- Solace-venster: echte screenshot, kleiner, rechtsonder (Ring zichtbaar). Vensters cascaderen +24px, venster komt naar voren bij focus. Taakbalk: alleen Solace, Sites, Workshop, About, Contact (Workspace OS, Lab, Winston, Wedding Hub verwijderd).

## 7b. Doorgeschoven naar fase 1 (uit de /impeccable critique van 2026-11-14, /worth-it SHRINK)
- Nieuwe vensters schuin achter elkaar laten openen (+24px).
- Fallback als het kopiëren van het e-mailadres mislukt, en het e-mailadres zichtbaar maken.
- De tekst "Coming in phase 1" vervangen door echte inhoud.
- Het panel iets minder doorzichtig maken (~0.72), maar pas NADAT de gerepareerde blur beoordeeld is.
- "How I build" is geschrapt (2026-11-14). Vervangen door een "Now building"-widget (Solace, laatste echte release, repo-link). Fase 2: die widget live maken vanuit GitHub.
- Font (Geist, door de detector gemarkeerd als overgebruikt): beoordelen bij de goedkeuring van de look.

## 8. Open punten
- Nieuwe naam voor Pod 042.
- Sitetaal Engels bevestigen.
- Inhoud van het Lab (welke experimenten).
- Assets: screenshots en video-loops van Solace (Jesus of Codex).

## 9. Referenties (research 2026-11-14)
viram-choksi.in (OS + skip boot + palette), github.com/Mojahedhu/macos_portfolio (zelfde stack, dock),
github.com/muditagrawal-alt/MacOS_Portfolio (aparte mobiele weergave), bruno-simon.com (speelse laag), rauno.me (subtiele details).
