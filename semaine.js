const JOUR = 86400000;

// Semaine ISO (lundi = début) d'une date
export function isoDeLaDate(date) {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const jour = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - jour);
  const annee = d.getUTCFullYear();
  const semaine = Math.ceil(((d - Date.UTC(annee, 0, 1)) / JOUR + 1) / 7);
  return { annee, semaine };
}

function lundiUTC(annee, semaine) {
  const jourJan4 = new Date(Date.UTC(annee, 0, 4)).getUTCDay() || 7;
  const lundiS1 = Date.UTC(annee, 0, 4) - (jourJan4 - 1) * JOUR;
  return lundiS1 + (semaine - 1) * 7 * JOUR;
}

export function heureParis(date) {
  return Number(new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Paris', hour: '2-digit', hourCycle: 'h23' }).format(date));
}

// Minuit (heure de Paris) du lundi de la semaine ISO, en millisecondes
export function lundiParis(annee, semaine) {
  const base = lundiUTC(annee, semaine);
  for (const decalage of [-2, -1]) {
    const t = base + decalage * 3600000;
    if (heureParis(new Date(t)) === 0) return t;
  }
  return base - 3600000;
}

// Jour de la semaine et heure à Paris (utilisé par le déclencheur planifié)
export function partsParis(date) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Paris', weekday: 'short', hour: '2-digit', hourCycle: 'h23' })
      .formatToParts(date).map((x) => [x.type, x.value])
  );
  return { weekday: p.weekday, hour: Number(p.hour) };
}

const HEURE = 3600000;

// Clôture d'une semaine : vendredi 18h, heure de Paris.
// Pas de changement d'heure entre lundi et vendredi : lundi 0h + 4 jours + 18 h suffit.
export function clotureParis(annee, semaine) {
  return lundiParis(annee, semaine) + 4 * JOUR + 18 * HEURE;
}

// Bornes d'une semaine de classement : du vendredi 18h précédent (inclus) au vendredi 18h (exclu)
export function bornesSemaine(annee, semaine) {
  const precedente = isoDeLaDate(new Date(lundiParis(annee, semaine) - 3 * JOUR));
  return { debut: clotureParis(precedente.annee, precedente.semaine), fin: clotureParis(annee, semaine) };
}

// Semaine de classement en cours : après vendredi 18h, on est déjà dans la semaine suivante
export function semaineCourante(date = new Date()) {
  const iso = isoDeLaDate(date);
  if (date.getTime() >= clotureParis(iso.annee, iso.semaine)) {
    return isoDeLaDate(new Date(lundiParis(iso.annee, iso.semaine) + 7 * JOUR + 12 * HEURE));
  }
  return iso;
}

// Liste des semaines clôturées (vendredi 18h passé) depuis une semaine de départ, dans l'ordre
export function semainesCloturees(annee, semaine, maintenant = new Date()) {
  const liste = [];
  let s = { annee, semaine };
  while (clotureParis(s.annee, s.semaine) <= maintenant.getTime() && liste.length < 120) {
    liste.push(s);
    s = isoDeLaDate(new Date(lundiParis(s.annee, s.semaine) + 7 * JOUR + 12 * HEURE));
  }
  return liste;
}

// ---- Vue mensuelle ----
// Une semaine appartient au mois de son vendredi de clôture (heure de Paris).
export function moisDeSemaine(annee, semaine) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Paris', year: 'numeric', month: 'numeric' })
      .formatToParts(new Date(clotureParis(annee, semaine))).map((x) => [x.type, x.value])
  );
  return { annee: Number(p.year), mois: Number(p.month) };
}

const avant = (a, b) => a.annee < b.annee || (a.annee === b.annee && a.semaine < b.semaine);

// Semaines dont le vendredi tombe dans le mois, à partir de la première semaine de l'historique
export function semainesDuMois(annee, mois, premiere) {
  const liste = [];
  for (let jour = 1; jour <= 31; jour++) {
    const d = new Date(Date.UTC(annee, mois - 1, jour, 12));
    if (d.getUTCMonth() !== mois - 1) break;
    if (d.getUTCDay() !== 5) continue;
    const s = isoDeLaDate(d);
    if (!premiere || !avant(s, premiere)) liste.push(s);
  }
  return liste;
}

// Mois couverts entre la première semaine de l'historique et la semaine en cours
export function listeMois(premiere, courante) {
  const mois = [];
  let s = { annee: premiere.annee, semaine: premiere.semaine };
  for (let i = 0; i < 200 && !avant(courante, s); i++) {
    const m = moisDeSemaine(s.annee, s.semaine);
    if (!mois.some((x) => x.annee === m.annee && x.mois === m.mois)) mois.push(m);
    s = isoDeLaDate(new Date(lundiParis(s.annee, s.semaine) + 7 * JOUR + 12 * HEURE));
  }
  return mois;
}
