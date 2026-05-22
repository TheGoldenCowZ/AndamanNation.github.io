/** EarthPol data — embedded js/earthpol-cache.js (file://) or fetch json */
window.AndamanEarthPol = {
  cacheUrl: "js/earthpol-cache.json",
  profileUrl:
    "https://earthpol.org/nations?u=be414673-a3e6-4720-a3e2-0533de3fe640",
  kitpvpUrl: "https://earthpol.org/kitpvp",

  cache: null,
  ready: false,

  getPlayer(username) {
    return this.cache?.residents?.[username]?.player || null;
  },

  getKitPvp(username) {
    return this.cache?.residents?.[username]?.kitpvp || null;
  },

  getNationStats() {
    return this.cache?.nation || null;
  },

  getBanoraLeaderboard() {
    return this.cache?.banoraLeaderboard || [];
  },

  getSyncedAt() {
    return this.cache?.syncedAt || null;
  },

  mergeResident(siteResident, username) {
    const player = this.getPlayer(username);
    const kitpvp = this.getKitPvp(username);
    const balance =
      player?.balance != null ? player.balance : siteResident.balance ?? null;
    return {
      ...siteResident,
      balance,
      balanceCurrency: player?.balanceCurrency || siteResident.balanceCurrency || "§",
      joinedDate: player?.registeredAt || siteResident.joinedDate,
      registeredAt: player?.registeredAt || siteResident.joinedDate,
      earthpolLive: !!(player || kitpvp),
      earthpolPending: false,
      _livePlayer: player,
      _livePvp: kitpvp,
    };
  },

  async loadCache() {
    if (this.cache) {
      this.ready = true;
      return true;
    }
    try {
      const res = await fetch(this.cacheUrl, { cache: "no-store" });
      if (!res.ok) throw new Error(`cache ${res.status}`);
      this.cache = await res.json();
      this.ready = true;
      return true;
    } catch (err) {
      console.warn("EarthPol cache not loaded — run: node scripts/sync-earthpol.mjs", err);
      this.ready = true;
      return false;
    }
  },
};
