/** Nation data — edit here to update roles, residents, and leaderboards */
window.AndamanData = {
  motto: "Purpose is our Currency. Work is our Liberty.",
  capital: "Rangat",
  mapUrl:
    "https://earthpol.com/map/#world:31677.2618034712:0:-4360.396481617448:500:0:0:0:1:flat",

  /** Nation overview — live values from EarthPol when fetch works; else these defaults */
  nationUuid: "be414673-a3e6-4720-a3e2-0533de3fe640",
  nationStats: {
    /** Omit residents/ministers to auto-count from residents list when not live */
    towns: 1,
    residents: 18,
    claimedChunks: 649,
    balance: 282,
    balanceCurrency: "§",
    capital: "Rangat",
    sampledAt: "2026-05-22T09:00:01.000Z",
  },

  /** Linked roles use `roleId` keys from party tree */
  residents: {
    TheGoldenCowZ: {
      displayName: "TheGoldenCowZ",
      nationRank: "King",
      partyRoleId: "general-secretary",
      bio: "Founder and General Secretary of the Andamese Party. Leads Andaman Islands from the capital Rangat.",
      joined: "Mar 2026",
      portfolio: [],
    },
    Gisa1327: {
      displayName: "Gisa1327",
      nationRank: "Minister",
      partyRoleId: "minister-peacekeepers",
      bio: "Minister of PeaceKeepers (General). Chairs the PeaceKeepers Central Committee.",
      joined: "Mar 2026",
      portfolio: [],
    },
    Filip_pipe: {
      displayName: "Filip_pipe",
      nationRank: "Minister",
      partyRoleId: "minister-finance",
      bio: "Minister of Finance (interim). Chairs the Finance Central Committee and Rangat financial district build.",
      joined: "2026",
    },
    Zaksmak8113: {
      displayName: "Zaksmak8113",
      nationRank: "Minister",
      partyRoleId: "minister-agriculture",
      bio: "Minister of Agriculture. Chairs the Agriculture Central Committee.",
      joined: "Mar 2026",
      portfolio: [],
    },
    Jfizzle9000: {
      displayName: "Jfizzle9000",
      nationRank: "Minister",
      partyRoleId: "minister-culture",
      bio: "Minister of Culture. Chairs the Culture Central Committee.",
      joined: "2026",
    },
    Zumba__: {
      displayName: "Zumba__",
      nationRank: "Minister",
      partyRoleId: "minister-urban",
      bio: "Minister of Urban Development. Chairs the Urban Development Central Committee.",
      joined: "Mar 2026",
      portfolio: [],
    },
    Giasaspaidiamou: { displayName: "Giasaspaidiamou", nationRank: "Resident", partyRoleId: null, bio: "", joined: "2026" },
    CejjyMan: { displayName: "CejjyMan", nationRank: "Resident", partyRoleId: null, bio: "", joined: "2026" },
    ender_hysteria: { displayName: "ender_hysteria", nationRank: "Resident", partyRoleId: null, bio: "", joined: "2026" },
    DualVolcano2999: { displayName: "DualVolcano2999", nationRank: "Resident", partyRoleId: null, bio: "", joined: "2026" },
    Adeeeeeeeee12: { displayName: "Adeeeeeeeee12", nationRank: "Resident", partyRoleId: null, bio: "", joined: "2026" },
    "555oli": { displayName: "555oli", nationRank: "Resident", partyRoleId: null, bio: "", joined: "2026" },
    blademaster6579: { displayName: "blademaster6579", nationRank: "Resident", partyRoleId: null, bio: "", joined: "2026" },
    NURSINGhomes: { displayName: "NURSINGhomes", nationRank: "Resident", partyRoleId: null, bio: "", joined: "2026" },
    iKeyLogOMG: { displayName: "iKeyLogOMG", nationRank: "Resident", partyRoleId: null, bio: "", joined: "2026" },
    Russertlog: { displayName: "Russertlog", nationRank: "Resident", partyRoleId: null, bio: "", joined: "2026" },
    AidenGoblin: { displayName: "AidenGoblin", nationRank: "Resident", partyRoleId: null, bio: "", joined: "2026" },
    ProJam3: { displayName: "ProJam3", nationRank: "Resident", partyRoleId: null, bio: "", joined: "2026" },
    DJP130: { displayName: "DJP130", nationRank: "Resident", partyRoleId: null, bio: "", joined: "2026" },
    rudzis: {
      displayName: "rudzis",
      nationRank: "Former resident",
      former: true,
      partyRoleId: null,
      bio: "Former Andaman Islands contributor. Designed the nation flag.",
      joined: "Mar 2026",
      portfolio: [
        {
          src: "assets/andaman-flag.png",
          caption: "Creator of the Andaman Islands nation flag",
        },
      ],
    },
  },

  party: {
    generalSecretary: {
      roleId: "general-secretary",
      title: "General Secretary",
      subtitle: "King of Andaman Islands",
      player: "TheGoldenCowZ",
    },
    politburo: [
      {
        roleId: "minister-finance",
        title: "Minister of Finance",
        player: "Filip_pipe",
        note: "Chairs Finance Committee (interim)",
        committeeId: "committee-finance",
      },
      {
        roleId: "nation-ambassador",
        title: "Nation Ambassador",
        player: null,
        note: "Diplomacy & allies",
      },
      {
        roleId: "minister-agriculture",
        title: "Minister of Agriculture",
        player: "Zaksmak8113",
        note: "Chairs Agriculture Committee",
        committeeId: "committee-agriculture",
      },
      {
        roleId: "minister-urban",
        title: "Minister of Urban Development",
        player: "Zumba__",
        note: "Chairs Urban Development Committee",
        committeeId: "committee-urban",
      },
      {
        roleId: "minister-peacekeepers",
        title: "Minister of PeaceKeepers (General)",
        player: "Gisa1327",
        note: "Chairs PeaceKeepers Committee",
        committeeId: "committee-peacekeepers",
      },
      {
        roleId: "minister-culture",
        title: "Minister of Culture",
        player: "Jfizzle9000",
        note: "Chairs Culture Committee",
        committeeId: "committee-culture",
      },
    ],
    staffRoles: {
      "mall-deepslate": { title: "Mall Stocker (Deepslate)", player: null },
      "stock-broker": { title: "Stock Broker", player: null },
      "netherite-miner": { title: "Netherite Miner", player: null },
      "builder-1": { title: "Builder", player: null },
      "builder-2": { title: "Builder", player: null },
      "times-writer": { title: "Andaman Times Writer", player: null },
      historian: { title: "Historian", player: null },
    },
    committees: [
      {
        id: "committee-finance",
        title: "Central Committee — Finance",
        ministerRoleId: "minister-finance",
        slots: [
          { roleId: "mall-deepslate", title: "Mall Stocker (Deepslate)", player: null },
          { roleId: "stock-broker", title: "Stock Broker", player: null },
          { roleId: "netherite-miner", title: "Netherite Miner", player: null },
          { roleId: "fin-clerk", title: "Treasury Clerk", player: null },
        ],
      },
      {
        id: "committee-culture",
        title: "Central Committee — Culture",
        ministerRoleId: "minister-culture",
        slots: [
          { roleId: "builder-1", title: "Builder", player: null },
          { roleId: "builder-2", title: "Builder", player: null },
          { roleId: "times-writer", title: "Andaman Times Writer", player: null },
          { roleId: "historian", title: "Historian", player: null },
        ],
      },
      {
        id: "committee-agriculture",
        title: "Central Committee — Agriculture",
        ministerRoleId: "minister-agriculture",
        slots: [
          { roleId: "ag-farmer-1", title: "Farmer", player: null },
          { roleId: "ag-farmer-2", title: "Farmer", player: null },
          { roleId: "ag-brewer", title: "Brewer", player: null },
          { roleId: "ag-restaurant", title: "Restaurant Runner", player: null },
        ],
      },
      {
        id: "committee-urban",
        title: "Central Committee — Urban Development",
        ministerRoleId: "minister-urban",
        slots: [
          { roleId: "ud-builder-1", title: "Builder", player: null },
          { roleId: "ud-builder-2", title: "Builder", player: null },
          { roleId: "ud-mall", title: "Mall Stocker", player: null },
          { roleId: "ud-infra", title: "Infrastructure Worker", player: null },
        ],
      },
      {
        id: "committee-peacekeepers",
        title: "Central Committee — PeaceKeepers",
        ministerRoleId: "minister-peacekeepers",
        slots: [
          { roleId: "pk-soldier-1", title: "Soldier", player: null },
          { roleId: "pk-soldier-2", title: "Soldier", player: null },
          { roleId: "pk-soldier-3", title: "Soldier", player: null },
          { roleId: "pk-soldier-4", title: "Soldier", player: null },
        ],
      },
    ],
    politburoIntro:
      "The Politburo Standing Committee leads Andaman Islands as one team: six ministers under the General Secretary, each chairing a Central Committee of four recruits. Ministers draw up the second-town charter, assign plots, and put committees into action—Urban plans the downtown, Agriculture opens the land, Culture defines what buildings are for, and Finance seeds the shop row. Message the relevant minister to enlist.",
    secondTown: {
      name: "Second town (agriculture district)",
      codename: "Committee-built settlement",
      goal:
        "Found a second nation town as a coordinated society build—not solo builds. Rangat stays the capital; the new site is an agriculture town with a planned downtown, working farms, shops, and public buildings everyone can use together.",
    },
  },

  /**
   * Central Committee pages — keyed by committee id (#roles/committee-finance, etc.).
   */
  committeeInstructions: {
    "committee-finance":
      "Finance chairs money for the nation and the second town. In Rangat: treasury, financial district, and mall exchange. For the new town: plan a shop row and market corner (general store, tool vendor, crop buy/sell), set prices with the Rangat parity board, and fund starter chests so residents can trade on day one. Recruits run shops, broker bulk deals, mine netherite for big purchases, and clerk the ledger.",
    "committee-culture":
      "Culture defines what buildings are for before walls go up. Publish a building program for the second town: downtown civic hall, housing terraces, barns and silos beside farm plots, tavern or meeting lodge, Andaman Times board, and small monuments that tie the town to Rangat. Recruits build exteriors with Urban, fit interiors (tables, archives, kitchens, notice boards), cover progress in the Times, and keep a nation history log.",
    "committee-agriculture":
      "Agriculture leads food for the nation and the second agriculture town. Wait for Urban’s plot plan, then clear and level land exactly where Urban marked roads, downtown, and farm belts—no freelancing plots. After downtown footprints and farm zones are signed off, start farms: fields, pens, compost, brew sheds, and delivery chests into town. Recruits farm, brew, run the restaurant stall, and haul surplus back to Rangat.",
    "committee-urban":
      "Urban is master planner and construction lead for the second town downtown. Produce a simple master plan: main road, town square, shop frontage, housing blocks, and farm belts on the edge—share with Agriculture before any clearing starts. Task builders with roads, platforms, bridges, and shell structures; pair with Culture on which building sits on which plot. Recruits build infrastructure, stock public mall shelves, and maintain lighting/redstone for the district.",
    "committee-peacekeepers":
      "PeaceKeepers secure the build and keep order while committees work. Patrol routes between Rangat and the new site, escort resource runs, and schedule Banora Bay events so residents stay practiced. For the second town: lit paths, safe storage for committee chests, and rally points if rival nations pass nearby. Recruits train, patrol, and help during minister work days.",
  },

  /**
   * Role instructions — keyed by roleId (edit text here; shown on #roles/… pages).
   */
  roleInstructions: {
    "general-secretary":
      "Set nation direction and keep the Politburo aligned on the second-town goal. Appoint ministers, approve the town charter, and chair check-ins so Urban, Agriculture, Culture, and Finance work from one plan—not separate passion projects. Escalations only; everyday recruitment stays with ministers.",
    "minister-finance":
      "Draw up the economic plan with the Politburo, activate the Finance Committee, and fund both capitals. Rangat: finish the financial district and exchange. Second town: commission the shop row, starter chests, and price list so the agriculture settlement has trade on opening day.",
    "nation-ambassador":
      "Hold diplomacy while the nation builds inward. Secure allies for bulk imports on Rangat’s main trade floor and announce the second town abroad when ministers are ready—do not leak plots before Urban publishes the plan.",
    "minister-agriculture":
      "Own the agriculture town’s food mission. With Urban, agree farm belts and access roads; do not clear land until Urban marks plots. After sign-off, mobilize the Agriculture Committee to clear, then plant and supply—farms follow planning, not the other way around.",
    "minister-urban":
      "Lead downtown and construction for the second town. Publish the master plan (roads, square, shop line, housing, farm edges), hand Agriculture their clear zones, and task your committee to build shells before Culture dresses interiors.",
    "minister-peacekeepers":
      "Activate PeaceKeepers for safe building: patrols on haul roads, event weekends at Banora Bay, and guards during minister work parties at the new site.",
    "minister-culture":
      "Publish what each building is for—civic hall, housing, barns, market arcade, memorial—and activate Culture recruits to detail interiors and nation story in the new town.",
    "mall-deepslate":
      "Stock Rangat mall shops and help prototype general-store layouts that Finance will copy in the second town market corner.",
    "stock-broker":
      "Broker bulk orders for construction materials and negotiated crop exports once farms go live.",
    "netherite-miner":
      "Mine netherite for treasury milestones (78 : 1 gold parity) and big-ticket town infrastructure.",
    "fin-clerk":
      "Run ledgers for Rangat exchange and the second town shop chests; post daily prices ministers approve.",
    "builder-1":
      "Culture builder: civic interiors, memorial alcoves, Times notice hall, and tavern fittings in the new town.",
    "builder-2":
      "Culture builder: pair on housing terraces, farmstead facades, and public art that faces the downtown square.",
    "times-writer":
      "Cover the society build in the Andaman Times—plot releases, committee work days, farm opening, and shop row launch.",
    historian:
      "Archive plans, minister charters, and before/after views of the second town for the nation record.",
    "ag-farmer-1":
      "After Urban clears the plan: prep soil in marked farm belts, plant staple crops, and fill committee chests.",
    "ag-farmer-2":
      "Rotate fields, tend animal pens, and haul food to downtown stalls once Culture opens the market building.",
    "ag-brewer":
      "Brew for farm committee and supply drinks for downtown opening and Banora weekends.",
    "ag-restaurant":
      "Run the town food counter and Rangat deliveries—first hot meals when downtown construction finishes.",
    "ud-builder-1":
      "Grade roads, town square, and shop frontage exactly per the Urban master plan.",
    "ud-builder-2":
      "Raise housing shells and farm lane fences; leave interior air space for Culture.",
    "ud-mall":
      "Stock public shelves in the downtown market shell and shared tool kiosks.",
    "ud-infra":
      "Lighting, bridges, redstone doors, and safe paths between farm belts and downtown.",
    "pk-soldier-1":
      "Patrol build site perimeter and escort resource carts from Rangat.",
    "pk-soldier-2":
      "Cover committee work days and keep tunnel–town routes clear for quick reinforcements.",
    "pk-soldier-3":
      "Train recruits on site and run drills before shop-row opening.",
    "pk-soldier-4":
      "Reserve for town-opening ceremony guard and Banora tournament weekends.",
  },

  /**
   * Former members & notable contributors (no longer active residents).
   * player: Minecraft username (optional — omit for anonymous)
   */
  previousContributors: [{ player: "rudzis", role: "Contributor" }],

  /**
   * Nation roadmap — edit phases and items in js/data.js.
   * status: "done" | "progress" | "planned"
   */
  roadmap: {
    intro:
      "We are building a society, not a scatter of solo bases. Rangat remains the capital; the nation goal is a second agriculture town with a real downtown, farms, shops, and public buildings—every committee has a chapter in the plan. Ministers draw it up and put Central Committees into action; recruits execute in order: Urban plans → Agriculture clears → builders raise shells → Culture fills purpose → Finance opens trade.",
    phases: [
      {
        id: "action",
        label: "In action now",
        items: [
          {
            status: "progress",
            title: "Financial district — Rangat",
            when: "Under construction",
            detail:
              "Finance Committee and Minister Filip_pipe finish Rangat’s treasury row and exchange—this is the economic template the second town’s shop corner will copy.",
          },
          {
            status: "progress",
            title: "Politburo charter — second town",
            when: "Planning",
            detail:
              "Ministers meet under the General Secretary to pick a site, name the agriculture town, and agree build order. No land clearing until Urban publishes the master plan.",
          },
        ],
      },
      {
        id: "second-town",
        label: "Second town society build",
        items: [
          {
            status: "planned",
            title: "1 · Urban — downtown & construction plan",
            when: "First milestone",
            detail:
              "Urban Development drafts roads, town square, shop frontage, housing blocks, and farm belts on the edge. Plan shared with Agriculture and Culture before any tools break ground.",
          },
          {
            status: "planned",
            title: "2 · Agriculture — clear land to Urban’s map",
            when: "After Urban sign-off",
            detail:
              "Agriculture Committee clears and levels only where Urban marked—access lanes, downtown footprint, and farm zones. No farms until clearing is done.",
          },
          {
            status: "planned",
            title: "3 · Builders — shells & infrastructure",
            when: "After clearing",
            detail:
              "Urban and Culture builders raise roads, square, market arcade shell, housing terraces, and barn frames. PeaceKeepers patrol haul routes from Rangat.",
          },
          {
            status: "planned",
            title: "4 · Culture — building program & interiors",
            when: "Parallel with shells",
            detail:
              "Culture publishes what each building is: civic hall, housing, barns, tavern/lodge, Times board, memorial. Recruits fit interiors—kitchens, archives, notice walls, tables.",
          },
          {
            status: "planned",
            title: "5 · Finance — shop row & starter economy",
            when: "Before opening",
            detail:
              "Finance stocks general store, tool vendor, and crop buy/sell chests with Rangat parity prices; clerks log the ledger.",
          },
          {
            status: "planned",
            title: "6 · Agriculture — farms go live",
            when: "After downtown footprint set",
            detail:
              "Farmers plant marked belts, run brew shed and restaurant counter, and feed the downtown market. Surplus routes to Rangat.",
          },
          {
            status: "planned",
            title: "7 · Town opening — nation work day",
            when: "Goal",
            detail:
              "Opening ceremony: shops trading, farms producing, civic hall in use, Banora Bay tournament that weekend. Second district officially online.",
          },
        ],
      },
      {
        id: "goal",
        label: "Nation goal",
        items: [
          {
            status: "progress",
            title: "Politburo + committees in action",
            when: "Ongoing",
            detail:
              "Each minister chairs a full Central Committee; recruits fill pyramid slots. Leadership draws plans, committees execute—Finance (shops), Urban (downtown/construction), Agriculture (land then farms), Culture (building purpose), PeaceKeepers (security).",
          },
          {
            status: "planned",
            title: "Two districts — Rangat + agriculture town",
            when: "After town opening",
            detail:
              "Rangat: capital, mall, financial district, international trade, Banora tunnel. New town: agriculture district with planned downtown, working farms, and committee-run shops—a place residents build together, using Rangat as blueprint.",
          },
        ],
      },
      {
        id: "done",
        label: "Foundation laid",
        items: [
          {
            status: "done",
            title: "Rangat mall — second floor & trade floors",
            when: "May 2026",
            detail:
              "Second floor for everyday buy/sell; main floor for international trade — template for how districts mix local and nation-scale commerce.",
          },
          {
            status: "done",
            title: "Banora Bay tunnel",
            when: "May 2026",
            detail:
              "Quick respawn route to the arena — PeaceKeepers and events ready when the nation schedules fights.",
          },
          {
            status: "done",
            title: "Party pyramid & nation site",
            when: "May 2026",
            detail:
              "Visible minister and committee slots, resident profiles, and live EarthPol stats so recruitment and roles are public.",
          },
        ],
      },
    ],
  },

  /** Banora Bay — PvP stats come from js/earthpol-cache.json (see scripts/sync-earthpol.mjs) */
  banoraBay: {
    name: "Banora Bay",
    tagline:
      "Official Andaman Islands PvP arena — tunnel access for quick respawn and upcoming events.",
  },

  /**
   * Andaman Times — edit articles and commodity prices here.
   * goldPrice = gold per 1 item. Ratios (items : 1 gold): diamond 12, iron 16, redstone 32, copper/coal/lapis 60.
   * Netherite anchor: 78g each.
   */
  andamanTimes: {
    commodities: {
      label: "Rangat Exchange",
      goldPerNetherite: 78,
      items: [
        { id: "netherite", label: "Netherite", goldPrice: 78.0, ratioLabel: "78g", changePct: 0, direction: "flat" },
        { id: "diamond", label: "Diamonds", goldPrice: 0.08333, ratioLabel: "12:1", changePct: 0, direction: "flat" },
        { id: "iron", label: "Iron", goldPrice: 0.0625, ratioLabel: "16:1", changePct: 0, direction: "flat" },
        { id: "redstone", label: "Redstone", goldPrice: 0.03125, ratioLabel: "32:1", changePct: 0, direction: "flat" },
        { id: "copper", label: "Copper", goldPrice: 0.01667, ratioLabel: "60:1", changePct: 0, direction: "flat" },
        { id: "coal", label: "Coal", goldPrice: 0.01667, ratioLabel: "60:1", changePct: 0, direction: "flat" },
        { id: "lapis", label: "Lapis", goldPrice: 0.01667, ratioLabel: "60:1", changePct: 0, direction: "flat" },
      ],
    },
    articles: [
      {
        id: "mall-deepslate-desk",
        date: "2026-05-22",
        dateLabel: "22 May 2026",
        tag: "Economy",
        featured: true,
        title: "Rangat mall opens second floor for everyday trade",
        byline: "By the Andaman Times editorial desk",
        excerpt:
          "The deepslate mall’s upper level is now open for buying and selling common items; the main floor stays dedicated to international trade.",
        body:
          "Merchants cut the ribbon on the mall’s second floor this week, stocking shop chests with everyday goods residents actually use — food, tools, building blocks, and other common items available to buy and sell in one place. The Finance Ministry’s public commodity board remains on the upper level, with live gold ticks for netherite, diamonds, and base metals. The main floor below is reserved for international trade: embassies, bulk imports, and cross-nation deals that ministers say should not compete with day-to-day resident shopping upstairs.",
      },
      {
        id: "banora-season-opens",
        date: "2026-05-22",
        dateLabel: "22 May 2026",
        tag: "Banora Bay",
        featured: false,
        title: "Banora Bay tunnel opens for quick respawn and future events",
        byline: "By the Andaman Times sports desk",
        excerpt:
          "A new tunnel links the arena to Rangat, cutting travel time after a death and clearing the way for scheduled nation events.",
        body:
          "PeaceKeepers have finished the Banora Bay tunnel, giving fighters a direct route back to the archipelago arena after respawn instead of a long overland trek. Nation sports staff say the link will support quick turnarounds during ladders and scrimmages. Ministers are already pencilling future events — open queues, themed fight nights, and seasonal tournaments — now that access is reliable. KitPvP leaderboards on EarthPol Observatory will continue to track resident stats as sign-ups grow.",
      },
    ],
  },
};
