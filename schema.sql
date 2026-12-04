CREATE TABLE IF NOT EXISTS ae (
  hubspot_owner_id TEXT PRIMARY KEY,
  email            TEXT NOT NULL UNIQUE,
  nom              TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS score_hebdo (
  annee_iso               INTEGER NOT NULL,
  semaine_iso             INTEGER NOT NULL,
  hubspot_owner_id        TEXT    NOT NULL REFERENCES ae(hubspot_owner_id),
  moyenne_traitement_heures REAL,
  nb_leads_traites INTEGER,
  nb_leads_recus INTEGER,
  nb_reunions_calees      INTEGER NOT NULL DEFAULT 0,
  nb_devis_envoyes        INTEGER NOT NULL DEFAULT 0,
  nb_transactions_gagnees INTEGER NOT NULL DEFAULT 0,
  nb_leads_oublies        INTEGER NOT NULL DEFAULT 0,
  points_delai            INTEGER NOT NULL DEFAULT 0,
  points_reunions         INTEGER NOT NULL DEFAULT 0,
  points_devis            INTEGER NOT NULL DEFAULT 0,
  points_transactions     INTEGER NOT NULL DEFAULT 0,
  malus_oublies           INTEGER NOT NULL DEFAULT 0,
  total_points            INTEGER NOT NULL DEFAULT 0,
  rang                    INTEGER,
  est_fige                INTEGER NOT NULL DEFAULT 0,
  mis_a_jour_le           TEXT    NOT NULL,
  PRIMARY KEY (annee_iso, semaine_iso, hubspot_owner_id)
);

CREATE INDEX IF NOT EXISTS idx_score_ae ON score_hebdo (hubspot_owner_id, annee_iso, semaine_iso);

-- Leads oubliés de chaque semaine (un par ligne), pour les compter une seule fois par mois
CREATE TABLE IF NOT EXISTS leads_oublies (
  annee_iso        INTEGER NOT NULL,
  semaine_iso      INTEGER NOT NULL,
  hubspot_owner_id TEXT    NOT NULL,
  lead_id          TEXT    NOT NULL,
  PRIMARY KEY (annee_iso, semaine_iso, lead_id)
);

-- Indicateurs hebdomadaires des SDR (sans score)
CREATE TABLE IF NOT EXISTS sdr_hebdo (
  annee_iso           INTEGER NOT NULL,
  semaine_iso         INTEGER NOT NULL,
  hubspot_owner_id    TEXT    NOT NULL,
  nom                 TEXT    NOT NULL,
  email               TEXT,
  nb_calls            INTEGER NOT NULL DEFAULT 0,
  nb_reunions         INTEGER NOT NULL DEFAULT 0,
  nb_devis            INTEGER NOT NULL DEFAULT 0,
  valeur_devis        REAL    NOT NULL DEFAULT 0,
  nb_transactions     INTEGER NOT NULL DEFAULT 0,
  valeur_transactions REAL    NOT NULL DEFAULT 0,
  est_fige            INTEGER NOT NULL DEFAULT 0,
  mis_a_jour_le       TEXT    NOT NULL,
  PRIMARY KEY (annee_iso, semaine_iso, hubspot_owner_id)
);
