# Impeccable audit — Workspace OS

Datum: 16 november 2026. Branch: `workspace-os`, basis `5257301` plus de huidige on-gecommitte wijzigingen.

## Oordeel

**De implementatie heeft een samenhangende, projectspecifieke identiteit. De desktop is overtuigend; de mobiele ervaring is nog niet klaar voor publicatie.** De Antwerpse kaart, terminal, echte GitHub-activiteit en Solace-showcase ondersteunen dezelfde portfolio. De twee detectorwaarschuwingen zijn bewuste ontwerpkeuzes en worden niet als defecten aangemerkt.

Deze run is een technische **Impeccable audit**, aangevuld met visuele observaties. Geen formele dual-agent `critique`. Er zijn geen UI-bestanden aangepast. De scores hieronder zijn een beoordeling op basis van de genoemde controles, geen WCAG-certificering of productie-performancebenchmark.

## Audit Health Score

| Dimensie | Score | Belangrijkste bevinding |
| --- | ---: | --- |
| Toegankelijkheid | 2/4 | Vensters maximaliseren/verkleinen heeft geen toetsenbordalternatief; contrastdekking van de nieuwe UI ontbreekt in de bestaande gate. |
| Performance | 3/4 | Video laadt pas op verzoek; 3D en verkeer worden conditioneel geladen. Productie-Web Vitals niet gemeten. |
| Theming | 3/4 | Samenhangend donker palet met gedeelde tokens; enkele oppervlak- en kalenderkleuren staan direct in componenten. Geen themaschakelaar vereist. |
| Responsive | 0/4 | Mobiel contactvenster buiten beeld; startvenster bedekt identiteit; taakbalk knelt. |
| Implementatie-integriteit | 3/4 | Coherente uitvoering; About-label en inhoud komen niet overeen. Detectorwaarschuwingen zijn geen ongeverifieerde foutenlijst. |
| **Totaal** | **11/20** | **Acceptable — significant work needed.** |

**Vijf bevindingen: 1 × P0, 2 × P1, 2 × P2.** Eerst mobiel bereikbaar maken, daarna toetsenbordbediening en About-inhoud. De overige twee punten kunnen in dezelfde afwerkingsronde mee.

## Bevindingen op prioriteit

### 1. [P0] Nieuwe vensters openen op mobiel buiten beeld

- **Locatie:** `src/components/workspace/Window.tsx:204`, `Workspace.tsx:113`, `Desktop.tsx:114`, `Taskbar.tsx:81`.
- **Categorie:** responsive / toegankelijkheid.
- **Bewijs:** op een geëmuleerd viewport van **390 × 844** opent de e-mailknop een Contact-dialog in de accessibility tree, maar op het scherm is alleen een rand aan de rechterkant zichtbaar. Het e-mailadres en de kopieerknop zijn niet te bereiken met de zichtbare mobiele UI. Zie [mobile-contact.jpg](mobile-contact.jpg). De niet-gedockte vensterpositie begint bij `max(22rem, …) + 2rem`, zonder mobiel alternatief. De root clippt overflow en vergrendelt document-scroll. Alleen het bootvenster heeft een viewport-maxbreedte. De taakbalk reserveert daarnaast blijvend ruimte voor tray en klok, waardoor nauwelijks ruimte overblijft voor appnamen.
- **Impact:** een telefoonbezoeker kan de primaire contacttaak niet normaal uitvoeren. Het standaard Solace-venster bedekt ook naam en introductie; zie [mobile.jpg](mobile.jpg). Dit is meer dan een cosmetisch probleem.
- **Standaard:** risico op niet voldoen aan WCAG 1.4.10 (Reflow); geen volledige conformiteitsaudit uitgevoerd.
- **Aanpak:** behoud de desktopidentiteit, maar geef kleine schermen een eigen bereikbare indeling: één app schermvullend of een gewone stapelbare inhoudsflow, passende navigatie en een altijd bereikbare sluit/terugknop. Herbegrens ook open vensters bij viewportwijzigingen.
- **Aanbevolen commando:** `impeccable adapt`.

### 2. [P1] Maximaliseren en resizen hebben geen toetsenbordalternatief

- **Locatie:** `src/components/workspace/Window.tsx:212`, `Window.tsx:254`.
- **Categorie:** toegankelijkheid.
- **Bewijs:** maximaliseren is uitsluitend verbonden aan `onDoubleClick` op een niet-focusbare titelbalk. De resizegrips zijn `aria-hidden` en hebben alleen pointerhandlers. De zichtbare/benoemde knoppen zijn minimaliseren en sluiten; een maximize/restore-knop ontbreekt ook in de accessibility tree.
- **Impact:** een toetsenbordgebruiker kan dezelfde vensterfuncties niet uitvoeren als een muisgebruiker. Dit wordt relevanter nu de video een groter oppervlak vraagt.
- **Standaard:** WCAG 2.1.1 (Keyboard), voor de pointer-exclusieve functionaliteit. Dit is geen claim dat alle overige toetsenbordbediening faalt.
- **Aanpak:** voeg een benoemde maximaliseer/herstelknop toe en bied een toegankelijke maat/positie-optie of toetsenbordbediening voor de overige vensterfuncties. Behoud Escape, minimaliseren en sluiten.
- **Aanbevolen commando:** `impeccable harden`.

### 3. [P1] “About me” gaat uitsluitend over de achtergrondkaart

- **Locatie:** `src/components/workspace/AboutContent.tsx:4`.
- **Categorie:** implementatie-integriteit / UX-inhoud.
- **Bewijs:** de complete inhoud beschrijft de Antwerpse wallpaper en OpenStreetMap-attributie; zie [about.jpg](about.jpg). Informatie over de persoon, opleiding of werkwijze ontbreekt in dit venster.
- **Impact:** een recruiter die About opent krijgt de beloofde achtergrond over de maker niet. De sterkere projectshowcase vult deze informatielacune niet op.
- **Standaard:** inhoudelijke mismatch tussen label en bestemming; geen zelfstandige WCAG-overtreding vastgesteld.
- **Aanpak:** schrijf een korte bio op basis van bevestigde feiten in de projectspecificatie. Zet kaartattributie onderaan als aparte credit. Voeg geen onbevestigde ervaring of claims toe.
- **Aanbevolen commando:** `impeccable clarify`.

### 4. [P2] In het startvenster staan projectuitleg en repository-CTA onder de vouw

- **Locatie:** `src/components/workspace/Window.tsx:206`, `Solace.tsx:15`, `SolaceMedia.tsx:48`.
- **Categorie:** responsive / hiërarchie.
- **Bewijs:** het bootvenster is maximaal 52% van de desktophoogte. Op de native desktopweergave vult de video het zichtbare inhoudsdeel, terwijl beschrijving en “Source on GitHub” pas na intern scrollen zichtbaar worden; zie [desktop.jpg](desktop.jpg). De inhoud is aanwezig en bereikbaar, dus geen blokkade.
- **Impact:** een bezoeker ziet meteen het bewijsstuk, maar moet zelf ontdekken dat er onder de video projectuitleg en een duidelijke vervolgstap staan.
- **Aanpak:** zet een compacte projectregel/CTA boven de media of geef het eerste venster meer hoogte op geschikte schermen. Behoud de zichtbaarheid van de kaart en identiteit; geen herontwerp nodig.
- **Aanbevolen commando:** `impeccable layout`.

### 5. [P2] De contrastgate controleert het oude palet, niet Workspace OS

- **Locatie:** `scripts/check-contrast.mjs:15`, `src/components/workspace/workspace.css:1`.
- **Categorie:** toegankelijkheid / verificatiedekking.
- **Bewijs:** `npm run verify` meldt zeven geslaagde paren voor het **YoRHa**-palet uit `src/app/globals.css`. De actieve `--wos-*`-tokens en tekst boven de transparante kaart/glasvlakken komen niet in de parenlijst voor. De broncode- en URL-detectoren geven geen bewijs dat deze oude gate de nieuwe UI afdekt.
- **Impact:** een groene contrastcheck kan ten onrechte als bevestiging van de nieuwe portfolio worden gelezen. Er is in deze run geen afzonderlijke concrete contrastovertreding vastgesteld.
- **Standaard:** verificatiegat voor WCAG 1.4.3 en relevante niet-tekstuele contrasten; geen bewezen overtreding uitsluitend op basis van deze ontbrekende test.
- **Aanpak:** controleer de actieve tekst/surface-paren en relevante samengestelde achtergronden; breid de gate uit naar Workspace OS. Houd de oorspronkelijke paren zolang het oude oppervlak nog bestaat.
- **Aanbevolen commando:** `impeccable harden`.

## Detectorresultaten en bewuste ontwerpkeuzes

| Scan | Resultaat |
| --- | --- |
| `detect --json src/components/workspace` | `[]`, exit 0 |
| `detect --json --viewport 1440x900 http://localhost:3000/preview` | 2 waarschuwingen, exit 2 |
| `detect --json --viewport 390x844 http://localhost:3000/preview` | dezelfde 2 waarschuwingen, exit 2 |

1. **`dark-glow`:** de amberkleurige gloed op `a.wos-btn.wos-btn-accent`. De projectspecificatie kiest bewust één amber CTA. Dit is geen functionele fout en geen reden om automatisch alle glows te verwijderen.
2. **`overused-font`:** Geist Mono op 57% van de tekst. Geist en mono-terminalregels zijn expliciet gekozen in de goedgekeurde richting. Geen lettertypewijziging aanbevolen op basis van deze waarschuwing.

Bronnen: [source-detector.json](source-detector.json), [desktop-detector.json](desktop-detector.json), [mobile-detector.json](mobile-detector.json). Een schone broncode-scan is geen complete toegankelijkheids- of responsive-test: het zichtbaar defecte mobiele contactvenster werd niet door deze stijlregels gemeld.

## Wat behouden moet blijven

- Naam, status en één herkenbaar project vormen op desktop een duidelijke eerste indruk. GitHub toont werkelijk werk en sluit de portfolio-repo uit in de aangeleverde activiteit.
- De Solace-showcase geeft concreet bewijs. De video is ongeveer 3,25 MB, `preload="none"`, zonder autoplay; oorspronkelijke demo en credits blijven bereikbaar. Afspelen en native controles zijn in de vorige opleveringscheck getest.
- Focusstijlen, benoemde vensterknoppen, statusmeldingen voor laden/kopiëren en Escape zijn aanwezig. De thumbnailstrip ondersteunt pijltjestoetsen.
- Verkeer en 3D zijn uitgesteld/conditioneel geladen; verkeer reageert op pauze en een verborgen tab. Voor reduced motion bestaan statische paden in MapLayer, Desktop en Printer.
- De kaart en printer zijn lokale assets; er zijn geen zware nieuwe video- of 3D-downloads nodig om de naam en gewone inhoud te tonen. Geen gemeten framerateprobleem vastgesteld.

## Verificatie en grenzen

- Geïnstalleerde skill: Impeccable 4.8.0, `.agents/skills/impeccable`, aangetroffen in de lokale plugincheckout. Context éénmaal geladen met `--target src/components/workspace/Workspace.tsx`. Ontbrekende PRODUCT.md/DESIGN.md blokkeren een audit van het bestaande ontwerp niet; er is niets geïnitialiseerd of vervangen.
- Browser: native Brave via CUA, aparte audittab. Desktop visueel bekeken, mobiele **390 × 844** en tablet **768 × 1024** via DevTools responsive viewport ingesteld. De screenshots zijn uitsluitend naar de webpageviewport uitgesneden; browserchrome staat niet in de opgeslagen beelden. De URL-detector gebruikte daarnaast exact 1440 × 900 en 390 × 844.
- Dit zijn geëmuleerde formaten. Geen fysieke telefoon, geen volledige touch-drag/cancel-test, geen VoiceOver/NVDA-doorloop en geen complete 200%-zoomtest. Pointer-events/touch-action/cancelhandlers zijn wel in de code bekeken. De mobiele Contact-blokkade is zichtbaar gereproduceerd; de toetsenbordbeperking is in code en beschikbare controls vastgesteld.
- Geen browser-overlay geïnjecteerd: CUA bood hier native UI-bediening, geen DOM-mutatietool. De URL-detector renderde zelfstandig; dit leverde JSON, geen zichtbare overlay op de gebruikerstab.
- `tsc --noEmit`: PASS. ESLint voor `src/components/workspace`: PASS. `npm run verify`: PASS (7 oude contrastparen en 18 AI-guardgevallen; zie het contrast-coveragepunt). `git diff --check`: PASS. Logs staan naast dit rapport.
- Er stond een hydration-waarschuwing in de ontwikkelconsole, met een diff op de font-className van `<html>`. [browser-console.log](browser-console.log) bewaart het bewijs. Oorzaak en impact zijn niet vastgesteld; de controle gebruikte hetzelfde browserprofiel en sloot extensie-invloed niet uit. Daarom niet als bewezen applicatiefout meegeteld. Hercontroleer in een schoon profiel/productiebuild.
- Geen nieuwe productiebuild, Lighthouse-run, bundlebenchmark of productie-Web Vitals gemeten. De performance-score is gebaseerd op implementatie en assets, niet op verzonnen timings.
- De audittab is gesloten en device-emulatie beëindigd. De bestaande ontwikkelserver is behouden; geen extra auditserver gestart. Alleen documentatie/bewijs toegevoegd, geen UI-code of detector-ignore gewijzigd.
- Publicatiecontext: dit onderzoek betreft **`/preview`**. Het preview-layout heeft bewust `noindex`; de publieke homepage/metadata moeten apart bij de publicatiestap worden omgezet. Dat is een bestaande fasering, geen onverwachte regressie van de video.

## Volgorde voor herstel

1. **P0 — `impeccable adapt`:** bereikbare mobiele apps en navigatie, controle op 390 en 768 px.
2. **P1 — `impeccable harden`:** toetsenbordalternatief voor vensterfuncties.
3. **P1 — `impeccable clarify`:** About laten vertellen over Jesus, met kaartcredits apart.
4. **P2 — `impeccable layout` / `impeccable harden`:** zichtbare project-CTA en actuele contrastdekking.
5. **`impeccable polish`:** laatste afwerkingsronde, daarna opnieuw `impeccable audit`.

Deze stappen kunnen afzonderlijk of samen worden uitgevoerd, in de gewenste volgorde. De audit zelf heeft geen van deze wijzigingen alvast toegepast.
