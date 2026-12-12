# Reflexe bloku – PWA pro Android

Progressive Web App pro reflexi každého 2hodinového pracovního bloku a pro večerní reflexi dne. Nainstaluje se jako normální appka (ikona na ploše, funguje offline) a zapisuje do Google Sheetu.

## Co appka sbírá

**Blok (každé 2 hodiny, cca 4 minuty)**

1. **Co jsem dělala:** seznam aktivit, u každé oblast (EB21, HumanSoft, Recovery studio, Domácnost, Osobní), minuty, hodnota 1 až 4 a zda dobíjí, nebo bere energii. To je podklad pro audit a DRIP matici v nástroji Výkup času.
2. **Jak jsem to žila:** pocity, energie, tělo a jedna dvě věty o tom, co jsem v bloku opravdu žila.
3. **Jak jsem pracovala:** Pareto, Parkinson, žrouti času, posun k cílům, focus, vědomost, odolnost vůči vyrušení.

**Večer (jednou denně, cca 8 minut)**

Hlubší reflexe dne: jak jsem se cítila, co jsem opravdu žila a co jen přežila, co mě dobilo a co vyčerpalo, čemu jsem se vyhnula, lidé, vděčnost, co si beru a záměr na zítřek. Po 20:00 se appka otevře rovnou ve večerním režimu, jinak se přepíná záložkou Večer (nebo adresou `index.html?mode=vecer`).

## Napojení na Výkup času

Google Sheet má tři listy: **Reflexe** (jeden řádek za blok), **Aktivity** (jeden řádek za činnost) a **Večer** (jeden řádek za den). Při týdenní revizi Výkupu času Claude přečte list Aktivity, sečte minuty podle činností a navrhne zápis do auditu. Večerní odpovědi „co jsem jen přežila" a „co mi vzalo energii" slouží jako vodítko, co delegovat.

## Co je v balíčku

```
android-app/
├── index.html              # Formulář bloku a večerní reflexe + webhook integrace
├── manifest.webmanifest    # PWA manifest (ikona, barvy, jméno)
├── sw.js                   # Service worker (offline + notifikace)
├── icon-192.png            # Ikona 192×192
├── icon-512.png            # Ikona 512×512
├── icon-maskable-512.png   # Maskable ikona (Android adaptive)
├── reflexe-kalendar.ics    # Záložní připomínky pro Google Kalendář
├── apps-script.gs          # Kód Google Apps Script (webhook → Sheet)
├── NAVOD-GOOGLE-SHEET.md   # Návod na auto-ukládání do Google Sheetu
└── README.md               # Tento soubor
```

## Auto-ukládání do Google Sheetu (doporučeno)

Po nastavení se každá reflexe **automaticky zapíše** do Google Sheetu bez ručního kopírování JSON do chatu. Návod: viz [NAVOD-GOOGLE-SHEET.md](NAVOD-GOOGLE-SHEET.md).

## Jak to rozchodit – 3 kroky

### 1. Nahraj soubory na GitHub Pages (nejrychlejší, zdarma)

1. Jdi na [github.com](https://github.com) a přihlas se (nebo si založ účet).
2. Klikni na **New repository** → název třeba `reflexe` → **Public** → **Create**.
3. Klikni **uploading an existing file** → přetáhni všechny soubory z této složky (kromě README, ale klidně i s ním).
4. Po uploadu klikni **Settings → Pages** (v levém menu).
5. U „Source" vyber **Deploy from a branch** → **main** → **/ (root)** → **Save**.
6. Po minutě se objeví URL ve tvaru `https://tvuj-username.github.io/reflexe/`. To je adresa tvé appky.

### 2. Nainstaluj si appku na telefon

1. Otevři v **Chrome na Androidu** URL z kroku 1.
2. Chrome ti nahoře nabídne: **„Přidat na plochu"** (nebo klikni na tři tečky → **Nainstalovat aplikaci**).
3. Appka se objeví mezi ostatními jako normální ikona. Otevírá se na celou obrazovku, bez adresního řádku.
4. **Při prvním otevření povol notifikace** (horní banner „Zapnout připomínky").

### 3. (Volitelné) Naimportuj .ics do Google Kalendáře jako zálohu

PWA notifikace jsou spolehlivé dokud je appka „živá" v systému. Pro 100% jistotu doporučuji i kalendářové události:

1. Otevři [calendar.google.com](https://calendar.google.com) na počítači.
2. Vlevo **ozubené kolo → Nastavení → Import & export → Importovat**.
3. Vyber soubor **reflexe-kalendar.ics** → zvol kalendář → **Import**.
4. Google Calendar appka na Androidu ti bude posílat notifikace automaticky.

**9 událostí** (4:00, 6:00, 8:00, 10:00, 12:00, 14:00, 16:00, 18:00, 20:00) se opakuje po-pá.

## Jak se appka používá

1. **Připomínka zazvoní** v sudou hodinu (4–20 h).
2. Klikni na notifikaci → otevře se formulář s přednastaveným časem bloku.
3. Vyplň 10 otázek (aktivity, pocity, slidery) – trvá 4 min. Večer přepni na záložku **Večer**.
4. Klikni **Uložit reflexi**:
   - **S webhook nastavením:** data se odešlou do Google Sheetu → zelené ✓
   - **Bez webhooku (nebo offline):** JSON se zkopíruje do schránky → vložíš do Claude chatu
5. Při týdenní revizi se aktivity přenesou do auditu Výkupu času.

## Tipy

- **Appka funguje offline** – můžeš vyplnit i bez signálu, data zůstávají ve schránce.
- **Historie všech reflexí** se ukládá lokálně v `localStorage` (nemazej data Chrome pro tuto stránku).
- **Vypnout připomínky**: v appce klikni na banner → „Vypnout".
- **Nefunguje kopírování?** JSON je vidět ve formuláři, dá se označit prstem a zkopírovat ručně.

## Troubleshooting

| Problém | Řešení |
|---|---|
| Notifikace nechodí | Nastavení Android → Appky → Reflexe → Notifikace → povolit. Zkus kalendářové události jako zálohu. |
| „Přidat na plochu" nevidím | Musíš použít **Chrome** na Androidu (ne Samsung Internet ani Firefox). |
| Appka se neotevře offline | Zapni ji jednou s internetem – service worker si nacachuje potřebné soubory. |
| Ikona vypadá divně | Zkontroluj, že jsou na GitHub Pages všechny tři `icon-*.png` soubory. |

## Alternativní hostování

Kromě GitHub Pages fungují i:
- **Netlify Drop** ([app.netlify.com/drop](https://app.netlify.com/drop)) – jen přetáhneš složku, hotovo.
- **Vercel** – podobně jednoduché.
- **Vlastní doména** – nahraj přes FTP na jakýkoli HTTPS hosting.

PWA **vyžaduje HTTPS** (jinak nefunguje service worker = ani notifikace ani offline).
