# Delvoz - Ranking Leads Inbound

Application Cloudflare Workers (base D1) : classement hebdomadaire des 4 sales sur les leads inbound, et indicateurs des 2 SDR (sans score). Recalcul et figeage automatiques chaque vendredi à 18h (Paris), bouton « Mettre à jour la data » pour la semaine en cours.

## Mise en route

1. Base D1 `delvoz-ranking-leads-inbound` créée, tables initialisées avec `schema.sql`, identifiant de la base reporté dans `wrangler.toml` (`database_id`).
2. Secrets du Worker (Settings > Variables and Secrets, type Secret) :
   - `HUBSPOT_TOKEN` : clé de service HubSpot, en lecture sur leads, owners, contacts, meetings, calls et deals
   - `ADMIN_KEY` : longue chaîne aléatoire
3. Reprise de l'historique : `https://<worker>/admin/reprise?cle=<ADMIN_KEY>` (semaines clôturées depuis la S37).
4. Recalcul manuel d'une semaine : `/admin/recalculer?cle=<ADMIN_KEY>&semaine=50&figer=1`.
5. Diagnostics : `/admin/diagnostic-oublies?cle=…&recherche=NOM` et `/admin/diagnostic-reunions?cle=…`.

## Semaine, mois, total

Semaine : du vendredi 18h au vendredi suivant 18h (Paris). Mois : semaines dont le vendredi de clôture tombe dans le mois. Total : depuis la S37 (vendredi 4 septembre 2026, 18h).

## Périmètre des leads

Pipeline Prospection, propriétaire = un des 4 sales, et :
- source `Inbound` avec une provenance (`source_du_lead_inbound`) renseignée, inter-marques compris ;
- ou `detail_source_inbound` = `Agremy` (quelles que soient la source et la provenance).

Les leads inbound sans provenance sont exclus.

## Barème des sales

- Délai moyen de prise de contact, en heures ouvrées : moins de 2 h = 25, moins de 4 h = 20, moins de 6 h = 15.
- Réunions créées dans la semaine (classement) : 20 / 15 / 10 / 0.
- Devis envoyés : 25 / 20 / 15 / 10.
- Transactions gagnées : 30 / 25 / 20 / 15.
- Une valeur de 0 donne toujours 0 point. Égalité : même rang, mêmes points.
- Malus lead non traité, en heures ouvrées depuis l'attribution du propriétaire, répété chaque semaine tant que le lead n'est pas traité, à partir de la S50 :
  - hors inter-marque et Agremy : plus de 24 h = −10, plus de 48 h = −20 (seul le palier le plus haut s'applique) ;
  - inter-marque : plus de 48 h = −10.

Réunions des sales : créées par le sales (`hs_created_by`) dans la semaine, associées à un contact lui-même associé à un lead du périmètre, et créées après ce lead.

## Indicateurs SDR (table `sdr_hebdo`)

- Calls : appels dont la SDR est propriétaire (`hubspot_owner_id`), `hs_timestamp` dans la période.
- Réunions : réunions créées par la SDR (`hs_created_by`), `hs_createdate` dans la période.
- Devis envoyés et transactions gagnées : transactions dont `qualifie_par` = la SDR, entrées en « Devis envoyé » ou « Fermé gagné » dans la période ; nombre et somme des montants.

## Heures ouvrées

Du lundi au vendredi, 9h-12h et 14h-18h (Paris), hors jours fériés français. Voir `horaires.js`.
