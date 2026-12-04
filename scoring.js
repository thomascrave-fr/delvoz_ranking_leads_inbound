// Règles de calcul du score. Fonctions pures : aucune lecture HubSpot ni base ici.
// Barèmes pour 4 sales (1er au 4e). Un compteur à 0 donne toujours 0 point.
export const BAREMES = {
  reunions: [20, 15, 10, 0],
  devis: [25, 20, 15, 10],
  transactions: [30, 25, 20, 15],
};

// Malus d'un lead oublié selon les heures ouvrées écoulées depuis l'attribution (palier le plus haut uniquement)
export function malusLead(heures, interMarque, paliers) {
  const liste = interMarque ? paliers.interMarque : paliers.horsInterMarque;
  for (const p of liste) if (heures > p.heures) return p.points;
  return 0;
}

export function pointsDelai(heures) {
  if (heures < 2) return 25;
  if (heures < 4) return 20;
  if (heures < 6) return 15;
  return 0;
}

// Classement : égalités => même rang et mêmes points ; valeur nulle => 0 point (hypothèse à valider)
export function classer(compteurs, bareme) {
  const tri = [...compteurs.entries()].sort((a, b) => b[1] - a[1]);
  const res = new Map();
  let rang = 0;
  let precedent = null;
  tri.forEach(([owner, valeur], i) => {
    if (valeur !== precedent) {
      rang = i + 1;
      precedent = valeur;
    }
    const points = valeur > 0 ? bareme[Math.min(rang - 1, bareme.length - 1)] : 0;
    res.set(owner, { valeur, rang, points });
  });
  return res;
}

// leads : [{ owner, delaiHeures (ou null), devis (bool), transaction (bool), oublie (bool) }]
// reunionsParAe : Map(owner -> nombre de réunions)
export function calculerSemaine({ aes, leads, reunionsParAe, malusActif = true }) {
  const compter = (predicat) =>
    new Map(aes.map((ae) => [ae, leads.filter((l) => l.owner === ae && predicat(l)).length]));

  const reunions = new Map(aes.map((ae) => [ae, reunionsParAe.get(ae) ?? 0]));
  const devis = compter((l) => l.devis);
  const transactions = compter((l) => l.transaction);
  const oublies = compter((l) => l.oublie);
  const malusParAe = new Map(aes.map((ae) => [ae, leads.filter((l) => l.owner === ae && l.oublie)
    .reduce((s, l) => s + (l.malus || 0), 0)]));
  const recus = compter((l) => l.recu); // indicateur seul, sans points

  const rReunions = classer(reunions, BAREMES.reunions);
  const rDevis = classer(devis, BAREMES.devis);
  const rTransactions = classer(transactions, BAREMES.transactions);

  const lignes = aes.map((ae) => {
    const delais = leads.filter((l) => l.owner === ae && l.delaiHeures !== null);
    const moyenne = delais.length ? delais.reduce((s, l) => s + l.delaiHeures, 0) / delais.length : null;
    // Points sur la moyenne des délais de la semaine ; aucun lead traité => 0 point
    const pDelai = moyenne === null ? 0 : pointsDelai(moyenne);
    // Avant la semaine de démarrage du malus, les leads oubliés sont comptés mais ne coûtent aucun point
    const malus = malusActif ? malusParAe.get(ae) : 0;
    const points = {
      delai: pDelai,
      reunions: rReunions.get(ae).points,
      devis: rDevis.get(ae).points,
      transactions: rTransactions.get(ae).points,
      malus,
    };
    const total = Object.values(points).reduce((s, v) => s + v, 0);
    return {
      owner: ae,
      moyenne,
      traites: delais.length,
      reunions: reunions.get(ae),
      devis: devis.get(ae),
      transactions: transactions.get(ae),
      oublies: oublies.get(ae),
      recus: recus.get(ae),
      points,
      total,
    };
  });

  const rangGeneral = classer(new Map(lignes.map((l) => [l.owner, l.total])), []);
  lignes.forEach((l) => (l.rang = rangGeneral.get(l.owner).rang));
  lignes.sort((a, b) => a.rang - b.rang);
  return { lignes };
}
