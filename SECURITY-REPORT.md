# Securityrapport – pentest 19-12-2026 03:38 (Europe/Brussels)
**Type run:** volledig (nachtelijke run)
**Repository:** `yannickgijbelsdev/YNNCK_Release` (publiek) – gescand op commit `84014e0a28b6a450093c0311854987af7b4c8858`
**Branch met fixes:** `security/pentest-2026-12-19-0338`

**Bijgewerkt:** 22-12-2026 03:38 (volledige run) – `main` ongewijzigd sinds de vorige run (commit `84014e0a28b6a450093c0311854987af7b4c8858`). Opnieuw gescand met gitleaks (werkboom en volledige git-historie), semgrep (lokale regelset), pip-audit (de frontend heeft geen lockfile in de repo en de frontend-code is ongewijzigd, dus geen nieuwe npm-audit). Geen nieuwe geheimen en geen nieuwe codeproblemen. Eén nieuw dependency-advies (#9, Info, geen actie nodig). Geen nieuwe code-fixes.

**Bijgewerkt:** 23-12-2026 03:38 (volledige run) – `main` ongewijzigd sinds de vorige run (commit `84014e0`). Opnieuw gescand met gitleaks (0 treffers) en pip-audit (zelfde 55 adviezen). Nieuw: bevinding 10 (Info, build-tooling). Geen nieuwe code-fixes. De samenvattingstabel hieronder telt de bevindingen van vóór deze update.

**Bijgewerkt:** 24-12-2026 03:38 (volledige run) – `main` ongewijzigd sinds de vorige run (commit `84014e0`). Opnieuw gescand met gitleaks (werkboom en volledige historie, geen nieuwe geheimen), pip-audit (zelfde adviezen als vorige run) en een audit van de frontend via een tijdelijke lockfile. Nieuw: bevinding 11 (Laag, axios), opgelost in deze branch. De samenvattingstabel hieronder telt de bevindingen van vóór deze update.

**Bijgewerkt:** 27-12-2026 18:38 (incrementele run) – nieuwe commit op `main`: `0d1e71ad2a1aad5e2f7d62783157594e65688a0a` ("Redesign ynnck.dev and make the projects load without host settings"). `main` is in deze branch gemerged (zonder conflicten; alle eerdere fixes blijven staan). De nieuwe commit is nagekeken: geen nieuwe geheimen (gitleaks op de nieuwe commit en de hele werkboom: 0 treffers), artikel-HTML gaat nog altijd door DOMPurify, alle nieuwe links komen uit vaste data in `frontend/src/data/site.js`, de nieuwe fontpakketten (`@fontsource-variable/anybody`, `@fontsource-variable/onest`) hebben geen adviezen, en de nieuwe standaardwaarden in `backend/server.py` (regel 38–41) zijn publieke URL's, geen geheimen. Nieuw: bevinding 12 (Laag, build-tooling), opgelost in deze branch. De samenvattingstabel telt nu alle bevindingen tot en met deze run.

**Bijgewerkt:** 29-12-2026 03:38 (volledige run) – `main` (nu commit `d50b9fb`) is in deze branch gemerged (gewone merge; `frontend/package.json` automatisch samengevoegd). Nieuw op `main`: één commit van 28-12-2026 (zakelijker ontwerp voor ynnck.dev: nieuwe lettertypes `@fontsource-variable/red-hat-*`, CV-tijdlijn, aangepaste home- en projectpagina). Nagekeken: alle nieuwe links en teksten komen uit vaste data in `data/site.js`; de bestaande `dangerouslySetInnerHTML` in `Project.jsx` gaat nog altijd door DOMPurify; geen nieuwe netwerkverzoeken of invoer. Opnieuw gescand met gitleaks (werkboom en volledige historie van alle branches: geen nieuwe geheimen, alleen de bekende treffers) en pip-audit (geen nieuwe adviezen ten opzichte van de vorige run). Nieuw: **bevinding 13 (Info, aanbeveling)**. `yarn install` en `yarn build` na de merge: OK (Compiled successfully). De samenvattingstabel hieronder telt de bevindingen van vóór deze update.

**Bijgewerkt:** 30-12-2026 03:38 (volledige run) – `main` ongewijzigd sinds de vorige run (commit `d50b9fb`), en geen nieuwe commits op welke branch ook. Gitleaks is daarom niet opnieuw gedraaid: de volledige historie is in de vorige run gescand en sindsdien niet veranderd. Opnieuw gescand met pip-audit (zelfde 55 adviezen als de vorige run) en de frontend-audit: `npm audit` op een tijdelijk gegenereerde lockfile (de repo heeft er geen) toont vijf nieuwe adviezen van vandaag voor `html-minifier-terser` 6.1.0. Nieuw: **bevinding 14 (Info, aanbeveling)**. Geen nieuwe code-fixes, dus geen nieuwe build nodig. De samenvattingstabel hieronder telt de bevindingen van vóór deze update.

**Bijgewerkt:** 31-12-2026 03:38 (volledige run) – `main` ongewijzigd sinds de vorige run (commit `d50b9fb`), en geen nieuwe commits op welke branch ook. Gitleaks is daarom niet opnieuw gedraaid: de volledige historie is eerder gescand en sindsdien niet veranderd. Semgrep kon zijn regelset niet downloaden (netwerk afgeschermd); de code is sinds de vorige review niet gewijzigd. pip-audit: zelfde 55 adviezen als de vorige run. De frontend-audit (`npm audit` op een tijdelijk gegenereerde lockfile, de repo heeft er geen) toont drie extra adviezen voor `html-minifier-terser` 6.1.0 die in de vorige run nog niet vermeld waren. Nieuw: **bevinding 15 (Info, aanbeveling)**. De nieuwe `ws`-adviezen van 30 en 31-12-2026 raken deze repo niet: zonder lockfile haalt een verse install `ws` 7.5.16 en 8.23.4 binnen, waarin ze opgelost zijn. Geen nieuwe code-fixes, dus geen nieuwe build nodig. De samenvattingstabel hieronder telt de bevindingen van vóór deze update.

## Samenvatting
| Ernst | Aantal | Opgelost in deze branch |
|---|---|---|
| Kritiek | 0 | 0 |
| Hoog | 0 | 0 |
| Middel | 1 | 1 |
| Laag | 6 | 4 |
| Info | 5 | 1 |

Geen gelekte secrets gevonden: gitleaks (volledige historie) leverde niets op, en een eigen zoektocht naar wachtwoorden, MongoDB-URL's met inloggegevens, JWT-secrets, standaard admin-accounts, private keys en ooit gecommitte `.env`-bestanden leverde ook niets op. De backend heeft geen login, geen admin-endpoints, geen database en geen uploads; het is een kleine proxy voor Clara-artikels, afbeeldingen en de sitemap.

## Bevindingen

### 1. [Middel] Afbeeldingsproxy `/api/img` kon eindeloos varianten van dezelfde afbeelding laten downloaden, herschalen en opslaan – OPGELOST
- **Bestand:** `backend/server.py` regel 134–158 (`valid_src`, `image`), ook `warm_images` regel 184
- **Wat is het risico?** De proxy controleerde alleen of `src` begint met het toegelaten objectstorage-voorvoegsel. Alles wat erachter kwam werd aanvaard: een querystring (`?x=1`, `?x=2`, …), een `#fragment`, `./`-segmenten, dubbele slashes of percent-encoding. Elke variant is voor de server een nieuwe afbeelding: hij downloadt het bestand opnieuw, herschaalt het naar vier breedtes (LANCZOS + WebP-encodering, zwaar voor de CPU) en schrijft vier nieuwe bestanden in `/tmp/ynnck-img`. Er is geen limiet op het aantal gelijktijdige taken en geen maximumgrootte voor de cache. Zonder login kan iemand zo de CPU van de server bezet houden en de schijf laten vollopen.
- **Hoe zou een aanvaller dit gebruiken (concept):** een script vraagt duizenden keren `/api/img?src=<bestaande afbeelding>?v=<teller>&w=480` op. Objectstorage negeert de onbekende parameter en geeft telkens de echte afbeelding terug, die de server telkens opnieuw verwerkt en opslaat.
- **Fix:** nieuwe functie `valid_src()`: na het voorvoegsel zijn alleen nog `A-Z a-z 0-9 . _ ~ -` en enkele `/` toegelaten, geen segment mag met een punt beginnen en `..` blijft verboden. Zo heeft elke afbeelding nog maar één geldige schrijfwijze. Alle echte Clara-sleutels (`content/<uuid>/<uuid>_<hash>.jpeg`, `editor/<uuid>.mp4`) blijven werken (gecontroleerd tegen alle URL's in de repo). `warm_images` gebruikt dezelfde controle.
- **Aanbeveling bovenop de fix:** begrens het aantal gelijktijdige `build_images`-taken (bv. een `asyncio.Semaphore(4)`), ruim `/tmp/ynnck-img` periodiek op (bv. een systemd-tmpfiles-regel) en stel een rate limit in op `/api/` in nginx (`limit_req`).

### 2. [Laag] CORS stond credentials toe met standaard origin `*` – OPGELOST
- **Bestand:** `backend/server.py` regel 212–218
- **Wat is het risico?** Als `CORS_ORIGINS` ontbreekt, valt de backend terug op `*` met `allow_credentials=True`. Starlette weerkaatst dan de origin van elke website. De API gebruikt geen cookies of login, dus de impact is klein, maar het is een gevaarlijke standaard voor later. In productie zet `DEPLOY.md` `CORS_ORIGINS="https://ynnck.dev"`, wat goed is.
- **Hoe zou een aanvaller dit gebruiken (concept):** als er later een ingelogd endpoint bijkomt, kan een kwaadaardige site met de cookies van een bezoeker antwoorden van de API uitlezen.
- **Fix:** `allow_credentials=False` (de frontend stuurt geen credentials, dus er verandert niets voor bezoekers).

### 3. [Laag] Kwetsbare frontend-bibliotheken (react-router, follow-redirects) – OPGELOST
- **Bestand:** `frontend/package.json` regel 54 (`react-router-dom`), 98 (`resolutions.react-router`), 104 (`resolutions.follow-redirects`)
- **Wat is het risico?** react-router 7.18.4 heeft adviezen voor een denial of service via route-matching en prototype pollution (opgelost in 7.18.5). follow-redirects 1.16.0 kan in sommige gevallen headers met inloggegevens doorsturen bij een redirect naar een ander domein (opgelost in 1.16.2).
- **Hoe zou een aanvaller dit gebruiken (concept):** een gemanipuleerde URL laat de router in de browser van de bezoeker veel rekenwerk doen (enkel lokale hinder).
- **Fix:** patch-updates naar `react-router-dom`/`react-router` 7.18.7 en `follow-redirects` 1.16.3 (versies van meer dan twee weken oud). De build slaagt.

### 4. [Laag] Geen security-headers in de nginx-configuratie uit `DEPLOY.md` – AANBEVELING
- **Bestand:** `DEPLOY.md` regel 73–95
- **Wat is het risico?** Het nginx-voorbeeld zet geen `Strict-Transport-Security`, `X-Content-Type-Options`, `X-Frame-Options`/`frame-ancestors`, `Referrer-Policy` of `Content-Security-Policy`. Zonder die headers kan de site in een iframe geladen worden (clickjacking) en is er geen extra verdediging als er ooit HTML uit het CMS ontsnapt.
- **Hoe zou een aanvaller dit gebruiken (concept):** de site onzichtbaar in een iframe op een andere pagina laden en bezoekers laten klikken.
- **Fix (aanbevolen, niet toegepast omdat de live nginx-config niet in de repo zit):** in het `server`-blok toevoegen:
  `add_header X-Content-Type-Options nosniff always; add_header X-Frame-Options DENY always; add_header Referrer-Policy strict-origin-when-cross-origin always; add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;` en daarna een CSP testen (afbeeldingen van `nbg1.your-objectstorage.com`, `connect-src` naar `clr.koodh.com` voor de fallback). Overweeg ook `limit_req` op `/api/`.

### 5. [Laag] Verouderde Python-pakketten in `backend/requirements.txt` – AANBEVELING
- **Bestand:** `backend/requirements.txt` (o.a. `fastapi==0.110.1` → `starlette==0.37.2`, `pymongo==4.18.2`, `pyasn1==0.6.4`, `dnspython==2.9.0`, `filelock==4.2.4`, `oauthlib==4.0.0`, `python-jose==3.5.0`, `ecdsa==0.19.2`)
- **Wat is het risico?** pip-audit vindt 54 adviezen in 8 pakketten. Het belangrijkste is starlette 0.37.2 (14 adviezen, o.a. een DoS via de `Range`-header bij `FileResponse`, wat `/api/img` gebruikt, en het niet valideren van de `Host`-header). De andere pakketten worden door `server.py` niet gebruikt. Volgens `DEPLOY.md` installeert productie alleen `fastapi uvicorn httpx pillow python-dotenv` zonder vaste versies, en krijgt dus een recente starlette. Wie de backend met `requirements.txt` installeert, krijgt wel de kwetsbare versies.
- **Fix (aanbevolen):** `requirements.txt` beperken tot wat de backend echt gebruikt (fastapi, uvicorn, httpx, pillow, python-dotenv) met recente vaste versies. De upgrade van fastapi naar een versie met starlette ≥ 1.0.1 is een grote sprong en is daarom niet automatisch gedaan.

### 6. [Info] Overige npm-audit-meldingen zitten in build-tooling – AANBEVELING
- **Bestand:** `frontend/package.json` (`react-scripts` 5.0.1, `zod` 3.24.4)
- **Wat is het risico?** Na de fix blijven er 56 meldingen over (1 kritiek, 9 hoog). Ze zitten bijna allemaal in `react-scripts` en de webpack-devserver (ws, sockjs, websocket-driver, http-proxy-middleware, svgo). Die draaien alleen tijdens `yarn start`/`yarn build`, niet bij bezoekers. `zod` wordt in de broncode niet gebruikt.
- **Fix (aanbevolen):** op termijn overstappen van Create React App naar Vite (CRA wordt niet meer onderhouden). `zod` 4 is een major-update; verwijderen kan ook, want het wordt niet gebruikt.

### 7. [Info] Sessie-opname van de Emergent-overlay stond in de repo – OPGELOST
- **Bestand:** `.emergent/recordings/crash-1793059882198.json` en `.md`
- **Wat is het risico?** Een crash-opname (DOM-snapshot van de preview) was gecommit. Er zitten geen inloggegevens in; wel een Cloudflare Web Analytics-beacon-token (`7f7b…514a`), maar dat is publiek per ontwerp en geen geheim.
- **Fix:** bestanden uit de index gehaald en `**/.emergent/recordings/` toegevoegd aan `.gitignore`. In de historie blijven ze staan; dat is hier geen probleem.

### 8. [Info] Gecontroleerd zonder problemen
- Artikel-HTML uit Clara gaat door `DOMPurify.sanitize` voor `dangerouslySetInnerHTML` (`frontend/src/pages/Project.jsx` regel 25 en 92).
- `/api/experiences/{id}` encodeert het id (`quote(..., safe='')`); de nieuwscache wordt alleen gevuld bij een geldig antwoord.
- De sitemap escapet het artikel-id; `innerHTML` in `ynnckLogo.js` is een vaste SVG.
- Geen `eval`, `subprocess`, `pickle`, `yaml.load`, geen debugmodus; uvicorn luistert volgens `DEPLOY.md` alleen op 127.0.0.1.
- semgrep (lokale regels): 5 meldingen, allemaal vals alarm (zie hierboven).

### 9. [Info] Nieuw Pillow-advies zonder fix (CVE-2026-137940 / GHSA-rr9w-vmjp-9cg9) – GEEN ACTIE NU (run 22-12-2026)
- **Bestand:** `backend/requirements.txt` regel 72 (`pillow==13.0.0`).
- **Wat is het risico?** Sinds de vorige run meldt pip-audit een nieuw advies voor Pillow 13.0.0. In `ImageMath` kan een deling of modulo van de kleinste 32-bit-waarde door -1 het proces laten crashen. Een aanvaller zou een speciaal gemaakte TIFF moeten aanleveren aan code die `ImageMath` met zo'n deling uitvoert. Deze backend gebruikt `ImageMath` nergens (gecontroleerd met grep in de hele repo), dus de kwetsbare code wordt niet bereikt.
- **Fix:** er is nog geen Pillow-versie met een fix. Bij de eerstvolgende Pillow-release (13.0.1 of later) de pin ophogen. Tot dan niets te doen.

### 10. [Info] Nieuwe domutils-adviezen in de build-tooling (react-scripts) – AANBEVELING (run 23-12-2026)
- **Bestand:** `frontend/package.json` (`react-scripts 5.0.1`); er staat geen lockfile in de repo, dus afgeleid uit de afhankelijkheden van `react-scripts 5.0.1`. Dat is dezelfde keten als in GRK, Noxdock en KDH_Clara_NEW, waar `yarn audit` het bevestigt. De bestaande `resolutions` (o.a. `**/postcss-svgo/svgo: 2.8.4`) brengen `domutils` niet boven 2.x.
- **Wat is het risico?** Op 22-12-2026, na de vorige run, verschenen vijf nieuwe adviezen voor `domutils` tot en met 4.0.2: GHSA-42h4-gpjh-8xhf en GHSA-67qx-9g9r-35qr (hoog) en GHSA-pvqx-4ghw-x6gp, GHSA-5pwf-qwq7-cwxj en GHSA-f3vc-4w2g-4762 (middel). Het gaat telkens om veel CPU-gebruik of een stack overflow bij het verwerken van extreem diep geneste of brede HTML/XML. `domutils` komt hier alleen binnen via de build-keten van `react-scripts` (`svgo` → `css-select` en `html-webpack-plugin` → `pretty-error` → `renderkid` → `css-select`). Die code draait alleen tijdens `yarn build`/`yarn start` op de eigen SVG-, CSS- en HTML-bestanden van het project en zit niet in de bundle die bezoekers krijgen.
- **Hoe zou een aanvaller dit gebruiken (concept):** alleen door een kwaadaardig, extreem genest SVG- of HTML-bestand in het project of in een dependency te krijgen, zodat de build vastloopt of crasht. Geen risico voor bezoekers of voor de draaiende app.
- **Fix (aanbeveling):** de fix zit pas in `domutils` 4.1.0, een major-sprong ten opzichte van de 1.x/2.x die `css-select` hier verwacht. Een geforceerde `resolutions`-regel kan de build breken, dus niet toegepast. Neem dit mee in de geplande overstap van CRA/`react-scripts` naar Vite (zie bevinding 6).

### 11. [Laag] Nieuw axios-advies GHSA-6746-99mh-37fc (axios 1.20.0) – OPGELOST (run 24-12-2026)
- **Bestand:** `frontend/package.json` (`"axios": "1.20.0"`).
- **Wat is het risico?** Op 22-12-2026 verscheen een nieuw advies (ernst hoog volgens GitHub) voor axios 1.7.6 tot en met 1.20.0. Bij het opruimen van een `AbortSignal` in de fetch-adapter zoekt axios een methode `unsubscribe` op die via de prototype-keten van `Object` kan komen. Als een andere kwetsbaarheid `Object.prototype.unsubscribe` al vervuild heeft, kan dat een onopgevangen fout geven (in Node.js een crash van het proces). In deze frontend is de concrete blootstelling klein: axios draait in de browser (standaard via XHR, niet via fetch) en de code geeft nergens een `signal` of `adapter` mee (gecontroleerd met grep in `frontend/src`).
- **Hoe zou een aanvaller dit gebruiken (concept):** alleen in combinatie met een apart prototype-pollution-lek in de pagina, en dan nog enkel om een scriptfout te veroorzaken. Geen toegang tot gegevens.
- **Fix:** `axios` vastgezet op `1.22.0` (dezelfde versie die al in andere Koodh-repos draait; patch/minor-update, geen gedragswijziging). Na de fix meldt de audit geen axios-adviezen meer.

### 12. [Laag] `resolutions` pinden kwetsbare versies van `fast-uri` en `qs` vast – OPGELOST (run 27-12-2026)
- **Bestand:** `frontend/package.json` regel 102 (`"fast-uri": "3.1.8"`) en regel 104 (`"qs": "6.16.0"`) in het `resolutions`-blok.
- **Wat is het risico?** Het `resolutions`-blok dwingt voor de hele dependency-boom precies deze versies af, ook als een subpakket een veiligere versie zou toelaten. Voor `fast-uri` 3.1.8 bestaan vier adviezen (GHSA-w74x-v6f9-j3xg en GHSA-wjr9-j795-jxcr middel, GHSA-xhq7-xmqj-769h en GHSA-333x-w4r6-6crp laag: URI-schema- en host-verwarring bij het parsen), opgelost in 3.1.9. Voor `qs` 6.16.0 is er GHSA-6pq8-jhm2-2vcw (middel: een onopgevangen fout in `qs.stringify` met `arrayFormat: 'comma'`), opgelost in 6.16.1. Beide pakketten komen hier alleen binnen via de build-tooling van `react-scripts` (`webpack` → `schema-utils` → `ajv` → `fast-uri`, en `webpack-dev-server` → `express` → `qs`) en zitten niet in de bundle die bezoekers krijgen.
- **Hoe zou een aanvaller dit gebruiken (concept):** alleen tijdens het bouwen of in de lokale devserver, bv. via een gemanipuleerde URL in een schema of een verzoek aan de devserver. Geen risico voor bezoekers van ynnck.dev.
- **Fix:** de pins opgehoogd naar `fast-uri` 3.1.9 en `qs` 6.16.1 (patch-updates, al meer dan twee maanden beschikbaar). Build slaagt; de audit van de productie-dependencies daalt van 54 naar 40 meldingen.

### 13. [Info] Nieuw advies voor webpack-dev-middleware in de dev-server (react-scripts) – AANBEVELING (run 29-12-2026)
- **Bestand:** `frontend/package.json` (`react-scripts 5.0.1` → `webpack-dev-server 4` → `webpack-dev-middleware 5.3.4`); vastgesteld met `npm audit` op een tijdelijk gegenereerde lockfile (de repo heeft er geen).
- **Wat is het risico?** GHSA-g84c-rxfj-3j2c (hoog volgens de advisory): path traversal in webpack-dev-middleware vóór 7.4.6 als `publicPath` niet op een `/` eindigt. Dit pakket draait alleen tijdens `yarn start` (de lokale dev-server) en zit niet in de productiebuild die bezoekers krijgen. CRA zet `publicPath` standaard op `/`, dus de kwetsbare situatie doet zich hier normaal niet voor.
- **Hoe zou een aanvaller dit gebruiken (concept):** iemand die de dev-server van een ontwikkelaar kan bereiken (bv. op hetzelfde netwerk) vraagt met een gemanipuleerd pad bestanden buiten de buildmap op. Niet van toepassing op productie.
- **Fix (aanbeveling):** de fix zit pas in de 7.x-reeks, die niet samengaat met `webpack-dev-server 4` uit `react-scripts`. Een geforceerde `resolutions`-regel breekt de dev-server, dus niet toegepast. Meenemen in de overstap van CRA naar Vite; tot dan de dev-server niet op een publiek of gedeeld netwerk draaien.

### 14. [Info] Vijf nieuwe adviezen voor html-minifier-terser in de build-keten (react-scripts), nog zonder fix – AANBEVELING (run 30-12-2026)
- **Bestand:** `frontend/package.json` (`react-scripts 5.0.1` → `html-webpack-plugin 5` → `html-minifier-terser 6.1.0`); vastgesteld met `npm audit` op een tijdelijk gegenereerde lockfile (de repo heeft er geen). Wordt alleen tijdens `yarn build` toegepast op `frontend/public/index.html`.
- **Wat is het risico?** Op 30-12-2026 gepubliceerd voor alle versies t/m 8.0.0, nog zonder gepatchte versie: GHSA-8hjf-fpv2-qp3w / CVE-2026-162110 (hoog volgens de advisory: trage reguliere expressies, een klein gemaakt HTML-document blokkeert de minifier seconden tot minuten) en vier adviezen (middel) waarbij onschuldig ogende invoer na het minifyen HTML wordt die scripts uitvoert: GHSA-rhj3-8v7v-9x9v (`noscript`/`noframes`/`noembed`), GHSA-8qm5-hj8f-2jcg (misvormde markup), GHSA-64vc-xmc6-68xc (`minifyURLs` maakt van een same-origin-URL een `javascript:`-link) en GHSA-w94h-pxwq-2r67 (`processScripts`). CRA minifiet enkel het eigen `public/index.html` (met o.a. `minifyCSS`, `minifyJS` en `minifyURLs` aan). Dat is vaste, zelfgeschreven HTML uit de repo, zonder invoer van bezoekers of derden. De minifier draait niet in productie en zit niet in de bundel.
- **Hoe zou een aanvaller dit gebruiken (concept):** alleen wie `public/index.html` zelf kan aanpassen (en dus al schrijfrechten op de repo heeft) kan HTML aanleveren die na het minifyen anders uitvalt dan bedoeld, of de build laten vastlopen. Voor bezoekers van de site is er vandaag geen aanvalspad.
- **Fix (aanbeveling):** er bestaat nog geen versie met een fix, dus een `resolutions`-regel helpt niet; niets aangepast. Meenemen in de overstap van CRA naar Vite (Vite gebruikt html-minifier-terser standaard niet), of zodra er een gepatchte release is die versie via `resolutions` vastzetten. Tot dan in `public/index.html` geen ge-escapete `</script>`- of `</noscript>`-varianten en geen `javascript:`-achtige URL's toevoegen.

### 15. [Info] Drie extra adviezen voor html-minifier-terser, aanvulling op bevinding 14 – AANBEVELING (run 31-12-2026)
- **Bestand:** `frontend/package.json` (`react-scripts 5.0.1` → `html-webpack-plugin 5` → `html-minifier-terser 6.1.0`)
- **Wat is het risico?** Naast de vijf adviezen uit bevinding 14 staan er nu nog drie open voor alle versies t/m 8.0.0, alle drie zonder gepatchte versie: GHSA-fqqw-8w82-9whr (hoog volgens de advisory: template-injectie via ge-escapete template-delimiters), GHSA-xj2w-hgmw-33h3 (middel: XSS via CSS- en JavaScript-escapes in attributen) en GHSA-xwg2-h89f-j6f4 (middel: de standaard `ignoreCustomFragments` kunnen tekst binnen scripts verkeerd behandelen). Ze zijn kort na de vijf eerste gepubliceerd en stonden nog niet in het rapport van de vorige run. Net als bij bevinding 14 minifiet de build alleen het eigen `public/index.html`, zonder invoer van bezoekers of derden. De minifier draait niet in productie.
- **Hoe zou een aanvaller dit gebruiken (concept):** alleen wie `public/index.html` zelf kan aanpassen (en dus al schrijfrechten op de repo heeft). Voor bezoekers is er geen aanvalspad.
- **Fix (aanbeveling):** zelfde als bevinding 14: niets aan te passen zolang er geen gepatchte release is; meenemen in de overstap van CRA naar Vite.

## Build- en testresultaten (na de fix)
- **Run 27-12-2026 (na merge van `main` + fix 12):** frontend geïnstalleerd in een kopie (zonder de `@emergentbase`-devpakketten), `CI=true craco build`: **Compiled successfully**. Geïnstalleerde versies: fast-uri 3.1.9, qs 6.16.1. `yarn audit` (dependencies): 54 → 40 meldingen (2 laag, 20 middel, 17 hoog, 1 kritiek), allemaal in de build-tooling van `react-scripts` (zie bevinding 6 en 10). `python -m py_compile backend/server.py`: OK.
- **Run 24-12-2026 (axios-fix):** frontend geïnstalleerd in een kopie (zonder de `@emergentbase`-devpakketten, die van een niet-bereikbaar domein komen), `CI=true craco build`: **Compiled successfully**. Geïnstalleerde axios-versie: 1.22.0. `yarn audit`: geen axios-meldingen meer.
- `python -m py_compile backend/server.py`: OK.
- Unit-test `backend/tests/test_iter5_timeout_unit.py` (zonder netwerk): 1 geslaagd. De andere tests in `backend/tests/` roepen een draaiende server/live URL aan en zijn bewust niet uitgevoerd.
- Extra controle van `valid_src`: echte Clara-URL's worden aanvaard; `?`, `#`, `./`, `//`, `%2e%2e`, `../` en andere domeinen worden geweigerd.
- Frontend: geïnstalleerd in een kopie (zonder de twee `@emergentbase`-devpakketten, die van een niet-bereikbaar domein komen; ze worden alleen in de devserver gebruikt), `CI=true craco build`: **Compiled successfully**. Geïnstalleerde versies gecontroleerd: react-router 7.18.7, follow-redirects 1.16.3.
- npm audit (productie-dependencies, tijdelijk lockbestand): 62 → 56 meldingen.

## Wat nog bij jou ligt
- Geen secrets om te roteren.
- Aanbevelingen: concurrency-limiet en cache-opruiming voor `/api/img`, security-headers en `limit_req` in nginx (bevinding 4), `requirements.txt` opschonen en fastapi/starlette updaten (bevinding 5), CRA vervangen door Vite (bevinding 6).
- Er staat geen lockbestand (`yarn.lock`) in de repo, dus elke build kan andere sub-versies ophalen. Overweeg `yarn.lock` te committen.
- Aanbeveling: nieuwe `domutils`-adviezen (bevinding 10) meenemen in een overstap naar Vite.
- Aanbeveling (run 29-12-2026): het nieuwe webpack-dev-middleware-advies (GHSA-g84c-rxfj-3j2c) meenemen in de overstap van CRA/`react-scripts` naar Vite.
- Aanbeveling (run 30-12-2026): de nieuwe html-minifier-terser-adviezen (bevinding 14, nog zonder fix) meenemen in de overstap van CRA/`react-scripts` naar Vite.
- Aanbeveling (run 31-12-2026): de drie extra html-minifier-terser-adviezen (bevinding 15, nog zonder fix) meenemen in de overstap van CRA/`react-scripts` naar Vite.

---
⚠️ Niet mergen of deployen zonder akkoord van Yannick.
