const BASE = 'https://api.hubapi.com';

const pause = (ms) => new Promise((ok) => setTimeout(ok, ms));

// En cas de limite de débit HubSpot (429, environ 5 recherches par seconde), on attend et on réessaie
export async function api(env, method, chemin, corps) {
  for (let essai = 0; ; essai++) {
    const r = await fetch(BASE + chemin, {
      method,
      headers: { Authorization: `Bearer ${env.HUBSPOT_TOKEN}`, 'Content-Type': 'application/json' },
      body: corps ? JSON.stringify(corps) : undefined,
    });
    if (r.status === 429 && essai < 6) {
      await r.text();
      await pause(1100 * (essai + 1));
      continue;
    }
    if (!r.ok) throw new Error(`HubSpot ${r.status} ${chemin}: ${await r.text()}`);
    return r.json();
  }
}

// groupes : tableau de tableaux de filtres (OR entre groupes, ET à l'intérieur)
export async function rechercherTous(env, objet, groupes, proprietes) {
  const out = [];
  let after;
  do {
    const j = await api(env, 'POST', `/crm/v3/objects/${objet}/search`, {
      filterGroups: groupes.map((filters) => ({ filters })),
      properties: proprietes,
      limit: 100,
      after,
    });
    out.push(...j.results);
    after = j.paging?.next?.after;
  } while (after);
  return out;
}

export async function lireLots(env, objet, ids, proprietes) {
  const out = [];
  for (let i = 0; i < ids.length; i += 100) {
    const j = await api(env, 'POST', `/crm/v3/objects/${objet}/batch/read`, {
      properties: proprietes,
      inputs: ids.slice(i, i + 100).map((id) => ({ id })),
    });
    out.push(...j.results);
  }
  return out;
}

// Map(idSource -> [idsCibles])
export async function associations(env, de, vers, ids) {
  const map = new Map();
  for (let i = 0; i < ids.length; i += 100) {
    const j = await api(env, 'POST', `/crm/v4/associations/${de}/${vers}/batch/read`, {
      inputs: ids.slice(i, i + 100).map((id) => ({ id })),
    });
    for (const r of j.results || []) map.set(String(r.from.id), r.to.map((t) => String(t.toObjectId)));
    // « aucune association trouvée » n'est pas une erreur ; tout le reste l'est
    const vraies = (j.errors || []).filter((e) => !/NO_ASSOCIATIONS_FOUND/i.test(`${e.subCategory || ''} ${e.category || ''}`));
    if (vraies.length) throw new Error(`Associations ${de} -> ${vers} : ${JSON.stringify(vraies[0]).slice(0, 400)}`);
  }
  return map;
}
