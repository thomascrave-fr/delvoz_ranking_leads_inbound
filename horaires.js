// Délai en heures ouvrées : le chronomètre n'avance que du lundi au vendredi, de 9h à 12h et de 14h à 18h
// (heure de Paris), et jamais les jours fériés français.

export const PLAGES = [[9, 12], [14, 18]];
const HEURE = 3600000;
const JOUR = 86400000;

const fmtParis = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Europe/Paris', year: 'numeric', month: 'numeric', day: 'numeric',
  hour: 'numeric', minute: 'numeric', second: 'numeric', hourCycle: 'h23',
});

function partsParis(t) {
  const p = Object.fromEntries(fmtParis.formatToParts(new Date(t)).map((x) => [x.type, x.value]));
  return { annee: +p.year, mois: +p.month, jour: +p.day, heure: +p.hour, minute: +p.minute, seconde: +p.second };
}

// Instant UTC correspondant à une date et une heure « murales » à Paris
function instantParis(annee, mois, jour, heure) {
  const visee = Date.UTC(annee, mois - 1, jour, heure);
  let t = visee;
  for (let i = 0; i < 2; i++) {
    const p = partsParis(t);
    const vu = Date.UTC(p.annee, p.mois - 1, p.jour, p.heure, p.minute, p.seconde);
    t += visee - vu;
  }
  return t;
}

// Dimanche de Pâques (algorithme de Meeus), en date UTC à midi
function paques(annee) {
  const a = annee % 19, b = Math.floor(annee / 100), c = annee % 100;
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mois = Math.floor((h + l - 7 * m + 114) / 31), jour = ((h + l - 7 * m + 114) % 31) + 1;
  return Date.UTC(annee, mois - 1, jour, 12);
}

const cacheFeries = new Map();
// Jours fériés de France métropolitaine (clés « AAAA-M-J »), lundi de Pentecôte compris
export function joursFeries(annee) {
  if (cacheFeries.has(annee)) return cacheFeries.get(annee);
  const cle = (t) => { const d = new Date(t); return d.getUTCFullYear() + '-' + (d.getUTCMonth() + 1) + '-' + d.getUTCDate(); };
  const p = paques(annee);
  const feries = new Set([
    annee + '-1-1', annee + '-5-1', annee + '-5-8', annee + '-7-14',
    annee + '-8-15', annee + '-11-1', annee + '-11-11', annee + '-12-25',
    cle(p + 1 * JOUR),  // lundi de Pâques
    cle(p + 39 * JOUR), // Ascension
    cle(p + 50 * JOUR), // lundi de Pentecôte
  ]);
  cacheFeries.set(annee, feries);
  return feries;
}

// Nombre d'heures ouvrées entre deux instants (millisecondes)
export function heuresOuvrees(debut, fin) {
  if (!(fin > debut)) return 0;
  const p = partsParis(debut);
  let jour = Date.UTC(p.annee, p.mois - 1, p.jour, 12); // midi UTC du jour de début (à Paris)
  const dernier = partsParis(fin);
  const jourFin = Date.UTC(dernier.annee, dernier.mois - 1, dernier.jour, 12);
  let total = 0;
  for (let n = 0; jour <= jourFin && n < 3000; n++, jour += JOUR) {
    const d = new Date(jour);
    const sem = d.getUTCDay();
    const a = d.getUTCFullYear(), m = d.getUTCMonth() + 1, j = d.getUTCDate();
    if (sem === 0 || sem === 6 || joursFeries(a).has(a + '-' + m + '-' + j)) continue;
    for (const [h1, h2] of PLAGES) {
      const s = Math.max(debut, instantParis(a, m, j, h1));
      const e = Math.min(fin, instantParis(a, m, j, h2));
      if (e > s) total += e - s;
    }
  }
  return total / HEURE;
}
