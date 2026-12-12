/**
 * Google Apps Script — doPost handler pro Reflexe PWA
 *
 * JAK NASTAVIT:
 * 1. Otevři https://sheets.google.com → Vytvoř nový Sheet → pojmenuj "Reflexe deník".
 * 2. V Sheetu: Rozšíření → Apps Script.
 * 3. Smaž výchozí kód, vlož celý tento soubor.
 * 4. Ulož (Ctrl+S) → pojmenuj projekt "Reflexe webhook".
 * 5. Deploy → New deployment → ikona ozubeného kola → Web app.
 *    - Description: "Reflexe webhook v2"
 *    - Execute as: Me (tvůj email)
 *    - Who has access: Anyone  ← důležité, jinak PWA nemůže volat
 * 6. Klikni Deploy → povolit oprávnění (bude tě tlačit přes dialog "unverified app",
 *    klikni Advanced → Go to project (unsafe) → Allow).
 * 7. Zkopíruj vygenerovanou "Web app URL" (končí na /exec) a vlož do appky (⚙ Nastavení).
 * 8. Otestuj tlačítkem „Test odeslání" — do Sheetu se přidá řádek s cas_bloku = TEST.
 *
 * POZNÁMKA: Pokud někdy uděláš změny v tomto kódu, musíš udělat Deploy → Manage
 * deployments → edit (pero) → New version → Deploy. URL zůstane stejná.
 */

// Názvy listů. Když neexistují, vytvoří se.
const SHEET_NAME = 'Reflexe';      // jedna řádka = jeden blok
const SHEET_ACTS = 'Aktivity';     // jedna řádka = jedna činnost (podklad pro audit Výkupu času)
const SHEET_EVENING = 'Večer';     // jedna řádka = večerní reflexe dne

// Hlavička listu Reflexe. Nové sloupce přidávej jen na konec.
const HEADER = [
  'datum', 'cas_bloku', 'typ', 'aktivity',
  'pareto_skore', 'pareto_procent_cile', 'pareto_poznamka',
  'parkinson_skore', 'parkinson_poznamka',
  'zrouti',
  'posun_skore', 'posun_poznamka',
  'setup_skore',
  'focus_skore', 'focus_poznamka',
  'vedomost_skore', 'vedomost_procent_autopilot', 'vedomost_poznamka',
  'vyruseni_skore', 'vyruseni_poznamka',
  'celkovy_skor',
  'zapsano_v',
  'pocity', 'pocity_jine', 'energie', 'telo', 'co_jsem_zila'
];

const HEADER_ACTS = [
  'datum', 'cas_bloku', 'cinnost', 'oblast', 'minuty', 'hodnota', 'energie', 'zapsano_v'
];

const HEADER_EVENING = [
  'datum', 'pocity', 'prubeh',
  'energie', 'radost', 'klid', 'pritomnost', 'soulad',
  'zila', 'prezila', 'dobilo', 'vzalo', 'vyhnula', 'lide', 'vdecnost', 'beru', 'zamer',
  'zapsano_v'
];

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    if (data.typ === 'večer') {
      const ev = getOrCreateSheet(SHEET_EVENING, HEADER_EVENING);
      ev.appendRow(mapEvening(data));
      return jsonResponse({ status: 'ok', sheet: SHEET_EVENING, row: ev.getLastRow() });
    }
    const sheet = getOrCreateSheet(SHEET_NAME, HEADER);
    sheet.appendRow(mapRow(data));
    const acts = Array.isArray(data.aktivity_seznam) ? data.aktivity_seznam : [];
    if (acts.length) {
      const as = getOrCreateSheet(SHEET_ACTS, HEADER_ACTS);
      const now = new Date();
      const rows = acts.map(function (a) {
        return [data.datum || '', data.cas_bloku || '', a.nazev || '', a.oblast || '',
                a.minuty || '', a.hodnota || '', a.energie || '', now];
      });
      as.getRange(as.getLastRow() + 1, 1, rows.length, HEADER_ACTS.length).setValues(rows);
    }
    return jsonResponse({ status: 'ok', row: sheet.getLastRow(), aktivit: acts.length });
  } catch (err) {
    return jsonResponse({ status: 'error', message: String(err) });
  }
}

// GET endpoint pro snadné ověření, že URL funguje (otevřeš v prohlížeči)
function doGet(e) {
  return jsonResponse({
    status: 'ok',
    message: 'Reflexe webhook běží. POST JSON sem.',
    time: new Date().toISOString()
  });
}

function getOrCreateSheet(name, header) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.appendRow(header);
    sheet.setFrozenRows(1);
  } else if (sheet.getLastColumn() < header.length) {
    // Starší list: doplň chybějící sloupce hlavičky na konec
    sheet.getRange(1, 1, 1, header.length).setValues([header]);
  }
  const hdr = sheet.getRange(1, 1, 1, header.length);
  hdr.setFontWeight('bold');
  hdr.setBackground('#1F3A5F');
  hdr.setFontColor('#FFFFFF');
  return sheet;
}

function list(v) {
  return Array.isArray(v) ? v.join(', ') : (v || '');
}

function mapRow(d) {
  const get = (obj, key, def) => (obj && obj[key] !== undefined && obj[key] !== null) ? obj[key] : (def === undefined ? '' : def);
  const v = d.vnitrni || {};
  return [
    get(d, 'datum'),
    get(d, 'cas_bloku'),
    get(d, 'typ'),
    get(d, 'aktivity'),
    get(d.pareto, 'skore'),
    get(d.pareto, 'procent_cile'),
    get(d.pareto, 'poznamka'),
    get(d.parkinson, 'skore'),
    get(d.parkinson, 'poznamka'),
    get(d, 'zrouti'),
    get(d.posun_k_cilum, 'skore'),
    get(d.posun_k_cilum, 'poznamka'),
    get(d.mentalni_setup, 'skore'),
    get(d.focus, 'skore'),
    get(d.focus, 'poznamka'),
    get(d.vedomost, 'skore'),
    get(d.vedomost, 'procent_autopilot'),
    get(d.vedomost, 'poznamka'),
    get(d.odolnost_vyruseni, 'skore'),
    get(d.odolnost_vyruseni, 'poznamka'),
    get(d, 'celkovy_skor'),
    new Date(),
    list(v.pocity),
    get(v, 'pocity_jine'),
    get(v, 'energie'),
    list(v.telo),
    get(v, 'co_jsem_zila')
  ];
}

function mapEvening(d) {
  const s = d.skore || {};
  const g = function (k) { return d[k] === undefined || d[k] === null ? '' : d[k]; };
  const n = function (k) { return s[k] === undefined || s[k] === null ? '' : s[k]; };
  return [
    g('datum'), list(d.pocity), g('prubeh'),
    n('energie'), n('radost'), n('klid'), n('pritomnost'), n('soulad'),
    g('zila'), g('prezila'), g('dobilo'), g('vzalo'), g('vyhnula'), g('lide'), g('vdecnost'), g('beru'), g('zamer'),
    new Date()
  ];
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
