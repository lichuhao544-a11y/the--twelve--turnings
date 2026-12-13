'use strict';
const CHAPTER_COUNT = 12;
const TOWERS_PER_CHAPTER = 8;
const FLOORS_PER_TOWER = 4;
const RELICS_PER_TOWER = 3;
const MEDALS_PER_TOWER = 4;
const TOTAL_TOWERS = CHAPTER_COUNT * TOWERS_PER_CHAPTER;
const TOTAL_FLOORS = TOTAL_TOWERS * FLOORS_PER_TOWER;
const TOTAL_RELICS = TOTAL_TOWERS * RELICS_PER_TOWER;
const TOTAL_MEDALS = TOTAL_TOWERS * MEDALS_PER_TOWER;

const CHAPTERS = [
  { id: 0, roman: 'I', title: 'Sun Courts', biome: 0, grid: 6 },
  { id: 1, roman: 'II', title: 'Meridian Steps', biome: 0, grid: 6 },
  { id: 2, roman: 'III', title: 'Amber Orrery', biome: 0, grid: 6 },
  { id: 3, roman: 'IV', title: 'Tidal Arcade', biome: 1, grid: 6 },
  { id: 4, roman: 'V', title: 'Pearl Reach', biome: 1, grid: 6 },
  { id: 5, roman: 'VI', title: 'Echo Harbour', biome: 1, grid: 6 },
  { id: 6, roman: 'VII', title: 'Frostglass', biome: 2, grid: 7 },
  { id: 7, roman: 'VIII', title: 'North Spire', biome: 2, grid: 7 },
  { id: 8, roman: 'IX', title: 'Crystal Choir', biome: 2, grid: 7 },
  { id: 9, roman: 'X', title: 'Laurel Rise', biome: 3, grid: 7 },
  { id: 10, roman: 'XI', title: 'Hanging Vale', biome: 3, grid: 7 },
  { id: 11, roman: 'XII', title: 'Verdant Crown', biome: 3, grid: 7 }
];

// 12 chapters x 8 named labyrinths = 96 towers (384 turning floors, 288 relics, 384 medals).
// Slot 0 of each chapter keeps the original handcrafted tower intact; slots 1-7 are
// deterministically generated and verified by solver.js with minimum turns >= 2.
// Tuple: [name, seed, n, period, lockCode, engines, loop, turnPar, minSteps]
const TOWER_CATALOG = [
  // Chapter I — Sun Courts (6x6, Sun Courts)
  ['Sun Court', 176, 6, 12, '111', '', false, 3, 24],
  ['Sundial Terrace', 10017, 6, 12, '121', '', false, 4, 27],
  ['Gilded Cloister', 10054, 6, 12, '211', '', false, 4, 24],
  ['Brass Gallery', 10091, 6, 11, '112', '', false, 4, 21],
  ['Noon Pavilion', 10128, 6, 11, '122', 'brittle', false, 5, 26],
  ['Solstice Walk', 10165, 6, 11, '212', 'brittle', false, 5, 21],
  ['Saffron Arch', 10202, 6, 11, '221', 'brittle', false, 5, 33],
  ['Ochre Belfry', 10239, 6, 11, '222', 'brittle', false, 6, 34],

  // Chapter II — Meridian Steps (6x6, Sun Courts)
  ['Meridian Steps', 328, 6, 11, '121', 'brittle', false, 4, 25],
  ['Limestone Gate', 11017, 6, 11, '112', 'brittle', false, 4, 21],
  ['Chalk Arcade', 11054, 6, 11, '211', 'brittle', false, 4, 28],
  ['Plinth Stair', 11091, 6, 10, '122', 'brittle guard', false, 5, 26],
  ['Quarry Arch', 11128, 6, 10, '212', 'brittle guard', false, 5, 23],
  ['Cinder Vault', 11165, 6, 10, '221', 'brittle tide', false, 5, 31],
  ['Fracture Hall', 11202, 6, 10, '122', 'brittle guard', false, 5, 26],
  ['Sandstone Keep', 11239, 6, 10, '222', 'guard brittle', false, 6, 28],

  // Chapter III — Amber Orrery (6x6, Sun Courts)
  ['Amber Orrery', 514, 6, 10, '211', 'guard brittle', false, 4, 20],
  ['Watchman Court', 12017, 6, 10, '121', 'guard brittle', false, 4, 27],
  ['Lantern Parapet', 12054, 6, 10, '112', 'guard brittle', false, 4, 21],
  ['Bronze Sentry', 12091, 6, 10, '212', 'guard brittle tide', false, 5, 23],
  ['Vesper Gallery', 12128, 6, 10, '122', 'guard brittle dark', false, 5, 36],
  ['Citrine Turret', 12165, 6, 9, '221', 'guard brittle mirror', false, 5, 27],
  ['Clockwork Cloister', 12202, 6, 9, '212', 'guard brittle tide', false, 5, 23],
  ['Sunburst Keep', 12239, 6, 9, '222', 'guard brittle mirror', true, 10, 36],

  // Chapter IV — Tidal Arcade (6x6, Tidal Isles)
  ['Tidal Arcade', 948, 6, 10, '112', 'tide guard', false, 4, 27],
  ['Brine Causeway', 13017, 6, 10, '121', 'tide guard', false, 4, 29],
  ['Sluice Pier', 13054, 6, 10, '211', 'tide brittle', false, 4, 32],
  ['Saltwater Steps', 13091, 6, 10, '122', 'tide guard brittle', false, 5, 26],
  ['Coral Jetty', 13128, 6, 9, '212', 'tide guard mirror', false, 5, 27],
  ['Estuary Arch', 13165, 6, 9, '221', 'tide guard dark', false, 5, 27],
  ['Shoal Pavilion', 13202, 6, 9, '122', 'tide brittle mirror', false, 5, 26],
  ['Breakwater Hall', 13239, 6, 9, '222', 'tide guard brittle', false, 6, 30],

  // Chapter V — Pearl Reach (6x6, Tidal Isles)
  ['Pearl Reach', 1201, 6, 9, '221', 'tide mirror dark', false, 5, 23],
  ['Nacre Basin', 14017, 6, 9, '122', 'tide mirror dark', false, 5, 24],
  ['Glass Lagoon', 14054, 6, 9, '212', 'tide mirror brittle', false, 5, 31],
  ['Moonlit Quay', 14091, 6, 9, '121', 'tide dark guard', false, 4, 31],
  ['Prism Cove', 14128, 6, 9, '221', 'mirror dark brittle', false, 5, 25],
  ['Sunken Rotunda', 14165, 6, 9, '212', 'tide mirror dark guard', false, 5, 23],
  ['Silvered Cistern', 14202, 6, 9, '122', 'tide mirror dark brittle', false, 5, 25],
  ['Lowtide Spire', 14239, 6, 9, '222', 'tide mirror dark guard', false, 6, 32],

  // Chapter VI — Echo Harbour (6x6, Tidal Isles)
  ['Echo Harbour', 2055, 6, 9, '122', 'mirror tide brittle', true, 9, 42],
  ['Bellbuoy Vault', 15017, 6, 9, '121', 'mirror tide guard', true, 8, 39],
  ['Whisper Locks', 15054, 6, 9, '212', 'mirror tide dark', true, 9, 43],
  ['Seafoam Cloister', 15091, 6, 9, '221', 'tide brittle guard', true, 9, 39],
  ['Reef Bastion', 15128, 6, 8, '122', 'mirror tide brittle guard', true, 9, 34],
  ['Driftwood Court', 15165, 6, 8, '212', 'mirror tide dark brittle', true, 9, 33],
  ['Maelstrom Deck', 15202, 6, 8, '221', 'mirror tide dark guard', true, 9, 37],
  ['Harbour Beacon', 15239, 6, 8, '222', 'mirror tide brittle dark', true, 10, 44],

  // Chapter VII — Frostglass (7x7, Ice Gardens)
  ['Frostglass', 3376, 7, 10, '121', 'ice wind', false, 4, 33],
  ['Rime Terrace', 16017, 7, 10, '211', 'ice wind', false, 4, 25],
  ['Glacier Flume', 16054, 7, 10, '112', 'ice wind brittle', false, 4, 27],
  ['Zephyr Ledge', 16091, 7, 9, '122', 'ice wind guard', false, 5, 33],
  ['Icicle Arcade', 16128, 7, 9, '212', 'ice wind tide', false, 5, 27],
  ['Hoarfrost Walk', 16165, 7, 9, '221', 'ice wind mirror', false, 5, 25],
  ['Squall Bridge', 16202, 7, 9, '122', 'ice wind dark', false, 5, 39],
  ['Hailstone Court', 16239, 7, 9, '222', 'ice wind guard brittle', false, 6, 33],

  // Chapter VIII — North Spire (7x7, Ice Gardens)
  ['North Spire', 3742, 7, 9, '212', 'wind ice dark guard', false, 5, 31],
  ['Boreal Watch', 17017, 7, 9, '122', 'wind ice dark guard', false, 5, 31],
  ['Shiver Bastion', 17054, 7, 9, '221', 'wind ice dark brittle', false, 5, 31],
  ['Pale Observatory', 17091, 7, 9, '212', 'wind ice mirror dark', false, 5, 26],
  ['Gale Rampart', 17128, 7, 8, '122', 'wind ice guard iris', false, 5, 31],
  ['Snowdrift Vault', 17165, 7, 8, '221', 'wind ice tide guard', false, 5, 35],
  ['Polar Lantern', 17202, 7, 8, '212', 'wind ice dark iris', false, 5, 35],
  ['Tundra Belfry', 17239, 7, 8, '222', 'wind ice dark guard mirror', false, 6, 33],

  // Chapter IX — Crystal Choir (7x7, Ice Gardens)
  ['Crystal Choir', 4567, 7, 8, '222', 'dark ice mirror iris', true, 10, 44],
  ['Quartz Nave', 18017, 7, 8, '122', 'dark ice mirror iris', true, 9, 67],
  ['Prism Belfry', 18054, 7, 8, '212', 'dark ice wind iris', true, 9, 57],
  ['Chime Cloister', 18091, 7, 8, '221', 'ice mirror iris guard', true, 9, 63],
  ['Shatter Arch', 18128, 7, 8, '212', 'dark ice iris brittle', true, 9, 47],
  ['Aurora Gallery', 18165, 7, 8, '122', 'dark ice mirror iris wind', true, 9, 48],
  ['Diamond Vault', 18202, 7, 8, '221', 'dark ice mirror iris guard', true, 9, 58],
  ['Starlight Spire', 18239, 7, 7, '222', 'dark ice mirror iris wind brittle', true, 10, 51],

  // Chapter X — Laurel Rise (7x7, Vine Temples)
  ['Laurel Rise', 5037, 7, 8, '212', 'iris guard tide wind', false, 5, 29],
  ['Ivy Colonnade', 19017, 7, 8, '122', 'iris guard tide wind', false, 5, 33],
  ['Mossy Terrace', 19054, 7, 8, '221', 'iris guard tide brittle', false, 5, 33],
  ['Fern Pergola', 19091, 7, 8, '212', 'iris tide wind mirror', false, 5, 29],
  ['Bramble Gate', 19128, 7, 8, '122', 'iris guard wind ice', false, 5, 37],
  ['Orchard Steps', 19165, 7, 7, '221', 'iris guard tide dark', false, 5, 35],
  ['Canopy Arch', 19202, 7, 7, '212', 'iris guard tide wind brittle', false, 5, 29],
  ['Thicket Pavilion', 19239, 7, 7, '222', 'iris guard tide wind mirror', false, 6, 33],

  // Chapter XI — Hanging Vale (7x7, Vine Temples)
  ['Hanging Vale', 6089, 7, 7, '221', 'tide guard mirror iris brittle', true, 9, 52],
  ['Trellis Crossing', 20017, 7, 7, '122', 'tide guard mirror iris brittle', true, 9, 57],
  ['Lichen Vault', 20054, 7, 7, '212', 'tide guard mirror iris dark', true, 9, 35],
  ['Dewdrop Cloister', 20091, 7, 7, '221', 'tide guard iris brittle wind', true, 9, 73],
  ['Rootbound Keep', 20128, 7, 7, '212', 'tide mirror iris brittle ice', true, 9, 49],
  ['Grove Rotunda', 20165, 7, 7, '122', 'tide guard mirror iris dark wind', true, 9, 65],
  ['Willow Rampart', 20202, 7, 7, '221', 'tide guard mirror iris brittle ice', true, 9, 72],
  ['Emerald Belfry', 20239, 7, 7, '222', 'tide guard mirror iris brittle dark', true, 10, 65],

  // Chapter XII — Verdant Crown (7x7, Vine Temples)
  ['Verdant Crown', 7340, 7, 6, '222', 'guard tide ice wind dark brittle iris mirror', true, 10, 53],
  ['Solstice Canopy', 21017, 7, 7, '122', 'guard tide ice wind dark brittle iris', true, 9, 47],
  ['Astrolabe Vault', 21054, 7, 7, '212', 'guard tide ice wind dark iris mirror', true, 9, 57],
  ['Briar Sanctuary', 21091, 7, 7, '221', 'guard tide ice wind brittle iris mirror', true, 9, 54],
  ['Zenith Trellis', 21128, 7, 6, '212', 'guard tide ice wind dark brittle iris mirror', true, 9, 51],
  ['Clockwork Grove', 21165, 7, 6, '122', 'guard tide ice wind dark brittle iris mirror', true, 9, 56],
  ['Celestial Arbor', 21202, 7, 6, '221', 'guard tide ice wind dark brittle iris mirror', true, 9, 58],
  ['Twelfth Turning', 21239, 7, 6, '222', 'guard tide ice wind dark brittle iris mirror', true, 10, 48]
];

function buildCampaign() {
  return TOWER_CATALOG.map(([name, seed, n, period, code, list, loop, turnPar, minSteps], i) => {
    const chapter = Math.floor(i / TOWERS_PER_CHAPTER);
    const slot = i % TOWERS_PER_CHAPTER;
    const chapterInfo = CHAPTERS[chapter];
    const stepPar = minSteps + Math.ceil(minSteps * 0.28);
    const timePar = Math.ceil(35 + minSteps * 1.4 + turnPar * 5);
    return {
      name,
      seed,
      n,
      period,
      locks: [...code].map(Number),
      engines: list ? list.split(' ') : [],
      loop,
      biome: chapterInfo.biome,
      chapter,
      chapterRoman: chapterInfo.roman,
      chapterTitle: chapterInfo.title,
      slot,
      handcrafted: slot === 0,
      par: { turns: turnPar, steps: stepPar, time: timePar, minSteps },
      index: i,
      key: 'tower-' + seed
    };
  });
}

const campaign = buildCampaign();

function chapterTowers(chapterIndex) {
  const start = chapterIndex * TOWERS_PER_CHAPTER;
  return campaign.slice(start, start + TOWERS_PER_CHAPTER);
}

function challenge(kind, seed, round = 1) {
  const base = campaign[(seed + round * 7) % campaign.length];
  return {
    ...base,
    key: kind + '-' + seed + '-' + round,
    kind,
    round,
    seed: (seed + round * 271) >>> 0,
    origin: seed,
    name: kind === 'daily' ? 'Daily Orbit' : 'Orbit ' + round
  };
}

if (typeof module !== 'undefined') {
  campaign.CHAPTERS = CHAPTERS;
  campaign.CHAPTER_COUNT = CHAPTER_COUNT;
  campaign.TOWERS_PER_CHAPTER = TOWERS_PER_CHAPTER;
  campaign.TOTAL_TOWERS = TOTAL_TOWERS;
  campaign.TOTAL_FLOORS = TOTAL_FLOORS;
  campaign.TOTAL_RELICS = TOTAL_RELICS;
  campaign.TOTAL_MEDALS = TOTAL_MEDALS;
  campaign.chapterTowers = chapterTowers;
  campaign.challenge = challenge;
  module.exports = campaign;
}
