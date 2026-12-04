// Paramètres de l'application « Delvoz - Ranking Leads Inbound ».
export const CONFIG = {
  // Sales classés (score et classement)
  emailsAE: [
    'valentin.rio@formoz.fr',
    'victor.sibeyre@formoz.fr',
    'flore.reutter@delvoz.fr',
    'salome.aubertin@delvoz.fr',
  ],
  // SDR : tableau d'indicateurs, sans score
  emailsSDR: [
    'margot.poupaert@delvoz.fr',
    'judith.doucet@delvoz.fr',
  ],

  // Identifiants internes HubSpot (Paramètres > Objets > Leads > Pipelines)
  pipelineProspection: 'lead-pipeline-id', // pipeline Prospection (valeur de hs_pipeline)
  stageNouveau: 'new-stage-id',           // phase Nouveau (Prospection)
  stageAttempting: 'attempting-stage-id', // phase Attempting

  proprietes: {
    pipeline: 'hs_pipeline',
    phase: 'hs_pipeline_stage',
    dateEntreeAttempting: 'hs_v2_date_entered_attempting_stage_id_745667965',
    sourcePersonnalisee: 'source_du_lead', // propriété « source personnalisée »
    valeurInbound: 'Inbound',
    sourceDuLeadInbound: 'source_du_lead_inbound', // provenance du lead
    valeurCrossMarques: 'Cross-marques',
    detailSourceInbound: 'detail_source_inbound',
    valeurAgremy: 'Agremy',
    delaiNewTentative: 'delai_entre_new_et_tentative_de_contact',
    delaiDepuisEntreeNew: 'delai_depuis_lentree_en_new_prospection',
    dateAttributionProprietaire: 'hubspot_owner_assigneddate',
    dateEntreeProposal: 'date_dentree_en_proposal_de_la_transaction_associee',
    dateFermetureGagnee: 'date_de_fermeture_de_la_transaction_gagnee_associee',
  },

  // Transactions des SDR (propriété « Qualifié par », pipeline New Business)
  transactions: {
    qualifiePar: 'qualifie_par',
    montant: 'amount',
    dateDevisEnvoye: 'hs_v2_date_entered_4839588087', // entrée en « Devis envoyé » (New Business)
    dateFermeGagne: 'hs_v2_date_entered_4839589051',  // entrée en « Fermé gagné » (New Business)
  },

  // Leads oubliés, seuils en heures ouvrées depuis l'attribution du propriétaire
  malusOubli: {
    // Même règle pour inbound, inter-marques et Agremy ; seul le palier le plus haut s'applique
    horsInterMarque: [{ heures: 48, points: -20 }, { heures: 24, points: -10 }],
    interMarque: [{ heures: 48, points: -20 }, { heures: 24, points: -10 }],
  },
  debutMalus: { annee: 2026, semaine: 50 }, // leads oubliés comptés à partir de la S50 (4 au 11 décembre)

  premiereSemaine: { annee: 2026, semaine: 37 },
};
