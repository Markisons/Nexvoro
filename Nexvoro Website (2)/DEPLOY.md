# Nexvoro — Izvietošanas ceļvedis

Šis projekts ir statiska mājas lapa (HTML/CSS/JS) tumšā zilā stilā ar purpura akcentiem. Tā ir pārbūvēta pēc jaunā dizaina parauga: reklāmas, mājas lapas, SEO, analītikas panelis un īsi ikmēneša ziņojumi.

## 1. Failu saraksts

| Fails | Mērķis |
|------|--------|
| `index.html` | Galvenā lapa: hero, analītika, pakalpojumi, process, ziņojumi, FAQ, CTA |
| `contact.html` | Bezmaksas audita forma (atver e-pasta programmu ar sagatavotu ziņu) |
| `dashboard.html` | Klienta paneļa priekšskatījums, demo autentifikācija un lietotnes demo |
| `cookies.html`, `privacy.html`, `terms.html` | Juridiskās lapas |
| `404.html` | Pielāgota "lapa nav atrasta" lapa |
| `styles.css` | Tumšais dizains, visu lapu stili, adaptīvs izkārtojums |
| `script.js` | Valodas (EN/LV/RU), mobilā izvēlne, cookie izvēle, formu loģika |
| `i18n.js` | Tulkojumi trim valodām un valodu saraksts |
| `charts.js` | SVG diagrammas (homeTrend, enquiries, spend, spark*) |
| `favicon.svg` / `logo.png` / `og-image.jpg` | Ikona, logo, sociālais attēls |
| `robots.txt`, `sitemap.xml`, `llms.txt` | SEO un mašīnlasāms kopsavilkums |
| `server.js` / `start-server.bat` | Lokāls priekšskatījums |

## 2. Lokāls priekšskatījums

Divreiz noklikšķini uz `start-server.bat` (vai izpildi `node server.js`), tad atver:

```
http://localhost:8123/
```

Pārbaudi arī pārējās lapas: `/contact.html`, `/dashboard.html`, `/cookies.html`, `/privacy.html`, `/terms.html`. Nezināms ceļš parāda `404.html`.

## 3. Valodas

Valodu slēdzis atrodas galvenes labajā pusē. Atbalstītas valodas: **en**, **lv**, **ru**. Izvēle tiek saglabāta `localStorage` taustiņā `nexvoro-lang`; to var arī ielikt URL kā `?lang=lv`.

Jaunu tulkojumu pievienošana:
1. `i18n.js` pievieno atslēgu visos trīs blokos (`en`, `lv`, `ru`).
2. HTML elementos lieto `data-i18n="atslēga"` (tikai uz teksta lapām), `data-i18n-attr="atslēga|content"` metadatiem vai `data-i18n-ph="atslēga"` vietturiem.

## 4. Pirms publicēšanas

Failos izmantots domēns `https://nexvoro.com`. Nomaini to uz savu domēnu šeit:

1. `index.html` — `canonical`, `og:` un `twitter:` saites.
2. `sitemap.xml` — visi `<loc>` un `hreflang`.
3. `robots.txt` — `Sitemap:` rinda.
4. `llms.txt` un `404.html` — klikšķināmie URL.
5. E-pasta adrese `nexvoro@gmail.com` visās lapās un `script.js`.

Padoms: meklē pēc `nexvoro.com` un `nexvoro@gmail.com`, lai neko nepalaistu garām.

## 5. Publicēšana

- **Vercel / Netlify:** ievieto visu mapes saturu repozitorijā vai velc mapi uz Netlify. Statiskie faili tiek atpazīti automātiski.
- **GitHub Pages:** ieslēdz Pages no `main` saknes.
- **cPanel / shared hosting:** augšupielādē saturu `public_html/`. `404.html` parasti tiek izmantots automātiski.

Pēc publicēšanas pārbaudi `robots.txt`, `sitemap.xml`, valodu slēdzi un diagrammas (tām jāzīmējas pēc ielādes).

## 6. Piezīmes

- Nav React/Vite — tikai HTML, CSS un JS.
- `charts.js` renderē diagrammas no `data-chart` atribūta; visi skaitļi ir piemēra dati.
- Tēma ir fiksēti tumša (`data-theme="dark"`); gaismas tēma šajā versijā nav paredzēta.
