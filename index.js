import { CONFIG as C } from './config.js';
import { calculerSemaine, malusLead } from './scoring.js';
import * as hs from './hubspot.js';
import { isoDeLaDate, partsParis, bornesSemaine, semaineCourante, semainesCloturees,
  moisDeSemaine, semainesDuMois, listeMois } from './semaine.js';
import { PAGE_HTML } from './ui.js';
import { LOGO_PNG, FAVICON_PNG, PHOTOS } from './assets.js';
import { heuresOuvrees } from './horaires.js';

const JOUR = 86400000;
const HEURE = 3600000;
const P = C.proprietes;
const T = C.transactions;

// Périmètre : pipeline Prospection et
//   - source Inbound avec une provenance renseignée (inter-marques compris)
//   - ou détail source inbound = Agremy (quelles que soient la source et la provenance)
function estEligible(p) {
  if (p[P.pipeline] !== C.pipelineProspection) return false;
  if (p[P.detailSourceInbound] === P.valeurAgremy) return true;
  return p[P.sourcePersonnalisee] === P.valeurInbound && Boolean(p[P.sourceDuLeadInbound]);
}
const estInterMarque = (p) => p[P.sourceDuLeadInbound] === P.valeurCrossMarques;
// Page de reprise : appelle /admin/recalculer semaine par semaine (une requête par semaine, pour rester
// sous les limites de Cloudflare et de HubSpot), et affiche l'avancement.
const PAGE_REPRISE = (liste) => `<!doctype html><html lang="fr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><title>Reprise de l'historique</title>
<style>body{font-family:system-ui,sans-serif;max-width:640px;margin:40px auto;padding:0 16px;color:#093332}
li{padding:4px 0}.ok{color:#2f7d4f}.ko{color:#b3463b}button{font:inherit;padding:10px 18px;border-radius:999px;border:0;background:#00a158;color:#fff;cursor:pointer}</style>
</head><body><h1>Reprise de l'historique</h1>
<p>${liste.length} semaines clôturées à recalculer et figer, de S${liste[0]?.semaine ?? '–'} à S${liste[liste.length - 1]?.semaine ?? '–'}.</p>
<button id="go">Lancer la reprise</button><ol id="journal"></ol>
<script>
const liste = ${JSON.stringify(liste)};
const cle = new URLSearchParams(location.search).get('cle');
document.getElementById('go').onclick = async (e) => {
  e.target.disabled = true;
  const j = document.getElementById('journal');
  for (const s of liste) {
    const li = document.createElement('li'); li.textContent = 'S' + s.semaine + ' ' + s.annee + ' : en cours…'; j.appendChild(li);
    try {
      const r = await (await fetch('/admin/recalculer?cle=' + encodeURIComponent(cle) + '&annee=' + s.annee + '&semaine=' + s.semaine + '&figer=1')).json();
      if (!r.ok) throw new Error(r.erreur);
      li.className = 'ok'; li.textContent = 'S' + s.semaine + ' ' + s.annee + ' : figée (' + r.lignes.length + ' sales)';
    } catch (err) {
      li.className = 'ko'; li.textContent = 'S' + s.semaine + ' ' + s.annee + ' : erreur, ' + err.message;
    }
  }
  const fin = document.createElement('p'); fin.textContent = 'Reprise terminée.'; document.body.appendChild(fin);
};
</script></body></html>`;

const json = (d) => new Response(JSON.stringify(d), { headers: { 'Content-Type': 'application/json' } });
const image = (b64, type) => new Response(Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)), {
  headers: { 'Content-Type': type, 'Cache-Control': 'public, max-age=86400' },
});

function fenetre(prop, debut, fin) {
  return [
    { propertyName: prop, operator: 'GTE', value: String(debut) },
    { propertyName: prop, operator: 'LT', value: String(fin) },
  ];
}

// HubSpot renvoie les dates tantôt en millisecondes, tantôt en ISO
function horodatage(v) {
  if (v === null || v === undefined || v === '') return null;
  return /^\d+$/.test(String(v)) ? Number(v) : Date.parse(v);
}
function dansFenetre(v, debut, fin) {
  const t = horodatage(v);
  return t !== null && t >= debut && t < fin;
}

async function listeOwners(env, emails) {
  const tous = [];
  let after;
  do {
    const r = await hs.api(env, 'GET', `/crm/v3/owners?limit=100&archived=false${after ? `&after=${after}` : ''}`);
    tous.push(...r.results);
    after = r.paging?.next?.after;
  } while (after);
  return tous
    .filter((o) => emails.includes((o.email || '').toLowerCase()))
    .map((o) => ({ id: String(o.id), userId: o.userId ? String(o.userId) : null, email: o.email, nom: [o.firstName, o.lastName].filter(Boolean).join(' ') }));
}

async function chargerAes(env) {
  const aes = await listeOwners(env, C.emailsAE);
  if (aes.length) {
    await env.DB.batch(aes.map((a) =>
      env.DB.prepare(
        'INSERT INTO ae (hubspot_owner_id, email, nom) VALUES (?, ?, ?) ON CONFLICT(hubspot_owner_id) DO UPDATE SET email = excluded.email, nom = excluded.nom'
      ).bind(a.id, a.email, a.nom)
    ));
  }
  return aes;
}

// Réunions calées : réunion créée dans la semaine par un des sales (hs_created_by),
// associée à un contact lui-même associé à un lead du périmètre (inbound avec provenance, ou Agremy),
// et créée APRÈS ce lead (hs_createdate réunion > hs_createdate lead).
async function compterReunions(env, debut, fin, aes, details = null) {
  // hs_created_by contient l'identifiant utilisateur ; on accepte aussi l'identifiant propriétaire par sécurité
  const versAe = new Map();
  for (const a of aes) {
    versAe.set(a.id, a.id);
    if (a.userId) versAe.set(a.userId, a.id);
  }
  const filtres = [
    { propertyName: 'hs_created_by', operator: 'IN', values: [...versAe.keys()] },
    ...fenetre('hs_createdate', debut, fin),
  ];
  const reunions = (await hs.rechercherTous(env, 'meetings', [filtres], ['hs_created_by', 'hs_createdate']))
    .filter((r) => versAe.has(String(r.properties.hs_created_by)));

  const reunionVersContacts = await hs.associations(env, 'meetings', 'contacts', reunions.map((r) => r.id));
  const idsContacts = [...new Set([...reunionVersContacts.values()].flat())];
  const contactVersLeads = await hs.associations(env, 'contacts', '0-136', idsContacts); // 0-136 = objet Lead
  const idsLeads = [...new Set([...contactVersLeads.values()].flat())];
  const infos = await hs.lireLots(env, 'leads', idsLeads, [P.pipeline, P.sourcePersonnalisee, P.sourceDuLeadInbound, P.detailSourceInbound, 'hs_createdate']);

  // Leads éligibles -> date de création
  const creationLead = new Map();
  for (const { id, properties: p } of infos) {
    if (estEligible(p)) {
      creationLead.set(String(id), horodatage(p.hs_createdate));
    }
  }

  const par = new Map();
  for (const r of reunions) {
    const creeLe = horodatage(r.properties.hs_createdate);
    const compte = (reunionVersContacts.get(String(r.id)) || []).some((c) =>
      (contactVersLeads.get(c) || []).some((l) => creationLead.has(l) && creationLead.get(l) < creeLe)
    );
    if (compte) {
      const ae = versAe.get(String(r.properties.hs_created_by));
      par.set(ae, (par.get(ae) || 0) + 1);
    }
    if (details) {
      const contacts = reunionVersContacts.get(String(r.id)) || [];
      const leads = contacts.flatMap((c) => contactVersLeads.get(c) || []);
      details.push({
        reunion: r.id,
        creee_par: r.properties.hs_created_by,
        creee_le: r.properties.hs_createdate,
        contacts,
        leads,
        leads_eligibles: leads.filter((l) => creationLead.has(l)),
        comptee: compte,
      });
    }
  }
  return par;
}

const UPSERT = `INSERT INTO score_hebdo (annee_iso, semaine_iso, hubspot_owner_id, moyenne_traitement_heures, nb_leads_traites, nb_leads_recus,
  nb_reunions_calees, nb_devis_envoyes, nb_transactions_gagnees, nb_leads_oublies,
  points_delai, points_reunions, points_devis, points_transactions, malus_oublies, total_points, rang, est_fige, mis_a_jour_le)
  VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
  ON CONFLICT(annee_iso, semaine_iso, hubspot_owner_id) DO UPDATE SET
    moyenne_traitement_heures = excluded.moyenne_traitement_heures,
    nb_leads_traites = excluded.nb_leads_traites,
    nb_leads_recus = excluded.nb_leads_recus,
    nb_reunions_calees = excluded.nb_reunions_calees,
    nb_devis_envoyes = excluded.nb_devis_envoyes,
    nb_transactions_gagnees = excluded.nb_transactions_gagnees,
    nb_leads_oublies = excluded.nb_leads_oublies,
    points_delai = excluded.points_delai,
    points_reunions = excluded.points_reunions,
    points_devis = excluded.points_devis,
    points_transactions = excluded.points_transactions,
    malus_oublies = excluded.malus_oublies,
    total_points = excluded.total_points,
    rang = excluded.rang,
    est_fige = excluded.est_fige,
    mis_a_jour_le = excluded.mis_a_jour_le
  WHERE score_hebdo.est_fige = 0 OR excluded.est_fige = 1`;

// Recalcule une semaine complète et enregistre les lignes (fige = true au vendredi 18h)
export async function recalculerSemaine(env, annee, semaine, fige) {
  // Semaine de classement : du vendredi 18h précédent au vendredi 18h (heure de Paris)
  const { debut, fin } = bornesSemaine(annee, semaine);
  const aes = await chargerAes(env);
  const idsAe = new Set(aes.map((a) => a.id));

  // Deux familles de leads (HubSpot ne permet pas le OU dans un groupe de filtres) : inbound et Agremy
  const proprietaire = { propertyName: 'hubspot_owner_id', operator: 'IN', values: [...idsAe] };
  const pipeline = { propertyName: P.pipeline, operator: 'EQ', value: C.pipelineProspection };
  const bases = [
    [proprietaire, pipeline,
      { propertyName: P.sourcePersonnalisee, operator: 'EQ', value: P.valeurInbound },
      { propertyName: P.sourceDuLeadInbound, operator: 'HAS_PROPERTY' }],
    [proprietaire, pipeline, { propertyName: P.detailSourceInbound, operator: 'EQ', value: P.valeurAgremy }],
  ];
  const propAttempting = P.dateEntreeAttempting;
  // Lead oublié : toujours non traité au moment de référence, propriétaire attribué depuis plus de 24 ou 48 h ouvrées.
  // Référence = maintenant pour la semaine en cours, clôture (vendredi 18h) pour une semaine passée.
  // Pour une semaine passée, un lead traité depuis compte s'il est entré en Attempting APRÈS la clôture.
  const reference = Math.min(Date.now(), fin);
  const limiteCalendaire = reference - 24 * HEURE; // 24 h ouvrées représentent toujours au moins 24 h calendaires
  const criteres = [
    fenetre(propAttempting, debut, fin),
    fenetre(P.dateEntreeProposal, debut, fin),
    fenetre(P.dateFermetureGagnee, debut, fin),
    fenetre(P.dateAttributionProprietaire, debut, fin), // leads reçus (indicateur sans points)
    [{ propertyName: P.phase, operator: 'EQ', value: C.stageNouveau }],
    [{ propertyName: P.dateAttributionProprietaire, operator: 'LT', value: String(limiteCalendaire) },
      { propertyName: propAttempting, operator: 'GT', value: String(reference) }],
  ];
  const proprietes = [
    'hubspot_owner_id', P.phase, P.pipeline, P.sourcePersonnalisee, P.sourceDuLeadInbound, P.detailSourceInbound,
    P.delaiNewTentative, P.dateAttributionProprietaire, P.dateEntreeProposal, P.dateFermetureGagnee, propAttempting,
  ];
  // HubSpot limite une recherche à 18 filtres au total : une recherche par critère et par famille, puis fusion
  const parId = new Map();
  for (const base of bases) {
    for (const critere of criteres) {
      const resultats = await hs.rechercherTous(env, 'leads', [[...base, ...critere]], proprietes);
      for (const r of resultats) parId.set(r.id, r);
    }
  }
  const bruts = [...parId.values()];

  const leads = bruts
    .filter(({ properties: p }) => idsAe.has(String(p.hubspot_owner_id ?? '')) && estEligible(p))
    .map(({ id, properties: p }) => {
      const delai = p[P.delaiNewTentative];
      const attribution = horodatage(p[P.dateAttributionProprietaire]);
      const nonTraite = p[P.phase] === C.stageNouveau || (horodatage(p[propAttempting]) ?? 0) > reference;
      const heures = nonTraite && attribution !== null && attribution < reference ? heuresOuvrees(attribution, reference) : 0;
      const malus = nonTraite ? malusLead(heures, estInterMarque(p), C.malusOubli) : 0;
      return {
        id: String(id),
        owner: String(p.hubspot_owner_id ?? ''),
        interMarque: estInterMarque(p),
        // Délai en heures ouvrées (lun-ven, 9h-12h et 14h-18h, hors jours fériés)
        delaiHeures: dansFenetre(p[propAttempting], debut, fin) && delai != null && delai !== ''
          ? heuresOuvrees(horodatage(p[propAttempting]) - Number(delai), horodatage(p[propAttempting]))
          : null,
        devis: dansFenetre(p[P.dateEntreeProposal], debut, fin),
        transaction: dansFenetre(p[P.dateFermetureGagnee], debut, fin),
        recu: dansFenetre(p[P.dateAttributionProprietaire], debut, fin),
        oublie: malus < 0,
        malus,
      };
    });

  const reunionsParAe = await compterReunions(env, debut, fin, aes);
  const dm = C.debutMalus;
  const malusActif = !dm || annee > dm.annee || (annee === dm.annee && semaine >= dm.semaine);
  // Avant la semaine de démarrage du malus, aucun lead n'est compté comme oublié (ni compteur, ni points)
  if (!malusActif) leads.forEach((l) => { l.oublie = false; });
  const { lignes } = calculerSemaine({ aes: [...idsAe], leads, reunionsParAe, malusActif });

  const maintenant = new Date().toISOString();

  // Leads oubliés de la semaine, un par ligne, pour pouvoir les compter une seule fois par mois.
  // Une semaine figée n'est réécrite que par un recalcul qui la fige (vendredi 18h ou reprise).
  try {
    const dejaFigee = await env.DB.prepare(
      'SELECT MAX(est_fige) AS f FROM score_hebdo WHERE annee_iso = ? AND semaine_iso = ?'
    ).bind(annee, semaine).first();
    if (fige || !dejaFigee || dejaFigee.f !== 1) {
      await env.DB.batch([
        env.DB.prepare('DELETE FROM leads_oublies WHERE annee_iso = ? AND semaine_iso = ?').bind(annee, semaine),
        ...leads.filter((l) => l.oublie).map((l) => env.DB.prepare(
          'INSERT OR REPLACE INTO leads_oublies (annee_iso, semaine_iso, hubspot_owner_id, lead_id) VALUES (?, ?, ?, ?)'
        ).bind(annee, semaine, l.owner, l.id)),
      ]);
    }
  } catch (e) {
    console.log('Table leads_oublies indisponible : ' + (e.message || e));
  }

  await env.DB.batch(lignes.map((l) =>
    env.DB.prepare(UPSERT).bind(
      annee, semaine, l.owner, l.moyenne, l.traites, l.recus,
      l.reunions, l.devis, l.transactions, l.oublies,
      l.points.delai, l.points.reunions, l.points.devis, l.points.transactions, l.points.malus,
      l.total, l.rang, fige ? 1 : 0, maintenant
    )
  ));

  await enregistrerSdr(env, annee, semaine, debut, fin, fige, maintenant);
}

// ---- SDR : indicateurs sans score ----
// Calls : appels dont la SDR est propriétaire (hs_timestamp dans la semaine)
// Réunions : réunions créées par la SDR (hs_created_by, hs_createdate dans la semaine)
// Devis et transactions : transactions « Qualifié par » la SDR, entrées en Devis envoyé / Fermé gagné dans la semaine
async function calculerSdr(env, debut, fin) {
  const sdrs = await listeOwners(env, C.emailsSDR);
  if (!sdrs.length) return [];
  const ids = sdrs.map((s) => s.id);
  const versSdr = new Map();
  for (const s of sdrs) { versSdr.set(s.id, s.id); if (s.userId) versSdr.set(s.userId, s.id); }

  const appels = await hs.rechercherTous(env, 'calls',
    [[{ propertyName: 'hubspot_owner_id', operator: 'IN', values: ids }, ...fenetre('hs_timestamp', debut, fin)]],
    ['hubspot_owner_id']);
  const reunions = await hs.rechercherTous(env, 'meetings',
    [[{ propertyName: 'hs_created_by', operator: 'IN', values: [...versSdr.keys()] }, ...fenetre('hs_createdate', debut, fin)]],
    ['hs_created_by']);
  const devis = await hs.rechercherTous(env, 'deals',
    [[{ propertyName: T.qualifiePar, operator: 'IN', values: ids }, ...fenetre(T.dateDevisEnvoye, debut, fin)]],
    [T.qualifiePar, T.montant]);
  const gagnees = await hs.rechercherTous(env, 'deals',
    [[{ propertyName: T.qualifiePar, operator: 'IN', values: ids }, ...fenetre(T.dateFermeGagne, debut, fin)]],
    [T.qualifiePar, T.montant]);

  const montant = (r) => Number(r.properties[T.montant]) || 0;
  return sdrs.map((s) => {
    const mesDevis = devis.filter((r) => String(r.properties[T.qualifiePar]) === s.id);
    const mesGagnees = gagnees.filter((r) => String(r.properties[T.qualifiePar]) === s.id);
    return {
      sdr: s,
      calls: appels.filter((r) => String(r.properties.hubspot_owner_id) === s.id).length,
      reunions: reunions.filter((r) => versSdr.get(String(r.properties.hs_created_by)) === s.id).length,
      devis: mesDevis.length,
      valeurDevis: mesDevis.reduce((t, r) => t + montant(r), 0),
      transactions: mesGagnees.length,
      valeurTransactions: mesGagnees.reduce((t, r) => t + montant(r), 0),
    };
  });
}

async function enregistrerSdr(env, annee, semaine, debut, fin, fige, maintenant) {
  const lignes = await calculerSdr(env, debut, fin);
  if (!lignes.length) return;
  await env.DB.batch(lignes.map((l) => env.DB.prepare(
    `INSERT INTO sdr_hebdo (annee_iso, semaine_iso, hubspot_owner_id, nom, email, nb_calls, nb_reunions, nb_devis, valeur_devis,
       nb_transactions, valeur_transactions, est_fige, mis_a_jour_le)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)
     ON CONFLICT(annee_iso, semaine_iso, hubspot_owner_id) DO UPDATE SET
       nom = excluded.nom, email = excluded.email, nb_calls = excluded.nb_calls, nb_reunions = excluded.nb_reunions,
       nb_devis = excluded.nb_devis, valeur_devis = excluded.valeur_devis, nb_transactions = excluded.nb_transactions,
       valeur_transactions = excluded.valeur_transactions, est_fige = excluded.est_fige, mis_a_jour_le = excluded.mis_a_jour_le
     WHERE sdr_hebdo.est_fige = 0 OR excluded.est_fige = 1`
  ).bind(annee, semaine, l.sdr.id, l.sdr.nom, l.sdr.email, l.calls, l.reunions, l.devis, l.valeurDevis,
    l.transactions, l.valeurTransactions, fige ? 1 : 0, maintenant)));
}

// Lit et additionne les indicateurs SDR d'un ensemble de semaines
async function lireSdr(env, liste) {
  if (!liste.length) return [];
  try {
    const cond = liste.map(() => '(annee_iso = ? AND semaine_iso = ?)').join(' OR ');
    const r = await env.DB.prepare(`SELECT * FROM sdr_hebdo WHERE ${cond}`).bind(...liste.flatMap((w) => [w.annee, w.semaine])).all();
    const par = new Map();
    for (const l of r.results) {
      const a = par.get(l.hubspot_owner_id) || { hubspot_owner_id: l.hubspot_owner_id, nom: l.nom, email: l.email,
        nb_calls: 0, nb_reunions: 0, nb_devis: 0, valeur_devis: 0, nb_transactions: 0, valeur_transactions: 0 };
      for (const k of ['nb_calls', 'nb_reunions', 'nb_devis', 'valeur_devis', 'nb_transactions', 'valeur_transactions']) a[k] += l[k] || 0;
      par.set(l.hubspot_owner_id, a);
    }
    return [...par.values()]
      .map((a) => ({ ...a, a_photo: Boolean(PHOTOS[String(a.email || '').toLowerCase()]) }))
      .sort((x, y) => String(x.nom).localeCompare(String(y.nom)));
  } catch (e) {
    return [];
  }
}

async function lireSemaine(env, annee, semaine) {
  const r = await env.DB.prepare(
    `SELECT s.*, a.nom, a.email FROM score_hebdo s JOIN ae a ON a.hubspot_owner_id = s.hubspot_owner_id
     WHERE s.annee_iso = ? AND s.semaine_iso = ? ORDER BY s.rang, s.total_points DESC`
  ).bind(annee, semaine).all();
  const { debut, fin } = bornesSemaine(annee, semaine);
  const courante = semaineCourante(new Date());
  return {
    annee, semaine, label: `S${semaine}`, debut, fin,
    est_courante: courante.annee === annee && courante.semaine === semaine,
    est_fige: r.results[0]?.est_fige === 1,
    lignes: r.results.map((l) => ({ ...l, a_photo: Boolean(PHOTOS[String(l.email || '').toLowerCase()]) })),
    sdr: await lireSdr(env, [{ annee, semaine }]),
  };
}

const NOMS_MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const ABREV_MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
const memeSemaine = (a, b) => a.annee === b.annee && a.semaine === b.semaine;

// Vue mensuelle : somme des semaines dont le vendredi de clôture tombe dans le mois
async function lireMois(env, annee, mois) {
  const liste = semainesDuMois(annee, mois, C.premiereSemaine);
  return lirePeriode(env, liste, { vue: 'mois', annee, mois, label: NOMS_MOIS[mois - 1] + ' ' + annee });
}

// Vue totale : toutes les semaines depuis la première semaine de l'historique jusqu'à la semaine en cours
async function lireTotal(env) {
  const courante = semaineCourante(new Date());
  const liste = [];
  let w = { ...C.premiereSemaine };
  for (let i = 0; i < 300 && (w.annee < courante.annee || (w.annee === courante.annee && w.semaine <= courante.semaine)); i++) {
    liste.push(w);
    w = isoDeLaDate(new Date(bornesSemaine(w.annee, w.semaine).fin + 3 * JOUR));
  }
  return lirePeriode(env, liste, { vue: 'total', label: 'total' });
}

// Agrège un ensemble de semaines (mois ou total) au même format qu'une semaine
async function lirePeriode(env, liste, meta) {
  const courante = semaineCourante(new Date());
  let rows = [];
  if (liste.length) {
    const cond = liste.map(() => '(s.annee_iso = ? AND s.semaine_iso = ?)').join(' OR ');
    const r = await env.DB.prepare(
      `SELECT s.*, a.nom, a.email FROM score_hebdo s JOIN ae a ON a.hubspot_owner_id = s.hubspot_owner_id WHERE ${cond}`
    ).bind(...liste.flatMap((w) => [w.annee, w.semaine])).all();
    rows = r.results;
  }

  const semaines = liste.map((w) => {
    const { debut, fin } = bornesSemaine(w.annee, w.semaine);
    const lignesS = rows.filter((l) => l.annee_iso === w.annee && l.semaine_iso === w.semaine);
    let statut;
    if (lignesS.length && lignesS.every((l) => l.est_fige === 1)) statut = 'définitive';
    else if (memeSemaine(w, courante)) statut = 'en cours';
    else if (fin > Date.now()) statut = 'à venir';
    else statut = lignesS.length ? 'provisoire' : 'non calculée';
    return { annee: w.annee, semaine: w.semaine, debut, fin, statut };
  });

  const par = new Map();
  for (const l of rows) {
    let a = par.get(l.hubspot_owner_id);
    if (!a) {
      a = { hubspot_owner_id: l.hubspot_owner_id, nom: l.nom, email: l.email,
        nb_leads_recus: 0, nb_reunions_calees: 0, nb_devis_envoyes: 0, nb_transactions_gagnees: 0, nb_leads_oublies: 0,
        points_delai: 0, points_reunions: 0, points_devis: 0, points_transactions: 0, malus_oublies: 0, total_points: 0,
        _pond: 0, _poids: 0, mis_a_jour_le: '' };
      par.set(l.hubspot_owner_id, a);
    }
    for (const k of ['nb_leads_recus', 'nb_reunions_calees', 'nb_devis_envoyes', 'nb_transactions_gagnees', 'nb_leads_oublies',
      'points_delai', 'points_reunions', 'points_devis', 'points_transactions', 'malus_oublies', 'total_points']) {
      a[k] += l[k] || 0;
    }
    // Délai moyen du mois : pondéré par le nombre de leads traités de chaque semaine
    if (l.moyenne_traitement_heures !== null && l.moyenne_traitement_heures !== undefined) {
      const poids = l.nb_leads_traites > 0 ? l.nb_leads_traites : 1;
      a._pond += l.moyenne_traitement_heures * poids;
      a._poids += poids;
    }
    if (l.mis_a_jour_le > a.mis_a_jour_le) a.mis_a_jour_le = l.mis_a_jour_le;
  }
  // Leads oubliés du mois : chaque lead n'est compté qu'une fois, même s'il est resté oublié plusieurs semaines
  if (liste.length) {
    try {
      const cond = liste.map(() => '(annee_iso = ? AND semaine_iso = ?)').join(' OR ');
      const r = await env.DB.prepare(
        `SELECT hubspot_owner_id, COUNT(DISTINCT lead_id) AS n FROM leads_oublies WHERE ${cond} GROUP BY hubspot_owner_id`
      ).bind(...liste.flatMap((w) => [w.annee, w.semaine])).all();
      const distincts = new Map(r.results.map((x) => [String(x.hubspot_owner_id), x.n]));
      for (const a of par.values()) a.nb_leads_oublies = distincts.get(String(a.hubspot_owner_id)) || 0;
    } catch (e) {
      // Table absente : on garde la somme des comptages hebdomadaires
    }
  }

  const lignes = [...par.values()].map(({ _pond, _poids, ...a }) => ({
    ...a,
    moyenne_traitement_heures: _poids ? _pond / _poids : null,
    nb_leads_traites: _poids,
    a_photo: Boolean(PHOTOS[String(a.email || '').toLowerCase()]),
  }));
  lignes.forEach((l) => { l.rang = 1 + lignes.filter((x) => x.total_points > l.total_points).length; });
  lignes.sort((x, y) => x.rang - y.rang);

  return {
    ...meta,
    debut: semaines[0]?.debut ?? null,
    fin: semaines[semaines.length - 1]?.fin ?? null,
    est_courante: liste.some((w) => memeSemaine(w, courante)),
    est_fige: semaines.length > 0 && semaines.every((w) => w.statut === 'définitive'),
    semaines,
    lignes,
    sdr: await lireSdr(env, liste),
  };
}

// Évolution mois par mois : total de points de chaque sales par mois
async function lireHistoriqueMensuel(env) {
  const r = await env.DB.prepare(
    `SELECT s.annee_iso, s.semaine_iso, s.total_points, a.nom
     FROM score_hebdo s JOIN ae a ON a.hubspot_owner_id = s.hubspot_owner_id`
  ).all();
  const totaux = new Map();
  for (const l of r.results) {
    const m = moisDeSemaine(l.annee_iso, l.semaine_iso);
    const cle = m.annee * 100 + m.mois + '|' + l.nom;
    const t = totaux.get(cle) || { cle: m.annee * 100 + m.mois, label: ABREV_MOIS[m.mois - 1], nom: l.nom, cumul: 0, nb_semaines: 0 };
    t.cumul += l.total_points;
    t.nb_semaines += 1;
    totaux.set(cle, t);
  }
  // score du mois = moyenne des scores hebdomadaires (même échelle que la semaine) ; cumul = somme des points du mois
  const lignes = [...totaux.values()].map((t) => ({ ...t, total_points: Math.round(t.cumul / t.nb_semaines) }));
  return { lignes: lignes.sort((a, b) => a.cle - b.cle) };
}

async function lireHistorique(env, annee) {
  const r = await env.DB.prepare(
    `SELECT s.semaine_iso, s.total_points, s.rang, s.nb_reunions_calees, s.nb_devis_envoyes,
            s.nb_transactions_gagnees, s.nb_leads_oublies, s.moyenne_traitement_heures, s.est_fige, a.nom
     FROM score_hebdo s JOIN ae a ON a.hubspot_owner_id = s.hubspot_owner_id
     WHERE s.annee_iso = ? ORDER BY s.semaine_iso, s.rang`
  ).bind(annee).all();
  return { annee, lignes: r.results };
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    // Recalcul manuel (tests et reprise de l'historique), protégé par la clé ADMIN_KEY
    // Exemple : /admin/recalculer?cle=XXX                 -> semaine en cours, non figée
    //           /admin/recalculer?cle=XXX&semaine=34&figer=1 -> semaine 34 de l'année en cours, figée
    if (url.pathname === '/admin/recalculer') {
      if (!env.ADMIN_KEY || url.searchParams.get('cle') !== env.ADMIN_KEY) {
        return new Response('Accès refusé', { status: 403 });
      }
      const courante = semaineCourante(new Date());
      const annee = Number(url.searchParams.get('annee') ?? courante.annee);
      const semaine = Number(url.searchParams.get('semaine') ?? courante.semaine);
      const figer = url.searchParams.get('figer') === '1';
      try {
        await recalculerSemaine(env, annee, semaine, figer);
        return json({ ok: true, ...(await lireSemaine(env, annee, semaine)) });
      } catch (e) {
        return json({ ok: false, erreur: String(e.message || e) });
      }
    }

    // Diagnostic : leads en phase Nouveau des sales, SANS filtre de source ni de provenance,
    // pour comprendre pourquoi un lead n'est pas compté comme oublié.
    // Exemple : /admin/diagnostic-oublies?cle=XXX&recherche=LECOQ
    if (url.pathname === '/admin/diagnostic-oublies') {
      if (!env.ADMIN_KEY || url.searchParams.get('cle') !== env.ADMIN_KEY) {
        return new Response('Accès refusé', { status: 403 });
      }
      try {
        const aes = await chargerAes(env);
        const noms = new Map(aes.map((a) => [a.id, a.nom]));
        const filtres = [
          { propertyName: 'hubspot_owner_id', operator: 'IN', values: aes.map((a) => a.id) },
          { propertyName: P.pipeline, operator: 'EQ', value: C.pipelineProspection },
          { propertyName: P.phase, operator: 'EQ', value: C.stageNouveau },
        ];
        const recherche = (url.searchParams.get('recherche') || '').toLowerCase();
        const leads = await hs.rechercherTous(env, 'leads', [filtres], [
          'hs_lead_name', 'hubspot_owner_id', P.phase, P.pipeline, P.sourcePersonnalisee, P.sourceDuLeadInbound,
          P.detailSourceInbound, P.dateAttributionProprietaire,
        ]);
        const maintenant = Date.now();
        const lignes = leads
          .map(({ id, properties: p }) => {
            const attribution = horodatage(p[P.dateAttributionProprietaire]);
            const raisons = [];
            const inter = estInterMarque(p);
            const heures = attribution ? heuresOuvrees(attribution, maintenant) : null;
            const malus = heures !== null ? malusLead(heures, inter, C.malusOubli) : 0;
            if (!estEligible(p)) {
              if (p[P.sourcePersonnalisee] !== P.valeurInbound) raisons.push('ni source Inbound, ni détail source Agremy');
              else raisons.push('provenance vide (et pas Agremy)');
            }
            if (attribution === null || Number.isNaN(attribution)) raisons.push('date d\'attribution du propriétaire vide');
            else if (malus === 0) raisons.push(inter ? 'inter-marque attribué depuis 48 h ouvrées ou moins' : 'attribué depuis 24 h ouvrées ou moins');
            return {
              id,
              nom_lead: p.hs_lead_name,
              ae: noms.get(String(p.hubspot_owner_id)),
              source_personnalisee: p[P.sourcePersonnalisee],
              provenance: p[P.sourceDuLeadInbound],
              date_attribution_proprietaire: p[P.dateAttributionProprietaire],
              detail_source_inbound: p[P.detailSourceInbound],
              inter_marque: inter,
              heures_ouvrees_depuis_attribution: heures !== null ? Math.round(heures * 10) / 10 : null,
              compte_comme_oublie: raisons.length === 0,
              malus_si_actif: raisons.length === 0 ? malus : 0,
              raisons_exclusion: raisons,
            };
          })
          .filter((l) => !recherche || String(l.nom_lead || '').toLowerCase().includes(recherche));
        return json({ ok: true, total: lignes.length, lignes: lignes.slice(0, 100) });
      } catch (e) {
        return json({ ok: false, erreur: String(e.message || e) });
      }
    }

    // Diagnostic des réunions de la semaine en cours : /admin/diagnostic-reunions?cle=XXX
    if (url.pathname === '/admin/diagnostic-reunions') {
      if (!env.ADMIN_KEY || url.searchParams.get('cle') !== env.ADMIN_KEY) {
        return new Response('Accès refusé', { status: 403 });
      }
      try {
        const { annee, semaine } = semaineCourante(new Date());
        const { debut, fin } = bornesSemaine(annee, semaine);
        const aes = await chargerAes(env);
        const details = [];
        const par = await compterReunions(env, debut, fin, aes, details);
        return json({
          ok: true,
          sales: aes.map((a) => ({ nom: a.nom, owner_id: a.id, user_id: a.userId, reunions: par.get(a.id) || 0 })),
          sdr: (await calculerSdr(env, debut, fin)).map((l) => ({ nom: l.sdr.nom, owner_id: l.sdr.id, user_id: l.sdr.userId,
            calls: l.calls, reunions: l.reunions, devis: l.devis, transactions: l.transactions })),
          reunions: details,
        });
      } catch (e) {
        return json({ ok: false, erreur: String(e.message || e) });
      }
    }

    // Reprise de l'historique : une page qui recalcule et fige, une par une, toutes les semaines clôturées
    // depuis la première semaine de config.js. Exemple : /admin/reprise?cle=XXX
    if (url.pathname === '/admin/reprise') {
      if (!env.ADMIN_KEY || url.searchParams.get('cle') !== env.ADMIN_KEY) {
        return new Response('Accès refusé', { status: 403 });
      }
      const liste = semainesCloturees(C.premiereSemaine.annee, C.premiereSemaine.semaine, new Date());
      return new Response(PAGE_REPRISE(liste), { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
    }

    // Bouton « Mettre à jour les données » : recalcule la semaine en cours (sans la figer).
    // Protection contre les clics répétés : pas de nouveau calcul si le dernier date de moins d'une minute.
    if (url.pathname === '/api/actualiser' && request.method === 'POST') {
      const { annee, semaine } = semaineCourante(new Date());
      try {
        const dernier = await env.DB.prepare(
          'SELECT MAX(mis_a_jour_le) AS m FROM score_hebdo WHERE annee_iso = ? AND semaine_iso = ?'
        ).bind(annee, semaine).first();
        const recent = dernier && dernier.m && Date.now() - Date.parse(dernier.m) < 60 * 1000;
        if (!recent) await recalculerSemaine(env, annee, semaine, false);
        return json({ ok: true, deja_a_jour: Boolean(recent), annee, semaine });
      } catch (e) {
        return json({ ok: false, erreur: String(e.message || e) });
      }
    }

    if (url.pathname === '/logo.png') return image(LOGO_PNG, 'image/png');
    if (url.pathname === '/favicon.png') return image(FAVICON_PNG, 'image/png');
    if (url.pathname === '/photo') {
      const b64 = PHOTOS[String(url.searchParams.get('email') || '').toLowerCase()];
      return b64 ? image(b64, 'image/jpeg') : new Response('Pas de photo', { status: 404 });
    }
    if (url.pathname === '/api/score/mois') {
      const courante = semaineCourante(new Date());
      return json({
        mois: listeMois(C.premiereSemaine, courante).map((m) => ({ ...m, label: NOMS_MOIS[m.mois - 1] })),
        courant: moisDeSemaine(courante.annee, courante.semaine),
      });
    }
    const mm = url.pathname.match(/^\/api\/score\/mois\/(\d{4})\/(\d{1,2})$/);
    if (mm) return json(await lireMois(env, Number(mm[1]), Number(mm[2])));
    if (url.pathname === '/api/score/historique-mensuel') return json(await lireHistoriqueMensuel(env));
    if (url.pathname === '/api/score/total') return json(await lireTotal(env));

    if (url.pathname === '/api/score/semaines') {
      const r = await env.DB.prepare(
        `SELECT annee_iso AS annee, semaine_iso AS semaine, MAX(est_fige) AS est_fige
         FROM score_hebdo GROUP BY annee_iso, semaine_iso ORDER BY annee_iso, semaine_iso`
      ).all();
      return json({ semaines: r.results, courante: semaineCourante(new Date()) });
    }

    if (url.pathname === '/') {
      return new Response(PAGE_HTML, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
    }
    if (url.pathname === '/api/score/semaine-courante') {
      const { annee, semaine } = semaineCourante(new Date());
      return json(await lireSemaine(env, annee, semaine));
    }
    const m = url.pathname.match(/^\/api\/score\/semaine\/(\d{4})\/(\d{1,2})$/);
    if (m) return json(await lireSemaine(env, Number(m[1]), Number(m[2])));
    if (url.pathname === '/api/score/historique') {
      const annee = Number(url.searchParams.get('annee') ?? semaineCourante(new Date()).annee);
      return json(await lireHistorique(env, annee));
    }
    return new Response('Introuvable', { status: 404 });
  },

  // Déclenché chaque heure le vendredi (UTC) ; ne recalcule qu'à 18h à Paris
  async scheduled(event, env, ctx) {
    const { weekday, hour } = partsParis(new Date());
    if (weekday === 'Fri' && hour === 18) {
      // À 18h le vendredi, on fige la semaine ISO de ce vendredi (celle qui se clôture maintenant)
      const { annee, semaine } = isoDeLaDate(new Date());
      ctx.waitUntil(recalculerSemaine(env, annee, semaine, true));
    }
  },
};
