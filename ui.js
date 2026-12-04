export const PAGE_HTML = `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Delvoz – Ranking Leads Inbound</title>
<link rel="icon" type="image/png" href="/favicon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Ubuntu:wght@300;400;500;700&display=swap" rel="stylesheet">
<style>
  :root {
    --marine: #093332;      /* secondaire Delvoz : texte, titres */
    --corail: #00a158;      /* principale Delvoz : accents */
    --jaune: #ffd309;       /* tertiaire Delvoz : podium */
    --corail-clair: #fdeaea; /* fond des malus */
    --fond: #f8f5ee;        /* quatrième Delvoz : fond de page */
    --carte: #ffffff;
    --trait: #e6e1d4;
    --gris: #5b6b69;
  }
  * { box-sizing: border-box; }
  html { -webkit-text-size-adjust: 100%; }
  body {
    margin: 0; background: var(--fond); color: var(--marine);
    font-family: "Ubuntu", "Segoe UI", system-ui, sans-serif; font-size: 16px; line-height: 1.5;
    font-variant-numeric: tabular-nums;
  }
  button { font: inherit; color: inherit; }
  :focus-visible { outline: 3px solid var(--corail); outline-offset: 2px; border-radius: 6px; }

  .page { max-width: 1040px; margin: 0 auto; padding: 24px 24px 56px; }

  .entete { display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
  .marque { display: flex; align-items: center; gap: 14px; }
  .marque img { height: 40px; width: auto; display: block; }
  .marque span { font-size: 13px; color: var(--gris); font-weight: 500; padding-left: 14px; border-left: 1px solid var(--trait); }
  .sdr-nom { display: flex; align-items: center; gap: 10px; }
  .sdr-nom .rond { width: 32px; height: 32px; border-radius: 50%; overflow: hidden; background: var(--marine); color: #fff;
    display: grid; place-items: center; font-size: 12px; font-weight: 500; flex: none; }
  .sdr-nom .rond img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .nav { display: flex; align-items: center; gap: 4px; background: var(--carte); border: 1px solid var(--trait); border-radius: 999px; padding: 4px; }
  .nav button { border: 0; background: transparent; padding: 6px 14px; border-radius: 999px; cursor: pointer; font-weight: 500; }
  .nav button:hover:not(:disabled) { background: var(--fond); }
  .nav button:disabled { opacity: .35; cursor: default; }
  .nav .actuelle { padding: 6px 12px; font-weight: 700; min-width: 60px; text-align: center; border: 0; background: transparent; cursor: pointer; border-radius: 999px; }
  .navigation { display: grid; gap: 8px; justify-items: end; }
  .menu-mois { position: relative; }
  .menu-mois select {
    appearance: none; -webkit-appearance: none; font: inherit; font-size: 14px; font-weight: 500; color: var(--marine);
    background: var(--carte); border: 1px solid var(--trait); border-radius: 999px; padding: 6px 34px 6px 14px; cursor: pointer;
  }
  .menu-mois select:hover { border-color: var(--marine); }
  .menu-mois::after { content: ""; position: absolute; right: 14px; top: 50%; width: 7px; height: 7px; margin-top: -6px;
    border-right: 2px solid var(--gris); border-bottom: 2px solid var(--gris); transform: rotate(45deg); pointer-events: none; }
  .vues { display: flex; gap: 6px; align-items: center; }
  .bouton-total { font: inherit; font-size: 14px; font-weight: 500; color: var(--marine); background: var(--carte);
    border: 1px solid var(--trait); border-radius: 999px; padding: 6px 14px; cursor: pointer; }
  .bouton-total:hover { border-color: var(--marine); }
  .vue-total .bouton-total { background: var(--marine); border-color: var(--marine); color: #fff; }
  .vue-total .nav .actuelle { color: var(--gris); font-weight: 500; }
  .vue-mois .menu-mois select { background: var(--marine); border-color: var(--marine); color: #fff; }
  .vue-mois .menu-mois::after { border-color: #fff; }
  .vue-mois .nav .actuelle { color: var(--gris); font-weight: 500; }
  .semaines-mois { display: flex; flex-wrap: wrap; gap: 6px; margin: -6px 0 18px; }
  .semaines-mois span { font-size: 13px; background: var(--carte); border: 1px solid var(--trait); border-radius: 10px; padding: 5px 10px; }
  .semaines-mois b { font-weight: 500; }
  .semaines-mois em { font-style: normal; color: var(--gris); }
  .note { margin: 10px 0 0; font-size: 13px; color: var(--gris); }

  .titre { margin: 28px 0 20px; display: grid; grid-template-columns: 1fr auto; gap: 8px 24px; align-items: end; }
  .titre h1 { margin: 0; font-size: clamp(26px, 4vw, 40px); line-height: 1.1; font-weight: 700; letter-spacing: -0.01em; }
  .titre .periode { margin: 6px 0 0; color: var(--gris); font-size: 15px; }
  .statut { justify-self: end; text-align: right; }
  .pastille { display: inline-flex; align-items: center; gap: 8px; padding: 6px 12px; border-radius: 999px; font-size: 14px; font-weight: 500; background: var(--carte); border: 1px solid var(--trait); }
  .pastille::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: var(--corail); }
  .pastille.fige::before { background: var(--marine); }
  .maj { display: block; margin-top: 6px; font-size: 13px; color: var(--gris); }
  .actualiser { margin-top: 8px; font: inherit; font-size: 13px; font-weight: 500; color: var(--marine); background: transparent;
    border: 1px solid var(--trait); border-radius: 999px; padding: 5px 12px; cursor: pointer; }
  .actualiser:hover:not(:disabled) { border-color: var(--marine); }
  .actualiser:disabled { opacity: .6; cursor: progress; }
  .message-maj { display: block; margin-top: 4px; font-size: 12px; color: var(--gris); min-height: 1em; }

  /* Classement compact */
  .classement { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; }
  .ligne { background: var(--carte); border-radius: 14px; border: 1px solid var(--trait); }
  .ligne.premier { border-color: var(--corail); box-shadow: inset 4px 0 0 var(--jaune); }
  .resume {
    width: 100%; border: 0; background: transparent; cursor: pointer; text-align: left;
    display: grid; grid-template-columns: 28px 44px 1fr auto 20px; align-items: center; gap: 14px;
    padding: 8px 16px;
  }
  .rang { font-size: 24px; font-weight: 300; text-align: center; color: var(--gris); }
  .premier .rang { color: var(--marine); font-weight: 500; }

  /* Avatar : arc vert sous la photo du premier */
  .avatar { position: relative; width: 44px; height: 54px; }
  .avatar .rond { width: 44px; height: 44px; border-radius: 50%; overflow: hidden; background: var(--marine); color: #fff;
    display: grid; place-items: center; font-weight: 500; font-size: 15px; }
  .avatar .rond img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .avatar .arc { position: absolute; left: 7px; top: 47px; width: 30px; height: 15px; border: 5px solid var(--corail); border-bottom: 0; border-radius: 30px 30px 0 0; opacity: 0; }
  .premier .avatar .arc { opacity: 1; }
  .premier .avatar { height: 62px; }

  .nom { font-size: 17px; font-weight: 500; line-height: 1.25; }
  .total { text-align: right; white-space: nowrap; }
  .total strong { font-size: 26px; font-weight: 700; }
  .total span { font-size: 13px; color: var(--gris); margin-left: 4px; }
  .chevron { width: 10px; height: 10px; border-right: 2px solid var(--gris); border-bottom: 2px solid var(--gris); transform: rotate(45deg); margin-top: -4px; justify-self: center; transition: transform .2s; }
  .ouverte .chevron { transform: rotate(-135deg); margin-top: 4px; }

  .detail { display: none; padding: 2px 16px 14px; }
  .ligne.ouverte .detail { display: block; }
  .tuiles { display: grid; grid-template-columns: repeat(6, 1fr); gap: 6px; }
  .tuile { background: var(--fond); border-radius: 10px; padding: 8px 12px; }
  .tuile .lib { font-size: 12px; color: var(--gris); }
  .tuile .val { font-size: 17px; font-weight: 500; }
  .tuile .pts { font-size: 13px; color: var(--gris); }
  .tuile.alerte { background: var(--corail-clair); }
  .tuile.alerte .pts { color: #c0392b; font-weight: 500; }

  /* Tableaux */
  .bloc { background: var(--carte); border: 1px solid var(--trait); border-radius: 18px; padding: 20px 22px; }
  .bloc h2 { margin: 0 0 12px; font-size: 18px; font-weight: 500; }
  .tableaux { display: grid; gap: 16px; margin-top: 28px; }
  .defile { overflow-x: auto; }
  .tableaux > *, .bas > *, .bloc { min-width: 0; }
  table.donnees { width: 100%; border-collapse: collapse; font-size: 15px; min-width: 640px; }
  table.donnees th { text-align: right; font-weight: 500; font-size: 13px; color: var(--gris); padding: 0 10px 8px; white-space: nowrap; }
  table.donnees th:first-child, table.donnees td:first-child { text-align: left; padding-left: 0; }
  table.donnees td { text-align: right; padding: 9px 10px; border-top: 1px solid var(--trait); white-space: nowrap; }
  table.donnees td small { display: block; font-size: 12px; color: var(--gris); }
  table.donnees td.alerte { color: #c0392b; font-weight: 500; }
  table.donnees td.alerte small { color: #c0392b; font-weight: 400; }
  .equipe { display: grid; grid-template-columns: repeat(6, 1fr); gap: 8px; }
  .equipe div { background: var(--fond); border-radius: 12px; padding: 12px 14px; }
  .equipe span { display: block; font-size: 13px; color: var(--gris); }
  .equipe strong { font-size: 22px; font-weight: 700; }
  .equipe .alerte { background: var(--corail-clair); }

  .bas { display: grid; grid-template-columns: 1.5fr 1fr; gap: 16px; margin-top: 16px; }
  .aide { margin: 0; color: var(--gris); font-size: 14px; }
  .bareme { width: 100%; border-collapse: collapse; font-size: 14px; }
  .bareme td { padding: 7px 0; border-top: 1px solid var(--trait); vertical-align: top; }
  .bareme tr:first-child td { border-top: 0; }
  .bareme td:last-child { text-align: right; color: var(--gris); padding-left: 16px; white-space: nowrap; }
  #courbe svg { width: 100%; height: auto; display: block; }
  .sous-titre { margin: 22px 0 8px; font-size: 15px; font-weight: 500; }
  table.donnees.cumul { min-width: 0; font-size: 14px; }
  table.donnees.cumul td:last-child { font-weight: 700; }
  .courbe-legende { display: flex; flex-wrap: wrap; gap: 6px 16px; margin-top: 10px; font-size: 13px; color: var(--gris); }
  .courbe-legende i { width: 14px; height: 3px; border-radius: 2px; display: inline-block; margin-right: 6px; vertical-align: middle; }

  .vide { background: var(--carte); border: 1px dashed var(--trait); border-radius: 14px; padding: 32px 24px; text-align: center; color: var(--gris); }

  @media (max-width: 820px) {
    .page { padding: 16px 14px 40px; }
    .titre { grid-template-columns: 1fr; margin: 20px 0 14px; }
    .statut { justify-self: start; text-align: left; }
    .navigation { justify-items: start; width: 100%; }
    .resume { grid-template-columns: 22px 40px 1fr auto 16px; gap: 10px; padding: 6px 12px; }
    .avatar, .avatar .rond { width: 40px; }
    .avatar .rond { height: 40px; }
    .avatar { height: 48px; }
    .premier .avatar { height: 56px; }
    .avatar .arc { left: 6px; top: 43px; width: 28px; height: 14px; }
    .rang { font-size: 20px; }
    .nom { font-size: 15px; }
    .total strong { font-size: 22px; }
    .tuiles, .equipe { grid-template-columns: repeat(2, 1fr); }
    @media (min-width: 560px) { .tuiles, .equipe { grid-template-columns: repeat(3, 1fr); } }
    .bas { grid-template-columns: 1fr; }
    .bloc { padding: 16px; }
  }
  @media (prefers-reduced-motion: reduce) { .chevron { transition: none; } }
</style>
</head>
<body>
<div class="page">
  <header class="entete">
    <div class="marque"><img src="/logo.png" alt="Delvoz"><span>Ranking leads inbound</span></div>
    <div class="navigation">
      <nav class="nav" aria-label="Choisir la semaine">
        <button id="prec" aria-label="Semaine précédente">‹</button>
        <button class="actuelle" id="etiquette" title="Revenir à la vue semaine">…</button>
        <button id="suiv" aria-label="Semaine suivante">›</button>
      </nav>
      <div class="vues">
        <div class="menu-mois"><select id="menu-mois" aria-label="Choisir le mois"><option value="">Mois</option></select></div>
        <button type="button" class="bouton-total" id="bouton-total" aria-pressed="false">Total</button>
      </div>
    </div>
  </header>

  <section class="titre">
    <div>
      <h1 id="h1">Classement des sales</h1>
      <p class="periode" id="periode"></p>
    </div>
    <div class="statut">
      <span class="pastille" id="pastille"></span>
      <span class="maj" id="maj"></span>
      <button type="button" class="actualiser" id="actualiser">Mettre à jour la data</button>
      <span class="message-maj" id="message-maj" aria-live="polite"></span>
    </div>
  </section>

  <div class="semaines-mois" id="semaines-mois" hidden></div>

  <ol class="classement" id="classement" aria-live="polite"></ol>

  <div class="tableaux" id="tableaux">
    <section class="bloc">
      <h2>Détail par sales</h2>
      <div class="defile">
        <table class="donnees">
          <thead><tr>
            <th scope="col">Sales</th>
            <th scope="col">Leads reçus</th>
            <th scope="col">Délai moyen de traitement</th>
            <th scope="col">Réunions créées</th>
            <th scope="col">Devis envoyés</th>
            <th scope="col">Transactions gagnées</th>
            <th scope="col">Leads oubliés</th>
          </tr></thead>
          <tbody id="detail-ae"></tbody>
        </table>
      </div>
    </section>
    <section class="bloc" id="bloc-sdr">
      <h2>Indicateurs SDR</h2>
      <div class="defile">
        <table class="donnees">
          <thead><tr>
            <th scope="col">SDR</th>
            <th scope="col">Calls</th>
            <th scope="col">Réunions créées</th>
            <th scope="col">Devis envoyés</th>
            <th scope="col">Valeur devis</th>
            <th scope="col">Transactions gagnées</th>
            <th scope="col">Valeur transactions</th>
          </tr></thead>
          <tbody id="detail-sdr"></tbody>
        </table>
      </div>
      <p class="note">Sans score. Devis et transactions : transactions dont la SDR est « Qualifié par ». Réunions : créées par la SDR dans la période.</p>
    </section>
    <section class="bloc">
      <h2 id="titre-total">Total de la semaine</h2>
      <div class="equipe" id="equipe"></div>
    </section>
  </div>

  <div class="bas">
    <section class="bloc">
      <h2 id="titre-courbe">Évolution du score</h2>
      <div id="courbe"></div>
    </section>
    <section class="bloc">
      <h2>Comment sont calculés les points</h2>
      <table class="bareme">
        <tr><td>Délai moyen de prise de contact</td><td>moins de 2 h : 25<br>moins de 4 h : 20<br>moins de 6 h : 15</td></tr>
        <tr><td>Réunions créées, du 1er au 4e</td><td>20 / 15 / 10 / 0</td></tr>
        <tr><td>Devis envoyés, du 1er au 4e</td><td>25 / 20 / 15 / 10</td></tr>
        <tr><td>Transactions gagnées, du 1er au 4e</td><td>30 / 25 / 20 / 15</td></tr>
        <tr><td>Lead non traité, hors inter-marque et Agremy (à partir de la S50)</td><td>plus de 24 h : −10<br>plus de 48 h : −20</td></tr>
        <tr><td>Lead inter-marque non traité (à partir de la S50)</td><td>plus de 48 h : −10</td></tr>
      </table>
      <p class="aide" style="margin-top:12px">Leads inbound avec une provenance renseignée, inter-marques compris, plus les leads Agremy. Le malus est compté depuis l'attribution du propriétaire et se répète chaque semaine tant que le lead n'est pas traité. Le délai est compté en heures ouvrées : du lundi au vendredi, de 9 h à 12 h et de 14 h à 18 h, hors jours fériés. La semaine se clôture le vendredi à 18 h. À zéro réunion, devis ou transaction, aucun point n'est attribué.</p>
    </section>
  </div>
</div>

<script>
const MAX = 100; // 25 + 20 + 25 + 30
const TRACES = ['#093332', '#00a158', '#d9a900', '#6f8f8c'];
const fmtEuro = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
let semaines = [], courante = null, index = -1, historique = [];
let vue = 'semaine', moisListe = [], moisActif = null, historiqueMensuel = [];
const fmtCourt = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', timeZone: 'Europe/Paris' });

const fmtJour = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Europe/Paris' });
const fmtHeure = new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris' });
const fmtMaj = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Paris' });

function joliNom(n) {
  return String(n || '').toLowerCase().replace(/(^|[\\s-])([a-zà-öø-ÿ])/g, (m, a, b) => a + b.toUpperCase());
}
function initiales(n) {
  return joliNom(n).split(/[\\s-]+/).filter(Boolean).map((p) => p[0]).slice(0, 2).join('');
}
function delai(h) {
  if (h === null || h === undefined) return '–';
  if (h < 1) return Math.max(1, Math.round(h * 60)) + ' min';
  let hh = Math.floor(h), mm = Math.round((h - hh) * 60);
  if (mm === 60) { hh += 1; mm = 0; }
  return hh + ' h ' + String(mm).padStart(2, '0');
}
function pts(n) { return (n > 0 ? '+' : '') + n + ' pt' + (Math.abs(n) > 1 ? 's' : ''); }
function el(tag, attrs = {}, enfants = []) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') e.className = v; else if (k === 'text') e.textContent = v; else e.setAttribute(k, v);
  }
  for (const c of [].concat(enfants)) if (c) e.appendChild(c);
  return e;
}

function avatar(l) {
  const rond = el('div', { class: 'rond' });
  if (l.a_photo) {
    const img = el('img', { src: '/photo?email=' + encodeURIComponent(l.email), alt: '' });
    img.onerror = () => { rond.textContent = initiales(l.nom); };
    rond.appendChild(img);
  } else {
    rond.textContent = initiales(l.nom);
  }
  return el('div', { class: 'avatar', 'aria-hidden': 'true' }, [rond, el('div', { class: 'arc' })]);
}

function tuile(lib, val, points, alerte) {
  return el('div', { class: 'tuile' + (alerte ? ' alerte' : '') }, [
    el('div', { class: 'lib', text: lib }), el('div', { class: 'val', text: val }),
    el('div', { class: 'pts', text: points === null ? 'sans points' : pts(points) }),
  ]);
}

function rendreClassement(d) {
  const ol = document.getElementById('classement');
  ol.innerHTML = '';
  document.getElementById('tableaux').style.display = d.lignes.length ? '' : 'none';
  if (!d.lignes.length) {
    ol.appendChild(el('li', { class: 'vide', text: d.vue === 'mois'
      ? 'Aucune semaine de ce mois n’est encore calculée. Le classement apparaîtra après la première clôture du vendredi à 18 h.'
      : 'Le classement de cette semaine sera calculé à la clôture, vendredi à 18 h.' }));
    return;
  }
  d.lignes.forEach((l) => {
    const resume = el('button', { class: 'resume', 'aria-expanded': 'false' }, [
      el('div', { class: 'rang', text: String(l.rang) }),
      avatar(l),
      el('div', { class: 'nom', text: joliNom(l.nom) }),
      el('div', { class: 'total' }, [el('strong', { text: String(l.total_points) }), el('span', { text: 'pts' })]),
      el('div', { class: 'chevron', 'aria-hidden': 'true' }),
    ]);
    const detail = el('div', { class: 'detail' }, [el('div', { class: 'tuiles' }, [
      tuile('Leads reçus', l.nb_leads_recus === null || l.nb_leads_recus === undefined ? '–' : String(l.nb_leads_recus), null),
      tuile('Délai moyen de traitement', delai(l.moyenne_traitement_heures), l.points_delai),
      tuile('Réunions créées', String(l.nb_reunions_calees), l.points_reunions),
      tuile('Devis envoyés', String(l.nb_devis_envoyes), l.points_devis),
      tuile('Transactions gagnées', String(l.nb_transactions_gagnees), l.points_transactions),
      tuile('Leads oubliés', String(l.nb_leads_oublies), l.malus_oublies, l.nb_leads_oublies > 0),
    ])]);
    const li = el('li', { class: 'ligne' + (l.rang === 1 ? ' premier' : '') }, [resume, detail]);
    resume.addEventListener('click', () => {
      const ouvert = li.classList.toggle('ouverte');
      resume.setAttribute('aria-expanded', String(ouvert));
    });
    ol.appendChild(li);
  });
}

function cellule(valeur, points, alerte) {
  const td = el('td', { class: alerte ? 'alerte' : '' });
  td.appendChild(document.createTextNode(valeur));
  td.appendChild(el('small', { text: pts(points) }));
  return td;
}

function rendreTableaux(d) {
  const corps = document.getElementById('detail-ae');
  corps.innerHTML = '';
  d.lignes.forEach((l) => {
    corps.appendChild(el('tr', {}, [
      el('td', { text: joliNom(l.nom) }),
      el('td', { text: l.nb_leads_recus === null || l.nb_leads_recus === undefined ? '–' : String(l.nb_leads_recus) }),
      cellule(delai(l.moyenne_traitement_heures), l.points_delai),
      cellule(String(l.nb_reunions_calees), l.points_reunions),
      cellule(String(l.nb_devis_envoyes), l.points_devis),
      cellule(String(l.nb_transactions_gagnees), l.points_transactions),
      cellule(String(l.nb_leads_oublies), l.malus_oublies, l.nb_leads_oublies > 0),
    ]));
  });

  // Délai moyen de l'équipe : pondéré par le nombre de leads traités quand il est connu
  const avecDelai = d.lignes.filter((l) => l.moyenne_traitement_heures !== null && l.moyenne_traitement_heures !== undefined);
  let moyenne = null;
  if (avecDelai.length) {
    if (avecDelai.every((l) => l.nb_leads_traites > 0)) {
      const n = avecDelai.reduce((s, l) => s + l.nb_leads_traites, 0);
      moyenne = avecDelai.reduce((s, l) => s + l.moyenne_traitement_heures * l.nb_leads_traites, 0) / n;
    } else {
      moyenne = avecDelai.reduce((s, l) => s + l.moyenne_traitement_heures, 0) / avecDelai.length;
    }
  }
  const somme = (k) => d.lignes.reduce((s, l) => s + (l[k] || 0), 0);
  const oublies = somme('nb_leads_oublies');
  const equipe = document.getElementById('equipe');
  equipe.innerHTML = '';
  [
    ['Leads reçus', String(somme('nb_leads_recus'))],
    ['Délai moyen de traitement', delai(moyenne)],
    ['Réunions créées', String(somme('nb_reunions_calees'))],
    ['Devis envoyés', String(somme('nb_devis_envoyes'))],
    ['Transactions gagnées', String(somme('nb_transactions_gagnees'))],
    ['Leads oubliés', String(oublies), oublies > 0],
  ].forEach(([lib, val, alerte]) => {
    equipe.appendChild(el('div', { class: alerte ? 'alerte' : '' }, [el('span', { text: lib }), el('strong', { text: val })]));
  });
}

function rendreSdr(d) {
  const corps = document.getElementById('detail-sdr');
  corps.innerHTML = '';
  const lignes = d.sdr || [];
  document.getElementById('bloc-sdr').style.display = lignes.length ? '' : 'none';
  lignes.forEach((l) => {
    const rond = el('span', { class: 'rond' });
    if (l.a_photo) {
      const img = el('img', { src: '/photo?email=' + encodeURIComponent(l.email), alt: '' });
      img.onerror = () => { rond.textContent = initiales(l.nom); };
      rond.appendChild(img);
    } else rond.textContent = initiales(l.nom);
    const nom = el('td');
    nom.appendChild(el('div', { class: 'sdr-nom' }, [rond, el('span', { text: joliNom(l.nom) })]));
    corps.appendChild(el('tr', {}, [
      nom,
      el('td', { text: String(l.nb_calls) }),
      el('td', { text: String(l.nb_reunions) }),
      el('td', { text: String(l.nb_devis) }),
      el('td', { text: fmtEuro.format(l.valeur_devis || 0) }),
      el('td', { text: String(l.nb_transactions) }),
      el('td', { text: fmtEuro.format(l.valeur_transactions || 0) }),
    ]));
  });
}

function rendreEntete(d) {
  const mensuel = d.vue === 'mois';
  const total = d.vue === 'total';
  document.body.classList.toggle('vue-mois', mensuel);
  document.body.classList.toggle('vue-total', total);
  document.getElementById('bouton-total').setAttribute('aria-pressed', String(total));
  const s = semaines[index];
  document.getElementById('etiquette').textContent = s ? 'S' + s.semaine : '…';
  document.getElementById('titre-total').textContent = total ? 'Total depuis le début' : (mensuel ? 'Total du mois' : 'Total de la semaine');
  document.getElementById('menu-mois').value = mensuel && moisActif ? moisActif.annee + '-' + moisActif.mois : '';
  const zoneSemaines = document.getElementById('semaines-mois');
  zoneSemaines.innerHTML = '';
  zoneSemaines.hidden = !mensuel;
  if (total) {
    document.getElementById('h1').textContent = 'Classement total';
    const premiere = d.semaines[0], derniere = d.semaines[d.semaines.length - 1];
    document.getElementById('periode').textContent = premiere
      ? 'Depuis le ' + fmtJour.format(premiere.debut) + ' à ' + fmtHeure.format(premiere.debut) + ', de S' + premiere.semaine + ' à S' + derniere.semaine
      : '';
    const p = document.getElementById('pastille');
    p.className = 'pastille';
    p.textContent = 'Cumul depuis le début';
    const majs = d.lignes.map((l) => l.mis_a_jour_le).filter(Boolean).sort();
    document.getElementById('maj').textContent = majs.length ? 'Mis à jour le ' + fmtMaj.format(new Date(majs[majs.length - 1])) : '';
    return;
  }
  if (mensuel) {
    document.getElementById('h1').textContent = 'Classement ' + (/^[aeiouyéè]/i.test(d.label) ? 'd’' : 'de ') + d.label;
    document.getElementById('periode').textContent = d.semaines.length ? '' : 'Aucune semaine dans l’historique pour ce mois.';
    d.semaines.forEach((w) => {
      const puce = el('span');
      puce.appendChild(el('b', { text: 'S' + w.semaine + ' ' }));
      puce.appendChild(document.createTextNode('du ' + fmtCourt.format(w.debut) + ' au ' + fmtCourt.format(w.fin) + ' '));
      if (w.statut !== 'définitive') puce.appendChild(el('em', { text: '(' + w.statut + ')' }));
      zoneSemaines.appendChild(puce);
    });
    const p = document.getElementById('pastille');
    p.className = d.est_fige ? 'pastille fige' : 'pastille';
    p.textContent = d.est_fige ? 'Mois clôturé' : (d.est_courante ? 'Mois en cours' : 'Provisoire');
    const majs = d.lignes.map((l) => l.mis_a_jour_le).filter(Boolean).sort();
    document.getElementById('maj').textContent = majs.length ? 'Mis à jour le ' + fmtMaj.format(new Date(majs[majs.length - 1])) : '';
    document.getElementById('prec').disabled = semaines.length === 0;
    document.getElementById('suiv').disabled = semaines.length === 0;
    return;
  }
  document.getElementById('h1').textContent = 'Classement de la semaine ' + d.semaine;
  document.getElementById('periode').textContent =
    'Du ' + fmtJour.format(d.debut) + ' à ' + fmtHeure.format(d.debut) +
    ' au ' + fmtJour.format(d.fin) + ' à ' + fmtHeure.format(d.fin);
  const p = document.getElementById('pastille');
  if (d.est_fige) {
    p.className = 'pastille fige';
    p.textContent = 'Classement définitif';
  } else if (d.est_courante) {
    p.className = 'pastille';
    const reste = Math.max(0, d.fin - Date.now());
    const j = Math.floor(reste / 864e5), h = Math.floor(reste % 864e5 / 36e5);
    p.textContent = 'En cours, clôture dans ' + (j > 0 ? j + ' j ' : '') + h + ' h';
  } else {
    p.className = 'pastille';
    p.textContent = 'Provisoire';
  }
  const maj = d.lignes[0] && d.lignes[0].mis_a_jour_le;
  document.getElementById('maj').textContent = maj ? 'Mis à jour le ' + fmtMaj.format(new Date(maj)) : '';
  document.getElementById('prec').disabled = index <= 0;
  document.getElementById('suiv').disabled = index >= semaines.length - 1;
}

function rendreCourbe() {
  const zone = document.getElementById('courbe');
  zone.innerHTML = '';
  // Séries normalisées : { cle, label, nom, total_points }
  document.getElementById('titre-courbe').textContent =
    vue === 'total' ? 'Évolution du score (cumulatif, mois par mois)' : 'Évolution du score';
  let donnees;
  if (vue === 'mois') {
    donnees = historiqueMensuel;
  } else if (vue === 'total') {
    // Cumul : chaque mois ajoute ses points à ceux des mois précédents
    const courant = new Map();
    donnees = [...historiqueMensuel].sort((a, b) => a.cle - b.cle).map((h) => {
      const v = (courant.get(h.nom) || 0) + h.cumul;
      courant.set(h.nom, v);
      return { cle: h.cle, label: h.label, nom: h.nom, total_points: v };
    });
  } else {
    donnees = historique.map((h) => ({ cle: h.semaine_iso, label: 'S' + h.semaine_iso, nom: h.nom, total_points: h.total_points }));
  }
  const cles = [...new Set(donnees.map((h) => h.cle))].sort((a, b) => a - b);
  const libelles = new Map(donnees.map((h) => [h.cle, h.label]));
  if (cles.length < 2) {
    zone.appendChild(el('p', { class: 'aide', text: vue !== 'semaine'
      ? 'La courbe apparaîtra dès que deux mois seront calculés.'
      : 'La courbe apparaîtra dès que deux semaines seront clôturées.' }));
    return;
  }
  const parAe = new Map();
  donnees.forEach((h) => {
    if (!parAe.has(h.nom)) parAe.set(h.nom, new Map());
    parAe.get(h.nom).set(h.cle, h.total_points);
  });
  const W = 560, H = 220, g = 38, d = 12, haut = 12, bas = 28;
  const valeurs = donnees.map((h) => h.total_points);
  const pas = vue === 'total' ? 100 : 25;
  const min = Math.min(0, Math.floor(Math.min(...valeurs) / pas) * pas);
  const max = Math.max(MAX, Math.ceil(Math.max(...valeurs) / pas) * pas);
  const x = (i) => g + i * (W - g - d) / (cles.length - 1);
  const y = (v) => haut + (max - v) * (H - haut - bas) / (max - min);
  let svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Évolution du score">';
  const graduation = (max - min) / 4;
  for (let k = 0; k <= 4; k++) {
    const v = Math.round(min + k * graduation);
    svg += '<line x1="' + g + '" x2="' + (W - d) + '" y1="' + y(v) + '" y2="' + y(v) + '" stroke="#e6e1d4"/>' +
      '<text x="' + (g - 8) + '" y="' + (y(v) + 4) + '" font-size="11" text-anchor="end" fill="#5b6b69">' + v + '</text>';
  }
  cles.forEach((c, i) => {
    svg += '<text x="' + x(i) + '" y="' + (H - 8) + '" font-size="11" text-anchor="middle" fill="#5b6b69">' + libelles.get(c) + '</text>';
  });
  const legende = el('div', { class: 'courbe-legende' });
  [...parAe.entries()].forEach(([nom, scores], k) => {
    const c = TRACES[k % TRACES.length];
    const points = cles.map((cl, i) => scores.has(cl) ? x(i) + ',' + y(scores.get(cl)) : null).filter(Boolean);
    svg += '<polyline fill="none" stroke="' + c + '" stroke-width="2.5" stroke-linejoin="round" points="' + points.join(' ') + '"/>';
    points.forEach((pt) => { const [px, py] = pt.split(','); svg += '<circle cx="' + px + '" cy="' + py + '" r="3.5" fill="' + c + '"/>'; });
    const item = el('span');
    item.appendChild(el('i', { style: 'background:' + c }));
    item.appendChild(document.createTextNode(joliNom(nom)));
    legende.appendChild(item);
  });
  zone.innerHTML = svg + '</svg>';
  zone.appendChild(legende);
}

async function charger(i) {
  index = i;
  vue = 'semaine';
  const s = semaines[i];
  const d = await (await fetch('/api/score/semaine/' + s.annee + '/' + s.semaine)).json();
  rendreEntete(d);
  rendreClassement(d);
  rendreTableaux(d);
  rendreSdr(d);
  rendreCourbe();
}

async function chargerTotal() {
  vue = 'total';
  moisActif = null;
  const d = await (await fetch('/api/score/total')).json();
  rendreEntete(d);
  rendreClassement(d);
  rendreTableaux(d);
  rendreSdr(d);
  rendreCourbe();
}

async function chargerMois(m) {
  vue = 'mois';
  moisActif = m;
  const d = await (await fetch('/api/score/mois/' + m.annee + '/' + m.mois)).json();
  rendreEntete(d);
  rendreClassement(d);
  rendreTableaux(d);
  rendreSdr(d);
  rendreCourbe();
}

function rendreMenuMois() {
  const menu = document.getElementById('menu-mois');
  moisListe.forEach((m) => {
    menu.appendChild(el('option', { value: m.annee + '-' + m.mois, text: m.label.charAt(0).toUpperCase() + m.label.slice(1) + ' ' + m.annee }));
  });
  menu.addEventListener('change', () => {
    const m = moisListe.find((x) => x.annee + '-' + x.mois === menu.value);
    if (m) chargerMois(m); else charger(index);
  });
}

async function demarrer() {
  const r = await (await fetch('/api/score/semaines')).json();
  courante = r.courante;
  semaines = r.semaines.slice();
  const avecDonnees = semaines.some((s) => s.annee === courante.annee && s.semaine === courante.semaine);
  if (!avecDonnees) semaines.push({ annee: courante.annee, semaine: courante.semaine, est_fige: 0 });
  // Par défaut : la semaine en cours si elle est calculée, sinon la dernière semaine calculée
  const i = !avecDonnees && semaines.length > 1 ? semaines.length - 2 : semaines.length - 1;
  const [h, hm, lm] = await Promise.all([
    fetch('/api/score/historique?annee=' + courante.annee).then((r) => r.json()),
    fetch('/api/score/historique-mensuel').then((r) => r.json()),
    fetch('/api/score/mois').then((r) => r.json()),
  ]);
  historique = h.lignes || [];
  historiqueMensuel = hm.lignes || [];
  moisListe = lm.mois || [];
  rendreMenuMois();
  await charger(i);
}

// Met à jour la semaine en cours depuis HubSpot, puis recharge la vue affichée
async function actualiser() {
  const bouton = document.getElementById('actualiser');
  const message = document.getElementById('message-maj');
  bouton.disabled = true;
  bouton.textContent = 'Mise à jour en cours…';
  message.textContent = 'Lecture des données HubSpot, cela peut prendre quelques secondes.';
  try {
    const r = await (await fetch('/api/actualiser', { method: 'POST' })).json();
    if (!r.ok) throw new Error(r.erreur);
    const [ls, h, hm] = await Promise.all([
      fetch('/api/score/semaines').then((x) => x.json()),
      fetch('/api/score/historique?annee=' + courante.annee).then((x) => x.json()),
      fetch('/api/score/historique-mensuel').then((x) => x.json()),
    ]);
    semaines = ls.semaines.slice();
    historique = h.lignes || [];
    historiqueMensuel = hm.lignes || [];
    const iCourante = semaines.findIndex((s) => s.annee === r.annee && s.semaine === r.semaine);
    if (vue === 'mois' && moisActif) await chargerMois(moisActif);
    else if (vue === 'total') await chargerTotal();
    else await charger(iCourante >= 0 ? iCourante : semaines.length - 1);
    message.textContent = r.deja_a_jour ? 'Les données venaient déjà d’être mises à jour.' : 'Données mises à jour.';
  } catch (e) {
    message.textContent = 'La mise à jour a échoué. Réessayez dans un instant.';
  } finally {
    bouton.disabled = false;
    bouton.textContent = 'Mettre à jour la data';
  }
}
document.getElementById('actualiser').addEventListener('click', actualiser);

document.getElementById('prec').addEventListener('click', () => {
  if (vue !== 'semaine') charger(index); else if (index > 0) charger(index - 1);
});
document.getElementById('suiv').addEventListener('click', () => {
  if (vue !== 'semaine') charger(index); else if (index < semaines.length - 1) charger(index + 1);
});
document.getElementById('etiquette').addEventListener('click', () => { if (vue !== 'semaine') charger(index); });
document.getElementById('bouton-total').addEventListener('click', () => { if (vue === 'total') charger(index); else chargerTotal(); });
demarrer().catch(() => {
  const ol = document.getElementById('classement');
  ol.innerHTML = '';
  ol.appendChild(el('li', { class: 'vide', text: 'Le classement ne peut pas être chargé. Rechargez la page dans quelques instants.' }));
});
</script>
</body>
</html>`;
