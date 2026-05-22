/**
 * Pull EarthPol Observatory data into js/earthpol-cache.json.
 * Run once a day: node scripts/sync-earthpol.mjs
 */
import { writeFileSync, readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");
const dataPath = join(root, "js", "data.js");
const cachePath = join(root, "js", "earthpol-cache.json");
const cacheJsPath = join(root, "js", "earthpol-cache.js");

const NATION_UUID = "be414673-a3e6-4720-a3e2-0533de3fe640";
const API = {
  nation: `https://earthpol.org/api/nations/profile?u=${NATION_UUID}`,
  player: (id) => `https://earthpol.org/api/players/profile?u=${encodeURIComponent(id)}`,
  playerByName: (name) =>
    `https://earthpol.org/api/players/profile?name=${encodeURIComponent(name)}`,
  kitpvp: (id) => `https://earthpol.org/api/kitpvp/profile?u=${encodeURIComponent(id)}`,
};

async function fetchJson(url) {
  const res = await fetch(url, { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`${url} → ${res.status}`);
  return res.json();
}

function loadSiteResidents() {
  const src = readFileSync(dataPath, "utf8");
  const match = src.match(/residents:\s*\{([\s\S]*?)\n  \},\s*\n  party:/);
  if (!match) throw new Error("Could not parse residents from data.js");
  const names = [
    ...match[1].matchAll(/^\s{4}(?:"([^"]+)"|([A-Za-z0-9_]+)):/gm),
  ].map((m) => m[1] || m[2]);
  return names;
}

function normalizeName(name) {
  return String(name || "").toLowerCase();
}

function resolveSiteUsername(apiName, siteNames) {
  if (siteNames.includes(apiName)) return apiName;
  const lower = normalizeName(apiName);
  return siteNames.find((n) => normalizeName(n) === lower) || null;
}

function mapNationStats(profile) {
  const towns = profile.towns || [];
  const claimedChunks = towns.reduce((s, t) => s + (Number(t.num_town_blocks) || 0), 0);
  const balance = Number(profile.balance);
  return {
    towns: Number(profile.num_towns) || towns.length,
    residents: Number(profile.num_residents) || (profile.residents?.length ?? 0),
    balance: Number.isFinite(balance) ? Math.round(balance) : null,
    balanceCurrency: "§",
    claimedChunks,
    capital: profile.capital_name || "Rangat",
    kingName: profile.king_name || null,
    sampledAt: profile.metrics_sampled_at || null,
  };
}

function mapKitPvp(data, username) {
  if (!data) return null;
  const kills = Number(data.kills) || 0;
  const deaths = Number(data.deaths) || 0;
  const bowShots = Number(data.bow_shots) || 0;
  const bowHits = Number(data.bow_hits) || 0;
  return {
    player: data.username || username,
    kills,
    deaths,
    assists: Number(data.assists) || 0,
    kd: deaths ? Math.round((kills / deaths) * 100) / 100 : kills,
    bestStreak: Number(data.best_killstreak) || 0,
    currentStreak: Number(data.current_killstreak) || 0,
    damage: Math.round((Number(data.damage) || 0) * 10) / 10,
    damageTaken: Math.round((Number(data.damage_taken) || 0) * 10) / 10,
    bowShots,
    bowHits,
    bowAccuracy:
      bowShots > 0 ? Math.round((bowHits / bowShots) * 1000) / 10 : null,
    updatedAt: data.updated_at || data.fetched_at || null,
  };
}

function mapPlayer(data) {
  if (!data) return null;
  const balance = Number(data.balance);
  return {
    uuid: data.uuid,
    name: data.name,
    balance: Number.isFinite(balance) ? Math.round(balance) : null,
    balanceCurrency: "§",
    registeredAt: data.registered_at || null,
    lastSeenAt: data.last_seen_at || null,
    townName: data.town_name || null,
    nationName: data.nation_name || null,
  };
}

async function syncResident(username, uuidByName, siteNames) {
  let uuid = uuidByName[username];
  let player = null;

  try {
    if (uuid) player = await fetchJson(API.player(uuid));
    else player = await fetchJson(API.playerByName(username));
  } catch (e) {
    console.warn(`  skip player ${username}: ${e.message}`);
    return null;
  }

  if (player?.uuid) {
    uuid = player.uuid;
    uuidByName[username] = uuid;
  }

  let kitpvp = null;
  if (uuid) {
    try {
      const raw = await fetchJson(API.kitpvp(uuid));
      kitpvp = mapKitPvp(raw?.data || raw, username);
    } catch (e) {
      console.warn(`  skip kitpvp ${username}: ${e.message}`);
    }
  }

  return {
    player: mapPlayer(player),
    kitpvp,
  };
}

async function main() {
  console.log("Fetching nation profile…");
  const nation = await fetchJson(API.nation);
  const siteNames = loadSiteResidents();
  const uuidByName = {};

  for (const r of nation.residents || []) {
    const site = resolveSiteUsername(r.name, siteNames);
    if (site) uuidByName[site] = r.uuid;
  }

  const residents = {};
  console.log(`Syncing ${siteNames.length} residents…`);

  for (const name of siteNames) {
    process.stdout.write(`  ${name}… `);
    const entry = await syncResident(name, uuidByName, siteNames);
    if (entry) {
      residents[name] = entry;
      const k = entry.kitpvp;
      console.log(
        k
          ? `§${entry.player?.balance ?? "?"} · ${k.kills}/${k.deaths}/${k.assists} K/D/A`
          : `§${entry.player?.balance ?? "?"} · no KitPvP`
      );
    } else {
      console.log("failed");
    }
  }

  const banoraLeaderboard = Object.values(residents)
    .map((e) => e.kitpvp)
    .filter(Boolean)
    .sort((a, b) => b.kills - a.kills || b.kd - a.kd);

  const cache = {
    syncedAt: new Date().toISOString(),
    nationUuid: NATION_UUID,
    nation: mapNationStats(nation),
    residents,
    banoraLeaderboard,
  };

  const json = JSON.stringify(cache, null, 2) + "\n";
  writeFileSync(cachePath, json, "utf8");
  writeFileSync(
    cacheJsPath,
    `/** Auto-generated by scripts/sync-earthpol.mjs — do not edit */\nwindow.AndamanEarthPol.cache = ${JSON.stringify(cache)};\nwindow.AndamanEarthPol.ready = true;\n`,
    "utf8"
  );
  console.log(`\nWrote ${cachePath}`);
  console.log(`Wrote ${cacheJsPath}`);
  console.log(`Nation: ${cache.nation.residents} residents, §${cache.nation.balance}, ${cache.nation.claimedChunks} chunks`);
  console.log(`KitPvP rows: ${banoraLeaderboard.length}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
