(function () {
  const D = window.AndamanData;
  const panels = document.querySelectorAll(".panel");
  const navToggle = document.querySelector(".nav-toggle");
  const mainNav = document.querySelector(".main-nav");

  const TAB_IDS = ["home", "times", "residents", "banora", "roadmap", "faq"];
  const HOME_SECTIONS = [
    "section-hero",
    "section-residents",
    "section-map",
    "section-stats",
    "section-banora",
    "section-times",
  ];
  const RESIDENTS_SECTIONS = ["residents-roll", "residents-party", "residents-current", "residents-alumni"];

  const TAB_LABELS = {
    home: "Home",
    times: "Andaman Times",
    residents: "Residents",
    banora: "Banora Bay",
    roadmap: "Roadmap",
    faq: "FAQ",
  };

  function skinUrl(player, type) {
    if (!player) return "";
    const enc = encodeURIComponent(player);
    return type === "bust"
      ? `https://vzge.me/bust/64/${enc}`
      : `https://vzge.me/face/64/${enc}`;
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function roleTitleById(roleId) {
    const p = D.party;
    if (p.generalSecretary.roleId === roleId) return p.generalSecretary.title;
    for (const m of p.politburo) {
      if (m.roleId === roleId) return m.title;
      if (m.staffRoleIds) {
        for (const sid of m.staffRoleIds) {
          if (sid === roleId) return p.staffRoles[sid]?.title;
        }
      }
    }
    for (const c of p.committees) {
      if (c.id === roleId) return c.title;
      for (const s of c.slots) {
        if (s.roleId === roleId) return s.title;
      }
      if (c.ministerRoleId === roleId) {
        return p.politburo.find((x) => x.roleId === roleId)?.title;
      }
    }
    return p.staffRoles[roleId]?.title || roleId;
  }

  function groupPageHref(id) {
    return `#roles/${encodeURIComponent(id)}`;
  }

  function rolePageHref(roleId) {
    return groupPageHref(roleId);
  }

  function committeePageHref(committeeId) {
    return groupPageHref(committeeId);
  }

  const POLITBURO_PAGE_ID = "politburo";

  function getCommitteeById(committeeId) {
    const p = D.party;
    const committee = p?.committees?.find((c) => c.id === committeeId);
    if (!committee) return null;
    const minister = p.politburo.find((m) => m.roleId === committee.ministerRoleId) || null;
    const filled = committee.slots.filter((s) => s.player).length;
    return {
      ...committee,
      minister,
      filledSlots: filled,
      openSlots: committee.slots.length - filled,
      instructions:
        D.committeeInstructions?.[committeeId] ||
        "Committee instructions not posted yet. Message the minister in-game.",
    };
  }

  function isCommitteeId(id) {
    return !!getCommitteeById(id);
  }

  function resolveRolesPath(id) {
    if (!id) return { kind: "index" };
    if (id === POLITBURO_PAGE_ID) return { kind: "politburo" };
    if (isCommitteeId(id)) return { kind: "committee", id };
    if (getRoleById(id)) return { kind: "role", id };
    return { kind: "missing", id };
  }

  function roleInstructions(roleId) {
    return D.roleInstructions?.[roleId] || "No instructions posted yet. Ask the relevant minister or General Secretary in-game.";
  }

  function getRoleById(roleId) {
    const p = D.party;
    if (!roleId || !p) return null;

    const gs = p.generalSecretary;
    if (gs.roleId === roleId) {
      return {
        roleId,
        title: gs.title,
        subtitle: gs.subtitle,
        player: gs.player,
        type: "general-secretary",
        committee: null,
        reportsTo: null,
        note: null,
        instructions: roleInstructions(roleId),
      };
    }

    for (const m of p.politburo) {
      if (m.roleId === roleId) {
        const committee = p.committees.find((c) => c.ministerRoleId === roleId) || null;
        return {
          roleId,
          title: m.title,
          subtitle: null,
          player: m.player,
          type: "minister",
          committee,
          reportsTo: {
            roleId: gs.roleId,
            title: gs.title,
            player: gs.player,
          },
          note: m.note || null,
          instructions: roleInstructions(roleId),
        };
      }
    }

    for (const c of p.committees) {
      for (const s of c.slots) {
        if (s.roleId === roleId) {
          const minister = p.politburo.find((m) => m.roleId === c.ministerRoleId);
          return {
            roleId,
            title: s.title,
            subtitle: c.title,
            player: s.player,
            type: "committee-slot",
            committee: c,
            reportsTo: minister
              ? {
                  roleId: minister.roleId,
                  title: minister.title,
                  player: minister.player,
                }
              : null,
            note: null,
            instructions: roleInstructions(roleId),
          };
        }
      }
    }

    const sr = p.staffRoles?.[roleId];
    if (sr) {
      return {
        roleId,
        title: sr.title,
        subtitle: null,
        player: sr.player,
        type: "staff",
        committee: null,
        reportsTo: {
          roleId: gs.roleId,
          title: gs.title,
          player: gs.player,
        },
        note: null,
        instructions: roleInstructions(roleId),
      };
    }

    return null;
  }

  function collectAllRoles() {
    const p = D.party;
    const list = [];
    list.push(getRoleById(p.generalSecretary.roleId));
    for (const m of p.politburo) list.push(getRoleById(m.roleId));
    for (const c of p.committees) {
      for (const s of c.slots) list.push(getRoleById(s.roleId));
    }
    for (const id of Object.keys(p.staffRoles || {})) {
      if (!list.some((r) => r?.roleId === id)) list.push(getRoleById(id));
    }
    return list.filter(Boolean);
  }

  function renderCommitteeSlotsGrid(committee, highlightRoleId) {
    if (!committee?.slots?.length) return "";
    return `<section class="role-committee-slots">
      <h2 class="role-section-title">Committee slots · ${escapeHtml(committee.title)}</h2>
      <div class="role-slots-grid">
        ${committee.slots
          .map((s) => {
            const meta = getRoleById(s.roleId);
            const current = s.roleId === highlightRoleId;
            return `<a href="${rolePageHref(s.roleId)}" class="role-slot-card ${s.player ? "role-slot-card--filled" : "role-slot-card--open"} ${current ? "role-slot-card--current" : ""}" data-tab="residents" data-role="${escapeHtml(s.roleId)}">
              ${s.player ? `<img src="${skinUrl(s.player, "face")}" alt="" width="40" height="40" loading="lazy">` : `<span class="role-slot-card-plus" aria-hidden="true">+</span>`}
              <span class="role-slot-card-title">${escapeHtml(s.title)}</span>
              <span class="role-slot-card-status">${s.player ? escapeHtml(s.player) : "Open"}</span>
            </a>`;
          })
          .join("")}
      </div>
    </section>`;
  }

  let currentRolesView = null;

  function renderGroupSidebarBust(player, vacantLabel) {
    if (player) {
      return `<a href="#residents/${encodeURIComponent(player)}" class="resident-profile-bust-link" data-tab="residents" data-resident="${escapeHtml(player)}">
        <img class="resident-profile-bust" src="${skinUrl(player, "bust")}" alt="${escapeHtml(player)}" width="112" height="224" loading="lazy">
      </a>`;
    }
    return `<div class="resident-profile-bust resident-profile-bust--vacant" aria-hidden="true" title="${escapeHtml(vacantLabel)}">+</div>`;
  }

  function renderCommitteePage(committeeId) {
    const panel = document.getElementById("role");
    currentRolesView = { kind: "committee", id: committeeId };
    syncPartyFromResidents();
    const committee = getCommitteeById(committeeId);
    if (!committee) {
      currentRolesView = null;
      panel.innerHTML = `<div class="card"><p>Committee not found.</p><a href="#roles" data-tab="residents">← Party roles</a></div>`;
      return;
    }

    const minister = committee.minister;
    const ministerFilled = !!minister?.player;
    const gs = D.party.generalSecretary;
    const links = [
      `<a href="${groupPageHref(POLITBURO_PAGE_ID)}" data-tab="residents" data-group="politburo">Politburo →</a>`,
      `<a href="#roles" data-tab="residents">← All party roles</a>`,
      `<a href="#residents-party" data-tab="residents" data-section="residents-party">Party pyramid →</a>`,
    ];
    if (minister?.player) {
      links.unshift(
        `<a href="#residents/${encodeURIComponent(minister.player)}" data-tab="residents" data-resident="${escapeHtml(minister.player)}">Minister profile →</a>`
      );
    }
    if (minister?.roleId) {
      links.unshift(
        `<a href="${rolePageHref(minister.roleId)}" data-tab="residents" data-role="${escapeHtml(minister.roleId)}">Minister role →</a>`
      );
    }

    const ministerDd = ministerFilled
      ? `<a href="#residents/${encodeURIComponent(minister.player)}" data-tab="residents" data-resident="${escapeHtml(minister.player)}">${escapeHtml(minister.player)}</a> · <a href="${rolePageHref(minister.roleId)}" data-tab="residents" data-role="${escapeHtml(minister.roleId)}">${escapeHtml(minister.title)}</a>`
      : minister
        ? `<a href="${rolePageHref(minister.roleId)}" data-tab="residents" data-role="${escapeHtml(minister.roleId)}">${escapeHtml(minister.title)}</a> <span class="muted">(open)</span>`
        : '<span class="muted">—</span>';

    const applyHint = ministerFilled
      ? `Message <strong>${escapeHtml(minister.player)}</strong> (${escapeHtml(minister.title)}) in-game to apply for committee slots.`
      : minister
        ? `Message the <strong>${escapeHtml(minister.title)}</strong> in-game once appointed.`
        : `Message <strong>${escapeHtml(gs.player || "TheGoldenCowZ")}</strong> (General Secretary) in-game.`;

    panel.innerHTML = `
      <article class="role-profile group-profile">
        <div class="role-profile-layout">
          <aside class="role-profile-sidebar">
            ${renderGroupSidebarBust(minister?.player, "Minister open")}
            <p class="kicker">Central Committee</p>
            <h1 class="role-profile-title">${escapeHtml(committee.title)}</h1>
            <p class="role-profile-meta">${committee.filledSlots} / ${committee.slots.length} slots filled</p>
            <span class="role-badge ${ministerFilled ? "role-badge--filled" : "role-badge--open"}">${ministerFilled ? "Minister appointed" : "Minister open"}</span>
            <div class="role-profile-links">${links.join(" · ")}</div>
          </aside>
          <div class="role-profile-main">
            <section class="role-profile-card">
              <h2 class="role-profile-card-title">At a glance</h2>
              <dl class="role-profile-facts">
                <div><dt>Committee</dt><dd>${escapeHtml(committee.title)}</dd></div>
                <div><dt>Minister</dt><dd>${ministerDd}</dd></div>
                <div><dt>Recruit slots</dt><dd>${committee.openSlots} open · ${committee.filledSlots} filled</dd></div>
                <div><dt>Reports to</dt><dd><a href="${rolePageHref(gs.roleId)}" data-tab="residents" data-role="${escapeHtml(gs.roleId)}">${escapeHtml(gs.title)}</a></dd></div>
              </dl>
            </section>
            <section class="role-profile-card">
              <h2 class="role-profile-card-title">Committee instructions</h2>
              <p class="role-instructions">${escapeHtml(committee.instructions)}</p>
              <p class="role-apply muted">${applyHint}</p>
            </section>
            ${renderCommitteeSlotsGrid(committee, null)}
          </div>
        </div>
      </article>
    `;
  }

  function renderPolitburoPage() {
    const panel = document.getElementById("role");
    currentRolesView = { kind: "politburo" };
    syncPartyFromResidents();
    const p = D.party;
    const gs = p.generalSecretary;
    const ministers = p.politburo;
    const filled = ministers.filter((m) => m.player).length;

    const ministerRows = ministers
      .map((m) => {
        const committee = p.committees.find((c) => c.ministerRoleId === m.roleId);
        const openSlots = committee ? committee.slots.filter((s) => !s.player).length : 0;
        return `<a href="${rolePageHref(m.roleId)}" class="group-list-item ${m.player ? "group-list-item--filled" : "group-list-item--open"}" data-tab="residents" data-role="${escapeHtml(m.roleId)}">
          <span class="group-list-status">${m.player ? "Filled" : "Open"}</span>
          <span class="group-list-title">${escapeHtml(m.title)}</span>
          <span class="group-list-meta">${m.player ? escapeHtml(m.player) : "Vacant"}${committee ? ` · ${openSlots} open recruits` : ""}</span>
        </a>`;
      })
      .join("");

    const committeeRows = p.committees
      .map(
        (c) => `<a href="${committeePageHref(c.id)}" class="group-list-item group-list-item--committee" data-tab="residents" data-group="${escapeHtml(c.id)}">
          <span class="group-list-status">Committee</span>
          <span class="group-list-title">${escapeHtml(c.title)}</span>
          <span class="group-list-meta">${c.slots.filter((s) => s.player).length} / ${c.slots.length} slots filled</span>
        </a>`
      )
      .join("");

    panel.innerHTML = `
      <article class="role-profile group-profile">
        <div class="role-profile-layout">
          <aside class="role-profile-sidebar">
            ${renderGroupSidebarBust(gs.player, "General Secretary")}
            <p class="kicker">Party leadership</p>
            <h1 class="role-profile-title">Politburo</h1>
            <p class="role-profile-meta">Standing Committee · ${filled} / ${ministers.length} ministers</p>
            <span class="role-badge role-badge--filled">${filled} ministers</span>
            <div class="role-profile-links">
              <a href="${rolePageHref(gs.roleId)}" data-tab="residents" data-role="${escapeHtml(gs.roleId)}">General Secretary →</a> ·
              <a href="#roles" data-tab="residents">← All party roles</a> ·
              <a href="#residents-party" data-tab="residents" data-section="residents-party">Party pyramid →</a>
            </div>
          </aside>
          <div class="role-profile-main">
            <section class="role-profile-card">
              <h2 class="role-profile-card-title">Overview</h2>
              <p class="role-instructions">${escapeHtml(p.politburoIntro || "")}</p>
              ${
                D.party?.secondTown?.goal
                  ? `<p class="roadmap-goal-callout"><strong>Second town goal:</strong> ${escapeHtml(D.party.secondTown.goal)}</p>`
                  : ""
              }
            </section>
            <section class="role-profile-card">
              <h2 class="role-profile-card-title">Ministers</h2>
              <div class="group-list">${ministerRows}</div>
            </section>
            <section class="role-profile-card">
              <h2 class="role-profile-card-title">Central Committees</h2>
              <div class="group-list">${committeeRows}</div>
            </section>
          </div>
        </div>
      </article>
    `;
  }

  function renderRolePage(roleId) {
    const panel = document.getElementById("role");
    currentRolesView = { kind: "role", id: roleId };
    syncPartyFromResidents();
    const role = getRoleById(roleId);
    if (!role) {
      currentRolesView = null;
      panel.innerHTML = `<div class="card"><p>Role not found.</p><a href="#roles" data-tab="residents">← All party roles</a></div>`;
      return;
    }

    const filled = !!role.player;
    const links = [];
    if (filled) {
      links.push(
        `<a href="#residents/${encodeURIComponent(role.player)}" data-tab="residents" data-resident="${escapeHtml(role.player)}">Resident profile →</a>`
      );
    }
    if (role.type === "minister") {
      links.push(
        `<a href="${groupPageHref(POLITBURO_PAGE_ID)}" data-tab="residents" data-group="politburo">Politburo →</a>`
      );
    }
    if (role.committee) {
      links.push(
        `<a href="${committeePageHref(role.committee.id)}" data-tab="residents" data-group="${escapeHtml(role.committee.id)}">Committee page →</a>`
      );
    }
    links.push(`<a href="#roles" data-tab="residents">← All party roles</a>`);
    links.push(
      `<a href="#residents-party" data-tab="residents" data-section="residents-party">Party pyramid →</a>`
    );

    const applyHint = role.reportsTo?.player
      ? `Message <strong>${escapeHtml(role.reportsTo.player)}</strong> (${escapeHtml(role.reportsTo.title)}) in-game to apply.`
      : role.reportsTo
        ? `Message the <strong>${escapeHtml(role.reportsTo.title)}</strong> in-game to apply.`
        : "Message <strong>TheGoldenCowZ</strong> (General Secretary) in-game for exceptional appointments.";

    const holderDd = filled
      ? `<a href="#residents/${encodeURIComponent(role.player)}" data-tab="residents" data-resident="${escapeHtml(role.player)}">${escapeHtml(role.player)}</a>`
      : '<span class="muted">Open slot</span>';

    const reportsDd = role.reportsTo
      ? `<a href="${rolePageHref(role.reportsTo.roleId)}" data-tab="residents" data-role="${escapeHtml(role.reportsTo.roleId)}">${escapeHtml(role.reportsTo.title)}</a>${
          role.reportsTo.player
            ? ` · <a href="#residents/${encodeURIComponent(role.reportsTo.player)}" data-tab="residents" data-resident="${escapeHtml(role.reportsTo.player)}">${escapeHtml(role.reportsTo.player)}</a>`
            : ""
        }`
      : '<span class="muted">—</span>';

    const committeeDd = role.committee
      ? `<a href="${committeePageHref(role.committee.id)}" data-tab="residents" data-group="${escapeHtml(role.committee.id)}">${escapeHtml(role.committee.title)}</a>`
      : '<span class="muted">—</span>';

    const rankLine = [
      filled ? "Taken" : "Open",
      role.subtitle || role.note || null,
    ]
      .filter(Boolean)
      .join(" · ");

    panel.innerHTML = `
      <article class="role-profile">
        <div class="role-profile-layout">
          <aside class="role-profile-sidebar">
            ${renderGroupSidebarBust(role.player, "Open slot")}
            <p class="kicker">Role profile</p>
            <h1 class="role-profile-title">${escapeHtml(role.title)}</h1>
            <p class="role-profile-meta">${escapeHtml(rankLine)}</p>
            <span class="role-badge ${filled ? "role-badge--filled" : "role-badge--open"}">${filled ? "Filled" : "Open"}</span>
            <div class="role-profile-links">${links.join(" · ")}</div>
          </aside>

          <div class="role-profile-main">
            <section class="role-profile-card">
              <h2 class="role-profile-card-title">At a glance</h2>
              <dl class="role-profile-facts">
                <div><dt>Post</dt><dd>${escapeHtml(role.title)}</dd></div>
                <div><dt>Status</dt><dd>${filled ? "Filled" : "Open — recruiting"}</dd></div>
                <div><dt>Resident</dt><dd>${holderDd}</dd></div>
                <div><dt>Reports to</dt><dd>${reportsDd}</dd></div>
                <div><dt>Committee</dt><dd>${committeeDd}</dd></div>
              </dl>
            </section>

            <section class="role-profile-card">
              <h2 class="role-profile-card-title">Role instructions</h2>
              <p class="role-instructions">${escapeHtml(role.instructions)}</p>
              ${!filled ? `<p class="role-apply muted">${applyHint}</p>` : ""}
            </section>

            ${role.type === "minister" && role.committee ? renderCommitteeSlotsGrid(role.committee, roleId) : ""}
            ${role.type === "committee-slot" && role.committee ? `<p class="muted role-see-committee"><a href="${committeePageHref(role.committee.id)}" data-tab="residents" data-group="${escapeHtml(role.committee.id)}">View full committee page →</a></p>` : ""}
          </div>
        </div>
      </article>
    `;
  }

  function renderRolesIndex() {
    const panel = document.getElementById("role");
    currentRolesView = { kind: "index" };
    syncPartyFromResidents();
    const roles = collectAllRoles();
    const committees = D.party.committees;
    const groups = [
      { label: "General Secretary", filter: (r) => r.type === "general-secretary" },
      { label: "Politburo ministers", filter: (r) => r.type === "minister" },
      {
        label: "Central Committee recruits",
        filter: (r) => r.type === "committee-slot",
      },
    ];

    panel.innerHTML = `
      <article class="roles-index">
        <header class="section-header section-header--compact">
          <p class="kicker">Andamese Party</p>
          <h1 class="section-title">Party roles</h1>
          <p class="section-intro">Roles, committees, and the Politburo — see who holds each post or which seats are open.</p>
          <p class="role-page-links">
            <a href="${groupPageHref(POLITBURO_PAGE_ID)}" data-tab="residents" data-group="politburo">Politburo page →</a> ·
            <a href="#residents-party" data-tab="residents" data-section="residents-party">Party pyramid →</a>
          </p>
        </header>
        <section class="roles-index-group">
          <h2 class="roles-index-group-title">Central Committees</h2>
          <ul class="roles-index-list">
            ${committees
              .map(
                (c) => `<li><a href="${committeePageHref(c.id)}" class="roles-index-item roles-index-item--committee" data-tab="residents" data-group="${escapeHtml(c.id)}">
              <span class="roles-index-status">Committee</span>
              <span class="roles-index-name">${escapeHtml(c.title)}</span>
              <span class="roles-index-holder">${c.slots.filter((s) => s.player).length} / ${c.slots.length} filled</span>
            </a></li>`
              )
              .join("")}
          </ul>
        </section>
        ${groups
          .map((g) => {
            const items = roles.filter(g.filter);
            if (!items.length) return "";
            return `<section class="roles-index-group">
            <h2 class="roles-index-group-title">${escapeHtml(g.label)}</h2>
            <ul class="roles-index-list">
              ${items
                .map(
                  (r) => `<li>
                <a href="${rolePageHref(r.roleId)}" class="roles-index-item ${r.player ? "roles-index-item--filled" : "roles-index-item--open"}" data-tab="residents" data-role="${escapeHtml(r.roleId)}">
                  <span class="roles-index-status">${r.player ? "Taken" : "Open"}</span>
                  <span class="roles-index-name">${escapeHtml(r.title)}</span>
                  <span class="roles-index-holder">${r.player ? escapeHtml(r.player) : "—"}</span>
                </a>
              </li>`
                )
                .join("")}
            </ul>
          </section>`;
          })
          .join("")}
      </article>
    `;
  }

  function playerTag(player, roleLabel, opts = {}) {
    const { vacant = false, roleId = null, compact = false } = opts;
    const cls = compact ? "player-tag player-tag--compact" : "player-tag";
    if (vacant || !player) {
      const href = roleId ? rolePageHref(roleId) : null;
      const inner = `<span class="player-tag-avatar player-tag-avatar--vacant" aria-hidden="true">+</span>
        <span class="player-tag-body">
          <span class="player-tag-name">Open slot</span>
          <span class="player-tag-role">${escapeHtml(roleLabel)}</span>
        </span>`;
      if (href) {
        return `<a href="${href}" class="player-tag player-tag--vacant ${compact ? "player-tag--compact" : ""}" data-tab="residents" data-role="${escapeHtml(roleId)}">${inner}</a>`;
      }
      return `<div class="player-tag player-tag--vacant ${compact ? "player-tag--compact" : ""}">${inner}</div>`;
    }
    const residentHref = `#residents/${encodeURIComponent(player)}`;
    const roleHref = roleId ? rolePageHref(roleId) : residentHref;
    return `<a href="${roleHref}" class="${cls}" data-tab="residents" ${roleId ? `data-role="${escapeHtml(roleId)}"` : `data-resident="${escapeHtml(player)}"`}>
      <img class="player-tag-avatar" src="${skinUrl(player, "face")}" alt="" width="32" height="32" loading="lazy">
      <span class="player-tag-body">
        <span class="player-tag-name">${escapeHtml(player)}</span>
        <span class="player-tag-role">${escapeHtml(roleLabel)}</span>
      </span>
    </a>`;
  }

  function renderPyramidNode(slot) {
    const { title, player, roleId } = slot;
    const rid = roleId || "";
    return `<div class="pyramid-node" data-role-id="${escapeHtml(rid)}">
      <a href="${rolePageHref(rid)}" class="pyramid-node-title" data-tab="residents" data-role="${escapeHtml(rid)}">${escapeHtml(title)}</a>
      ${playerTag(player, title, { roleId: rid, compact: true })}
    </div>`;
  }

  function assignPlayerToRoleId(roleId, player) {
    const p = D.party;
    if (p.generalSecretary.roleId === roleId) {
      p.generalSecretary.player = player;
      return;
    }
    for (const m of p.politburo) {
      if (m.roleId === roleId) {
        m.player = player;
        return;
      }
      if (m.staffRoleIds) {
        for (const sid of m.staffRoleIds) {
          if (sid === roleId && p.staffRoles[sid]) p.staffRoles[sid].player = player;
        }
      }
    }
    for (const c of p.committees) {
      if (c.ministerRoleId === roleId) {
        const m = p.politburo.find((x) => x.roleId === roleId);
        if (m) m.player = player;
      }
      for (const s of c.slots) {
        if (s.roleId === roleId) s.player = player;
      }
    }
  }

  function collectPyramidPlayerIds() {
    const ids = new Set();
    const p = D.party;
    if (p.generalSecretary.player) ids.add(p.generalSecretary.player);
    for (const m of p.politburo) {
      if (m.player) ids.add(m.player);
      if (m.staffRoleIds) {
        for (const sid of m.staffRoleIds) {
          const sr = p.staffRoles[sid];
          if (sr?.player) ids.add(sr.player);
        }
      }
    }
    for (const c of p.committees) {
      for (const s of c.slots) {
        if (s.player) ids.add(s.player);
      }
    }
    return ids;
  }

  function syncPartyFromResidents() {
    for (const [username, r] of Object.entries(D.residents)) {
      if (r.partyRoleId) assignPlayerToRoleId(r.partyRoleId, username);
    }
    for (const m of D.party.politburo) {
      if (m.player && D.residents[m.player]) {
        D.residents[m.player].partyRoleId = m.roleId;
      }
      if (m.staffRoleIds) {
        for (const sid of m.staffRoleIds) {
          const sr = D.party.staffRoles[sid];
          if (sr?.player && D.residents[sr.player]) {
            D.residents[sr.player].partyRoleId = sid;
          }
        }
      }
    }
    for (const c of D.party.committees) {
      for (const s of c.slots) {
        if (s.player && D.residents[s.player]) D.residents[s.player].partyRoleId = s.roleId;
      }
    }
  }

  function renderPartyPyramid(container) {
    syncPartyFromResidents();
    const p = D.party;
    let html = '<div class="pyramid">';

    html += `<div class="pyramid-level pyramid-level-1">
      <div class="pyramid-tier-label">General Secretary</div>
      ${renderPyramidNode({
        title: p.generalSecretary.title,
        player: p.generalSecretary.player,
        roleId: p.generalSecretary.roleId,
      })}
    </div>`;

    html += `<div class="pyramid-level pyramid-level-2">
      <div class="pyramid-tier-label"><a href="${groupPageHref(POLITBURO_PAGE_ID)}" class="pyramid-tier-link" data-tab="residents" data-group="politburo">Politburo Standing Committee · 6</a></div>
      <div class="pyramid-row pyramid-row-6">`;
    for (const m of p.politburo) {
      html += renderPyramidNode({ title: m.title, player: m.player, roleId: m.roleId });
    }
    html += `</div></div>`;

    html += `<div class="pyramid-level pyramid-level-3">
      <div class="pyramid-tier-label">Central Committees · ${p.committees.length} · 4 recruits each</div>
      <div class="pyramid-committees">`;
    for (const c of p.committees) {
      const minister = p.politburo.find((m) => m.roleId === c.ministerRoleId);
      html += `<div class="pyramid-committee">
        <p class="pyramid-committee-name"><a href="${committeePageHref(c.id)}" class="pyramid-committee-link" data-tab="residents" data-group="${escapeHtml(c.id)}">${escapeHtml(c.title)}</a></p>
        ${renderPyramidNode({
          title: minister?.title || "Committee head",
          player: minister?.player ?? null,
          roleId: c.ministerRoleId,
        })}
        <div class="pyramid-committee-slots">`;
      for (const s of c.slots) {
        html += renderPyramidNode({ title: s.title, player: s.player, roleId: s.roleId });
      }
      html += `</div></div>`;
    }
    html += `</div></div>`;

    const inPyramid = collectPyramidPlayerIds();
    const roster = activeResidentEntries().filter(([id]) => !inPyramid.has(id));
    html += `<div class="pyramid-level pyramid-level-roster">
      <div class="pyramid-tier-label">Nation roster · ${roster.length} active residents</div>
      <div class="pyramid-roster">`;
    for (const [id, r] of roster) {
      html += `<div class="pyramid-roster-member">
        ${playerTag(id, r.nationRank, { compact: true })}
      </div>`;
    }
    if (!roster.length) {
      html += `<p class="pyramid-roster-empty muted">All listed residents hold a party or committee role.</p>`;
    }
    html += `</div></div>`;

    for (const m of p.politburo) {
      if (!m.staffRoleIds) continue;
      html += `<div class="pyramid-staff-row">
        <span class="pyramid-staff-label">Under ${escapeHtml(m.title)}</span>
        <div class="pyramid-row">`;
      for (const sid of m.staffRoleIds) {
        const sr = p.staffRoles[sid];
        html += renderPyramidNode({ title: sr.title, player: sr.player, roleId: sid });
      }
      html += `</div></div>`;
    }

    html += "</div>";
    container.innerHTML = html;
  }

  function renderContributorsGrid(container) {
    const list = D.previousContributors || [];
    if (!list.length) {
      container.innerHTML = `<p class="contributors-empty muted">No previous contributors listed yet. Add entries to <code>previousContributors</code> in <code>js/data.js</code>.</p>`;
      return;
    }
    container.innerHTML = list
      .map((c) => {
        const name = c.player ? escapeHtml(c.player) : "Unknown";
        const skin = c.player
          ? `<img src="${skinUrl(c.player, "bust")}" alt="" class="contributor-skin" width="40" height="80" loading="lazy">`
          : `<span class="contributor-skin contributor-skin--placeholder" aria-hidden="true">?</span>`;
        const body = `<div class="contributor-body">
            <span class="contributor-name">${name}</span>
            <span class="contributor-role">${escapeHtml(c.role || "Contributor")}</span>
            ${c.served ? `<span class="contributor-served">Served ${escapeHtml(c.served)}</span>` : ""}
            ${c.note ? `<p class="contributor-note">${escapeHtml(c.note)}</p>` : ""}
          </div>`;
        if (c.player && D.residents[c.player]) {
          return `<a href="#residents/${encodeURIComponent(c.player)}" class="contributor-card" data-tab="residents" data-resident="${escapeHtml(c.player)}">
          ${skin}
          ${body}
        </a>`;
        }
        return `<article class="contributor-card contributor-card--static">
          ${skin}
          ${body}
        </article>`;
      })
      .join("");
  }

  function isActiveResident(r) {
    return r && !r.former;
  }

  function contributorMeta(username) {
    return (D.previousContributors || []).find((c) => c.player === username) || null;
  }

  function sortedResidentEntries() {
    return Object.entries(D.residents).sort((a, b) => {
      const rankOrder = { King: 0, "Co-leader": 1, Minister: 2, Resident: 3 };
      return (rankOrder[a[1].nationRank] ?? 9) - (rankOrder[b[1].nationRank] ?? 9);
    });
  }

  function activeResidentEntries() {
    return sortedResidentEntries().filter(([, r]) => isActiveResident(r));
  }

  function residentCardHtml(id, r) {
    const party =
      r.partyRoleId && roleTitleById(r.partyRoleId)
        ? roleTitleById(r.partyRoleId)
        : r.nationRank;
    return `<a href="#residents/${encodeURIComponent(id)}" class="resident-card resident-card--marquee" data-tab="residents" data-resident="${escapeHtml(id)}">
      <img src="${skinUrl(id, "bust")}" alt="" class="resident-card-skin" width="48" height="96" loading="lazy">
      <span class="resident-card-name">${escapeHtml(r.displayName)}</span>
      <span class="resident-card-rank">${escapeHtml(party)}</span>
    </a>`;
  }

  function renderResidentsGrid(container, limit) {
    const entries = activeResidentEntries();
    const slice = limit ? entries.slice(0, limit) : entries;
    container.innerHTML = slice.map(([id, r]) => residentCardHtml(id, r)).join("");
  }

  function renderHomeResidentsMarquee(container) {
    const entries = activeResidentEntries();
    if (!entries.length) {
      container.innerHTML = `<p class="muted">No residents listed yet.</p>`;
      return;
    }
    const cards = entries.map(([id, r]) => residentCardHtml(id, r)).join("");
    container.innerHTML = cards + cards;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    container.closest(".residents-marquee")?.classList.toggle("residents-marquee--static", reducedMotion);
  }

  function nationResidentCount() {
    return Object.values(D.residents).filter(isActiveResident).length;
  }

  function nationMinisterCount() {
    return Object.values(D.residents).filter((r) => r.nationRank === "Minister").length;
  }

  let liveNationStats = null;
  let currentResidentProfile = null;

  function mergedNationStats() {
    return { ...D.nationStats, ...liveNationStats };
  }

  function getMergedResident(username) {
    const r = D.residents[username];
    if (!r) return null;
    const ep = window.AndamanEarthPol;
    if (ep?.mergeResident) return ep.mergeResident(r, username);
    return r;
  }

  function getBanoraRows() {
    const rows = window.AndamanEarthPol?.getBanoraLeaderboard?.() || [];
    return rows.filter((row) => D.residents[row.player]);
  }

  function formatSampledAt(iso) {
    if (!iso) return null;
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return null;
    return d.toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    });
  }

  function hasEarthPolCache() {
    return !!window.AndamanEarthPol?.cache;
  }

  function epVal(value, mark = true) {
    const text = escapeHtml(String(value));
    if (!mark || !hasEarthPolCache()) return text;
    return `<span class="earthpol-value" title="EarthPol Observatory">${text}<span class="earthpol-asterisk" aria-hidden="true">*</span></span>`;
  }

  function epValRaw(html, mark = true) {
    if (!mark || !hasEarthPolCache()) return html;
    return `<span class="earthpol-value" title="EarthPol Observatory">${html}<span class="earthpol-asterisk" aria-hidden="true">*</span></span>`;
  }

  const PAGE_LAST_UPDATE_IDS = [
    "home-page-last-update",
    "residents-page-last-update",
    "banora-page-last-update",
    "resident-page-last-update",
  ];

  function updatePageLastUpdates() {
    const when = formatSampledAt(window.AndamanEarthPol?.getSyncedAt?.());
    const show = !!(when && hasEarthPolCache());
    const text = show ? `*most recent update: ${when}` : "";
    for (const id of PAGE_LAST_UPDATE_IDS) {
      const el = document.getElementById(id);
      if (!el) continue;
      if (show) {
        el.textContent = text;
        el.hidden = false;
      } else {
        el.textContent = "";
        el.hidden = true;
      }
    }
  }

  function updateStatsSourceIndicator() {
    const el = document.getElementById("home-stats-source");
    if (!el) return;
    const ep = window.AndamanEarthPol;
    const obs = ep?.profileUrl;
    const when = formatSampledAt(ep?.getSyncedAt?.() || D.nationStats?.sampledAt);
    if (ep?.cache) {
      el.innerHTML = when
        ? `Stats from <a href="${escapeHtml(obs)}" target="_blank" rel="noopener noreferrer">EarthPol Observatory</a> · updated ${escapeHtml(when)}`
        : `Stats from EarthPol cache`;
      return;
    }
    el.innerHTML = `Run <code>npm run sync:earthpol</code> to pull EarthPol stats into the site cache`;
  }

  function refreshCachedViews() {
    renderHomeStats();
    const banoraFull = document.getElementById("banora-leaderboard");
    if (banoraFull) renderBanoraTable(banoraFull);
    const banoraHome = document.getElementById("home-banora-preview");
    if (banoraHome) renderBanoraTable(banoraHome, 5);
    if (currentResidentProfile && D.residents[currentResidentProfile]) {
      renderResidentProfile(currentResidentProfile);
    }
    if (currentRolesView?.kind === "role") {
      renderRolePage(currentRolesView.id);
    } else if (currentRolesView?.kind === "committee") {
      renderCommitteePage(currentRolesView.id);
    } else if (currentRolesView?.kind === "politburo") {
      renderPolitburoPage();
    }
    updatePageLastUpdates();
  }

  async function loadEarthPolCache() {
    const ep = window.AndamanEarthPol;
    if (!ep?.loadCache) return;
    const ok = await ep.loadCache();
    if (ok && ep.getNationStats()) {
      liveNationStats = ep.getNationStats();
    }
    updateStatsSourceIndicator();
    refreshCachedViews();
  }

  function renderHomeStats() {
    const row = document.getElementById("home-stats-row");
    const s = mergedNationStats();
    if (!row || !s) return;
    const ep = hasEarthPolCache();
    const bal =
      s.balance == null
        ? "—"
        : `${escapeHtml(s.balanceCurrency || "")}${Number(s.balance).toLocaleString()}`;
    const balHtml = bal === "—" ? "—" : epValRaw(bal, ep && s.balance != null);
    const residents = s.residents ?? nationResidentCount();
    const ministers = s.ministers ?? nationMinisterCount();
    const capital = s.capital ?? D.capital;
    row.innerHTML = `
      <div class="stat" role="listitem">
        <span class="stat-value">${epVal(residents, ep)}</span>
        <span class="stat-label">Residents</span>
      </div>
      <div class="stat" role="listitem">
        <span class="stat-value">${epVal(s.towns, ep)}</span>
        <span class="stat-label">Towns</span>
      </div>
      <div class="stat" role="listitem">
        <span class="stat-value">${epVal(capital, ep)}</span>
        <span class="stat-label">Capital</span>
      </div>
      <div class="stat" role="listitem">
        <span class="stat-value">${escapeHtml(String(ministers))}</span>
        <span class="stat-label">Ministers</span>
      </div>
      <div class="stat" role="listitem">
        <span class="stat-value">${epVal(s.claimedChunks, ep)}</span>
        <span class="stat-label">Claimed chunks</span>
      </div>
      <div class="stat" role="listitem">
        <span class="stat-value">${balHtml}</span>
        <span class="stat-label">Nation balance</span>
      </div>`;
  }

  function formatTenure(r) {
    const startRaw = r.registeredAt || r.joinedDate;
    if (startRaw) {
      const start = new Date(startRaw);
      if (!Number.isNaN(start.getTime())) {
        const now = new Date();
        const days = Math.max(0, Math.floor((now - start) / 86400000));
        const joinedLabel =
          r.joined || start.toLocaleDateString("en-GB", { month: "short", year: "numeric" });
        if (days < 30) return `${joinedLabel} · ${days} day${days === 1 ? "" : "s"} on EarthPol`;
        const months = Math.floor(days / 30);
        if (months < 12) return `${joinedLabel} · ${months} month${months === 1 ? "" : "s"} on EarthPol`;
        const years = Math.floor(months / 12);
        return `${joinedLabel} · ${years} year${years === 1 ? "" : "s"} on EarthPol`;
      }
    }
    return r.joined || "—";
  }

  function formatBalance(r) {
    if (r.balance == null) return "—";
    const cur = r.balanceCurrency ?? "§";
    const text = `${escapeHtml(cur)}${Number(r.balance).toLocaleString()}`;
    return r.earthpolLive ? epValRaw(text) : text;
  }

  function liveDataNote(r) {
    if (!r.earthpolLive) return "";
    const when = formatSampledAt(window.AndamanEarthPol?.getSyncedAt?.());
    return `<p class="resident-live-note muted">${
      when ? `EarthPol data · updated ${escapeHtml(when)}` : "EarthPol Observatory data"
    }</p>`;
  }

  function formatBowAccuracy(row) {
    if (row.bowAccuracy == null) return "—";
    const hits = row.bowHits ?? 0;
    const shots = row.bowShots ?? 0;
    return `${row.bowAccuracy}% (${hits}/${shots})`;
  }

  function portfolioEntry(item, i, displayName) {
    const src = typeof item === "string" ? item : item?.src;
    const caption = typeof item === "object" && item?.caption ? item.caption : null;
    if (!src) return "";
    const alt = caption || `${displayName} portfolio ${i + 1}`;
    return `<figure class="resident-portfolio-item">
            <img src="${escapeHtml(src)}" alt="${escapeHtml(alt)}" loading="lazy">
            ${caption ? `<figcaption class="resident-portfolio-caption">${escapeHtml(caption)}</figcaption>` : ""}
          </figure>`;
  }

  function renderPortfolioBlock(username, r) {
    const images = (r.portfolio || []).filter((item) =>
      typeof item === "string" ? item : item?.src
    );
    if (!images.length) {
      return `<section class="resident-profile-card resident-profile-portfolio">
        <h2 class="resident-profile-card-title">Portfolio</h2>
        <div class="resident-portfolio-empty">
          <div class="resident-portfolio-placeholder" aria-hidden="true"></div>
          <div class="resident-portfolio-placeholder" aria-hidden="true"></div>
          <div class="resident-portfolio-placeholder" aria-hidden="true"></div>
        </div>
        <p class="muted">No screenshots yet — add image URLs to <code>portfolio</code> in <code>js/data.js</code>.</p>
      </section>`;
    }
    return `<section class="resident-profile-card resident-profile-portfolio">
      <h2 class="resident-profile-card-title">Portfolio</h2>
      <div class="resident-portfolio-grid${images.length === 1 ? " resident-portfolio-grid--single" : ""}">
        ${images.map((item, i) => portfolioEntry(item, i, r.displayName)).join("")}
      </div>
    </section>`;
  }

  function renderPvpBlock(username) {
    const row = window.AndamanEarthPol?.getKitPvp(username);
    if (!row) {
      return `<section class="resident-profile-card resident-profile-pvp">
        <h2 class="resident-profile-card-title">Banora Bay · PvP</h2>
        <p class="muted">No KitPvP stats on EarthPol yet.</p>
        <a href="#banora" data-tab="banora">Nation leaderboards →</a>
      </section>`;
    }
    const kd = row.kd != null ? row.kd.toFixed(2) : row.deaths ? (row.kills / row.deaths).toFixed(2) : row.kills.toFixed(2);
    return `<section class="resident-profile-card resident-profile-pvp">
      <h2 class="resident-profile-card-title">Banora Bay · PvP</h2>
      <p class="resident-pvp-source muted">KitPvP · matches EarthPol Observatory</p>
      <div class="resident-pvp-stats resident-pvp-stats--primary">
        <div class="resident-pvp-stat"><span class="resident-pvp-value">${epVal(row.kills)}</span><span class="resident-pvp-label">Kills</span></div>
        <div class="resident-pvp-stat"><span class="resident-pvp-value">${epVal(row.deaths)}</span><span class="resident-pvp-label">Deaths</span></div>
        <div class="resident-pvp-stat"><span class="resident-pvp-value">${epVal(row.assists)}</span><span class="resident-pvp-label">Assists</span></div>
        <div class="resident-pvp-stat"><span class="resident-pvp-value">${epVal(kd)}</span><span class="resident-pvp-label">KDR</span></div>
      </div>
      <dl class="resident-pvp-details">
        <div><dt>Damage</dt><dd>${epVal(row.damage ?? "—")}</dd></div>
        <div><dt>Damage taken</dt><dd>${epVal(row.damageTaken ?? "—")}</dd></div>
        <div><dt>Bow accuracy</dt><dd>${epValRaw(escapeHtml(formatBowAccuracy(row)))}</dd></div>
        <div><dt>Killstreak</dt><dd>${epValRaw(`${row.currentStreak} <span class="muted">(best ${escapeHtml(String(row.bestStreak))})</span>`)}</dd></div>
      </dl>
      <a href="#banora" data-tab="banora">Full Banora Bay leaderboards →</a>
    </section>`;
  }

  function residentRoleLink(r, label) {
    if (!r.partyRoleId || !label) return escapeHtml(label || "");
    return `<a href="${rolePageHref(r.partyRoleId)}" data-tab="residents" data-role="${escapeHtml(r.partyRoleId)}">${escapeHtml(label)}</a>`;
  }

  function isAppointedMinister(r) {
    return !!(r.partyRoleId && r.nationRank === "Minister");
  }

  function renderResidentRankLine(r, partyRole, contributorRole) {
    const nationRole = r.nationRank || "Resident";
    if (contributorRole) {
      return `${escapeHtml(nationRole)} · ${escapeHtml(contributorRole)}`;
    }
    if (isAppointedMinister(r) && partyRole) {
      return `${residentRoleLink(r, nationRole)} · ${residentRoleLink(r, partyRole)}`;
    }
    if (r.partyRoleId && partyRole && nationRole === "King") {
      return `${residentRoleLink(r, nationRole)} · ${residentRoleLink(r, partyRole)}`;
    }
    return escapeHtml(nationRole);
  }

  function renderResidentProfile(username) {
    const panel = document.getElementById("resident");
    currentResidentProfile = username;
    const r = getMergedResident(username);
    if (!r) {
      currentResidentProfile = null;
      panel.innerHTML = `<div class="card"><p>Resident not found.</p><a href="#residents" data-tab="residents">← All residents</a></div>`;
      return;
    }
    const partyRole = r.partyRoleId ? roleTitleById(r.partyRoleId) : null;
    const contributor = contributorMeta(username);
    const nationRole = r.nationRank || "Resident";
    const contributorRole = contributor?.role;
    const nationRoleCell = isAppointedMinister(r)
      ? residentRoleLink(r, nationRole)
      : nationRole === "King" && r.partyRoleId
        ? residentRoleLink(r, nationRole)
        : escapeHtml(nationRole);
    const partyRoleCell =
      partyRole && r.partyRoleId && (isAppointedMinister(r) || nationRole === "King")
        ? residentRoleLink(r, partyRole)
        : partyRole
          ? escapeHtml(partyRole)
          : '<span class="muted">None appointed</span>';
    const links = [];
    if (!r.former) {
      if (r.partyRoleId && partyRole) {
        links.push(
          `<a href="${rolePageHref(r.partyRoleId)}" data-tab="residents" data-role="${escapeHtml(r.partyRoleId)}">Role profile →</a>`
        );
      }
      links.push(
        `<a href="#residents-party" data-tab="residents" data-section="residents-party">Party pyramid →</a>`
      );
    }
    if (r.former) {
      links.push(
        `<a href="#residents-alumni" data-tab="residents" data-section="residents-alumni">← Previous contributors</a>`
      );
    } else {
      links.push(`<a href="#residents" data-tab="residents">← All residents</a>`);
    }
    links.push(`<a href="#home" data-tab="home">Home</a>`);

    const tenure = formatTenure(r);
    const profileKicker = r.former ? "Former member profile" : "Resident profile";
    const rankLine = renderResidentRankLine(r, partyRole, contributorRole);
    panel.innerHTML = `
      <article class="resident-profile">
        <p id="resident-page-last-update" class="page-last-update" hidden></p>
        <header class="resident-profile-header">
          <img class="resident-profile-bust" src="${skinUrl(username, "bust")}" alt="${escapeHtml(r.displayName)} Minecraft skin" width="112" height="224">
          <div class="resident-profile-identity">
            <p class="kicker">${profileKicker}</p>
            <h1 class="section-title">${escapeHtml(r.displayName)}</h1>
            <p class="resident-profile-rank">${rankLine}</p>
            ${r.bio ? `<p class="section-intro">${escapeHtml(r.bio)}</p>` : ""}
            <div class="resident-profile-links">${links.join(" · ")}</div>
          </div>
        </header>

        <div class="resident-profile-grid">
          <section class="resident-profile-card">
            <h2 class="resident-profile-card-title">At a glance</h2>
            <dl class="resident-profile-facts">
              <div><dt>Player</dt><dd>${escapeHtml(r.displayName)}</dd></div>
              <div><dt>Joined</dt><dd>${r.earthpolLive ? epValRaw(escapeHtml(tenure)) : escapeHtml(tenure)}</dd></div>
              <div><dt>Balance</dt><dd>${formatBalance(r)}</dd></div>
              <div><dt>Role in nation</dt><dd>${nationRoleCell}</dd></div>
              <div><dt>Party role</dt><dd>${partyRoleCell}</dd></div>
            </dl>
            ${liveDataNote(r)}
          </section>

          ${renderPvpBlock(username)}
          ${renderPortfolioBlock(username, r)}
        </div>
      </article>
    `;
    updatePageLastUpdates();
  }

  function getTimesData() {
    return D.andamanTimes || { commodities: { items: [] }, articles: [] };
  }

  function formatGoldPrice(price) {
    if (price >= 10) return price.toFixed(2);
    if (price >= 1) return price.toFixed(2);
    return price.toFixed(2);
  }

  function commodityDirectionGlyph(direction, changePct) {
    if (direction === "up" || (direction !== "down" && changePct > 0)) return "▲";
    if (direction === "down" || changePct < 0) return "▼";
    return "■";
  }

  function commodityDirectionClass(direction, changePct) {
    if (direction === "up" || (direction !== "down" && changePct > 0)) return "commodity-ticker-change--up";
    if (direction === "down" || changePct < 0) return "commodity-ticker-change--down";
    return "commodity-ticker-change--flat";
  }

  function renderCommodityTickerItem(item) {
    const glyph = commodityDirectionGlyph(item.direction, item.changePct);
    const dirClass = commodityDirectionClass(item.direction, item.changePct);
    const pct =
      item.changePct === 0
        ? "0.0%"
        : `${item.changePct > 0 ? "+" : ""}${Number(item.changePct).toFixed(1)}%`;
    const priceText = item.ratioLabel
      ? item.ratioLabel.includes(":")
        ? `${escapeHtml(item.ratioLabel)} gold`
        : escapeHtml(item.ratioLabel)
      : `${formatGoldPrice(item.goldPrice)}g`;
    return `<span class="commodity-ticker-item">
      <span class="commodity-ticker-name">${escapeHtml(item.label)}</span>
      <span class="commodity-ticker-price">${priceText}</span>
      <span class="commodity-ticker-change ${dirClass}" aria-hidden="true">${glyph}</span>
      <span class="commodity-ticker-pct ${dirClass}">${escapeHtml(pct)}</span>
    </span>`;
  }

  function renderCommodityTicker() {
    const commodities = getTimesData().commodities;
    const tickers = document.querySelectorAll(".commodity-ticker");
    if (!tickers.length || !commodities?.items?.length) return;

    const label = commodities.label || "Rangat Exchange";
    const ratio = commodities.goldPerNetherite || 78;
    const sep = '<span class="commodity-ticker-sep" aria-hidden="true">|</span>';
    const row = commodities.items.map(renderCommodityTickerItem).join(sep);
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    tickers.forEach((ticker) => {
      const labelEl = ticker.querySelector(".commodity-ticker-label");
      const track = ticker.querySelector(".commodity-ticker-track");
      if (!track) return;
      if (labelEl) {
        labelEl.textContent = label;
        labelEl.title = `${ratio} Gold : 1 Netherite`;
      }
      track.innerHTML = row + sep + row;
      ticker.classList.toggle("commodity-ticker--static", reducedMotion);
    });
  }

  function renderHomeTimesPreview() {
    const container = document.getElementById("home-times-preview");
    const articles = getTimesData().articles || [];
    if (!container) return;
    if (!articles.length) {
      container.innerHTML = `<p class="muted">No headlines yet — add articles in <code>js/data.js</code>.</p>`;
      return;
    }
    container.innerHTML = articles
      .slice(0, 2)
      .map(
        (a) => `<article class="times-preview-card">
        <time datetime="${escapeHtml(a.date)}">${escapeHtml(a.dateLabel || a.date)}</time>
        <h3>${escapeHtml(a.title)}</h3>
        <p>${escapeHtml(a.excerpt || "")}</p>
      </article>`
      )
      .join("");
  }

  function roadmapStatusLabel(status) {
    const labels = { done: "Completed", progress: "In progress", planned: "Planned" };
    return labels[status] || status;
  }

  function renderRoadmapPage() {
    const intro = document.getElementById("roadmap-intro");
    const mount = document.getElementById("roadmap-mount");
    if (!mount) return;
    const data = D.roadmap || {};
    if (intro) {
      const st = D.party?.secondTown;
      let html = escapeHtml(data.intro || "");
      if (st?.goal) {
        html += `<p class="roadmap-goal-callout"><strong>${escapeHtml(st.name || "Second town")}:</strong> ${escapeHtml(st.goal)}</p>`;
      }
      intro.innerHTML = html;
    }

    const phases = data.phases || [];
    if (!phases.length) {
      mount.innerHTML = `<p class="muted">No roadmap items yet — add phases in <code>roadmap</code> inside <code>js/data.js</code>.</p>`;
      return;
    }

    mount.innerHTML = phases
      .map((phase) => {
        const items = phase.items || [];
        return `<section class="roadmap-phase" aria-labelledby="roadmap-phase-${escapeHtml(phase.id)}">
          <h2 id="roadmap-phase-${escapeHtml(phase.id)}" class="roadmap-phase-title">${escapeHtml(phase.label)}</h2>
          <ul class="roadmap-list">
            ${items
              .map(
                (item) => `<li class="roadmap-item roadmap-item--${escapeHtml(item.status || "planned")}">
              <span class="roadmap-status">${escapeHtml(roadmapStatusLabel(item.status))}</span>
              <div class="roadmap-item-body">
                <h3 class="roadmap-item-title">${escapeHtml(item.title)}</h3>
                ${item.when ? `<p class="roadmap-when">${escapeHtml(item.when)}</p>` : ""}
                <p class="roadmap-detail">${escapeHtml(item.detail || "")}</p>
              </div>
            </li>`
              )
              .join("")}
          </ul>
        </section>`;
      })
      .join("");
  }

  function renderTimesPage() {
    const featuredMount = document.getElementById("times-featured-mount");
    const articlesMount = document.getElementById("times-articles-mount");
    const articles = getTimesData().articles || [];
    if (!featuredMount && !articlesMount) return;

    const featured = articles.find((a) => a.featured) || articles[0];
    const rest = articles.filter((a) => a !== featured);

    if (featuredMount) {
      if (!featured) {
        featuredMount.innerHTML = `<p class="muted">No featured story — set <code>featured: true</code> on an article in <code>js/data.js</code>.</p>`;
      } else {
        featuredMount.innerHTML = `<article class="times-featured">
          <div class="times-article-meta">
            <span class="times-tag">${escapeHtml(featured.tag || "Headline")}</span>
            <time datetime="${escapeHtml(featured.date)}">${escapeHtml(featured.dateLabel || featured.date)}</time>
          </div>
          <h2>${escapeHtml(featured.title)}</h2>
          ${featured.byline ? `<p class="times-byline">${escapeHtml(featured.byline)}</p>` : ""}
          <p>${escapeHtml(featured.excerpt || "")}</p>
          ${featured.body ? `<p>${escapeHtml(featured.body)}</p>` : ""}
        </article>`;
      }
    }

    if (articlesMount) {
      if (!rest.length) {
        articlesMount.innerHTML = "";
        articlesMount.hidden = true;
      } else {
        articlesMount.hidden = false;
        articlesMount.innerHTML = rest
          .map(
            (a) => `<article class="times-article card">
            <time datetime="${escapeHtml(a.date)}">${escapeHtml(a.dateLabel || a.date)}</time>
            <h3>${escapeHtml(a.title)}</h3>
            <p>${escapeHtml(a.excerpt || a.body || "")}</p>
          </article>`
          )
          .join("");
      }
    }
  }

  function renderBanoraTable(container, limit) {
    const rows = getBanoraRows().slice(0, limit || undefined);
    const kd = (row) =>
      row.kd != null ? row.kd.toFixed(2) : row.deaths ? (row.kills / row.deaths).toFixed(2) : row.kills.toFixed(2);
    const ep = window.AndamanEarthPol;
    const when = formatSampledAt(ep?.getSyncedAt?.());
    container.innerHTML = `
      ${ep?.cache && when ? `<p class="banora-live-note muted">KitPvP for Andaman residents · updated ${escapeHtml(when)}</p>` : ""}
      <table class="leaderboard-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Player</th>
            <th>Kills</th>
            <th>Deaths</th>
            <th>K/D</th>
            <th>Assists</th>
            <th>Best streak</th>
          </tr>
        </thead>
        <tbody>
          ${rows.length ? rows
            .map(
              (row, i) => `<tr>
            <td>${i + 1}</td>
            <td>
              <a href="#residents/${encodeURIComponent(row.player)}" class="leaderboard-player" data-tab="residents" data-resident="${escapeHtml(row.player)}">
                <img src="${skinUrl(row.player, "face")}" alt="" width="24" height="24">
                ${escapeHtml(row.player)}
              </a>
            </td>
            <td>${epVal(row.kills)}</td>
            <td>${epVal(row.deaths)}</td>
            <td>${epVal(kd(row))}</td>
            <td>${epVal(row.assists)}</td>
            <td><strong>${epVal(row.bestStreak)}</strong></td>
          </tr>`
            )
            .join("") : `<tr><td colspan="7" class="muted">No PvP stats available yet.</td></tr>`}
        </tbody>
      </table>
    `;
  }

  function parseRoute() {
    const raw = location.hash.replace(/^#/, "");
    if (!raw) {
      return { tab: "home", resident: null, rolesView: null, section: null };
    }
    const parts = raw.split("/");
    const head = parts[0];
    if (head === "roles") {
      const id = parts[1] ? decodeURIComponent(parts[1]) : null;
      return {
        tab: "residents",
        resident: null,
        rolesView: resolveRolesPath(id),
        section: null,
      };
    }
    if (head === "residents" && parts[1]) {
      return { tab: "residents", resident: decodeURIComponent(parts[1]), rolesView: null, section: null };
    }
    if (head === "about" || head === "section-nation" || head === "section-values") {
      return { tab: "home", resident: null, rolesView: null, section: "section-hero" };
    }
    if (head === "vacancies" || head === "section-party") {
      return { tab: "residents", resident: null, rolesView: null, section: "residents-party" };
    }
    if (RESIDENTS_SECTIONS.includes(head)) {
      return { tab: "residents", resident: null, rolesView: null, section: head };
    }
    if (HOME_SECTIONS.includes(head)) {
      return { tab: "home", resident: null, rolesView: null, section: head };
    }
    if (TAB_IDS.includes(head)) return { tab: head, resident: null, rolesView: null, section: null };
    return { tab: "home", resident: null, rolesView: null, section: null };
  }

  function scrollToSection(sectionId) {
    const el = document.getElementById(sectionId);
    if (!el) return;
    const headerOffset = 72;
    const top = el.getBoundingClientRect().top + window.scrollY - headerOffset;
    window.scrollTo({ top, behavior: "smooth" });
  }

  function showRoute(route) {
    const { tab, resident, rolesView, section } = route;
    const onGroupView = !!rolesView;

    panels.forEach((panel) => {
      let show = false;
      if (onGroupView) {
        show = panel.id === "role";
      } else if (resident) {
        show = panel.id === "resident";
      } else if (tab === "residents") {
        show = panel.id === "residents";
      } else {
        show = panel.id === tab;
      }
      panel.classList.toggle("active", show);
      panel.hidden = !show;
    });

    document.querySelectorAll(".main-nav .nav-link[data-tab]").forEach((link) => {
      const activeTab = resident || onGroupView ? "residents" : tab;
      link.classList.toggle("active", link.dataset.tab === activeTab);
    });

    document.querySelectorAll(".residents-subnav-link").forEach((link) => {
      const linkSection = link.dataset.section;
      const active = onGroupView
        ? linkSection === "roles"
        : !resident && tab === "residents" && section === linkSection;
      link.classList.toggle("active", active);
    });

    if (rolesView?.kind === "role") {
      currentResidentProfile = null;
      renderRolePage(rolesView.id);
      document.title = `${roleTitleById(rolesView.id) || rolesView.id} — Andaman Islands`;
      window.scrollTo(0, 0);
    } else if (rolesView?.kind === "committee") {
      currentResidentProfile = null;
      renderCommitteePage(rolesView.id);
      const c = getCommitteeById(rolesView.id);
      document.title = `${c?.title || "Committee"} — Andaman Islands`;
      window.scrollTo(0, 0);
    } else if (rolesView?.kind === "politburo") {
      currentResidentProfile = null;
      renderPolitburoPage();
      document.title = "Politburo — Andaman Islands";
      window.scrollTo(0, 0);
    } else if (rolesView?.kind === "index") {
      currentResidentProfile = null;
      renderRolesIndex();
      document.title = "Party roles — Andaman Islands";
      window.scrollTo(0, 0);
    } else if (rolesView?.kind === "missing") {
      currentResidentProfile = null;
      currentRolesView = null;
      document.getElementById("role").innerHTML =
        `<div class="card"><p>Page not found.</p><a href="#roles" data-tab="residents">← Party roles</a></div>`;
      document.title = "Not found — Andaman Islands";
      window.scrollTo(0, 0);
    } else if (resident) {
      currentRolesView = null;
      renderResidentProfile(resident);
      document.title = `${resident} — Andaman Islands`;
      window.scrollTo(0, 0);
    } else {
      currentResidentProfile = null;
      currentRolesView = null;
      document.title =
        tab === "home"
          ? "Andaman Islands — Official Nation Site"
          : `Andaman Islands — ${TAB_LABELS[tab] || "Home"}`;
      if (section && (tab === "home" || tab === "residents")) {
        requestAnimationFrame(() => scrollToSection(section));
      } else {
        window.scrollTo(0, 0);
      }
    }

    let desiredHash = section || tab;
    if (resident) desiredHash = `residents/${encodeURIComponent(resident)}`;
    else if (rolesView?.kind === "role") desiredHash = `roles/${encodeURIComponent(rolesView.id)}`;
    else if (rolesView?.kind === "committee") desiredHash = `roles/${encodeURIComponent(rolesView.id)}`;
    else if (rolesView?.kind === "politburo") desiredHash = `roles/${POLITBURO_PAGE_ID}`;
    else if (rolesView?.kind === "index") desiredHash = "roles";
    if (location.hash.replace(/^#/, "") !== desiredHash) {
      history.replaceState(null, "", "#" + desiredHash);
    }

    mainNav?.classList.remove("open");
    navToggle?.setAttribute("aria-expanded", "false");
  }

  function navigate(tabOrEvent) {
    if (typeof tabOrEvent === "string") {
      location.hash = tabOrEvent;
      return;
    }
    const link = tabOrEvent.currentTarget;
    const tab = link.dataset.tab;
    const resident = link.dataset.resident;
    if (resident) {
      location.hash = `residents/${encodeURIComponent(resident)}`;
    } else if (tab) {
      location.hash = tab;
    }
    tabOrEvent.preventDefault();
  }

  document.addEventListener("click", (e) => {
    const a = e.target.closest(
      "a[data-tab], a[data-section], a[data-resident], a[data-role], a[data-group], a[href^='#residents/'], a[href^='#roles/'], a[href^='#roles'], a[href^='#section-'], a[href^='#residents-']"
    );
    if (!a || a.target === "_blank") return;
    const href = a.getAttribute("href");
    if (!href?.startsWith("#")) return;
    e.preventDefault();
    location.hash = href.slice(1);
  });

  window.addEventListener("hashchange", () => showRoute(parseRoute()));

  navToggle?.addEventListener("click", () => {
    const open = mainNav.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(open));
  });

  const pyramidEl = document.getElementById("party-pyramid");
  if (pyramidEl) renderPartyPyramid(pyramidEl);

  const residentsGrid = document.getElementById("residents-grid");
  if (residentsGrid) renderResidentsGrid(residentsGrid);

  const contributorsGrid = document.getElementById("contributors-grid");
  if (contributorsGrid) renderContributorsGrid(contributorsGrid);

  const banoraFull = document.getElementById("banora-leaderboard");
  if (banoraFull) renderBanoraTable(banoraFull);

  const banoraHome = document.getElementById("home-banora-preview");
  if (banoraHome) renderBanoraTable(banoraHome, 5);

  const homeMarquee = document.getElementById("home-residents-marquee");
  if (homeMarquee) renderHomeResidentsMarquee(homeMarquee);

  const residentsPageMarquee = document.getElementById("residents-page-marquee");
  if (residentsPageMarquee) renderHomeResidentsMarquee(residentsPageMarquee);

  renderCommodityTicker();
  renderHomeTimesPreview();
  renderTimesPage();
  renderRoadmapPage();

  renderHomeStats();
  updateStatsSourceIndicator();
  updatePageLastUpdates();
  loadEarthPolCache();

  document.getElementById("year").textContent = new Date().getFullYear();

  showRoute(parseRoute());
})();
