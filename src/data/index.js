export const RULES = Object.freeze({
  lanes: 4,
  columns: 5,
  playerColumns: 2,
  enemyFrontColumn: 2,
  enemySpawnColumn: 3,
  previewColumn: 4,
  startingHealth: 3,
  startingHandSize: 4,
  maxSpawnRounds: 5,
  maxTurns: 8,
  breathHealth: 1,
});

export const ENEMY_TYPES = Object.freeze({
  slime: Object.freeze({
    name: "Slime",
    icon: "🟣",
    health: 2,
    attack: 1,
  }),
});

export const BIOMES = Object.freeze([
  "Bosque de Bruma",
  "Ciénaga Silente",
  "Tierras Ceniza",
  "Cumbre Velada",
]);

export const CARDS = Object.freeze({
  sprout: Object.freeze({
    id: "sprout",
    name: "Dardohoja",
    icon: "🌱",
    description: "Ataca al slime más cercano.",
    sacrifices: 1,
    attack: 1,
    health: 2,
  }),
  moss: Object.freeze({
    id: "moss",
    name: "Musgoguardia",
    icon: "🌿",
    description: "Resiste y protege el carril.",
    sacrifices: 2,
    attack: 0,
    health: 5,
  }),
  breath: Object.freeze({
    id: "breath",
    name: "Aliento",
    icon: "🍃",
    description: "Unidad gratuita: colócala en una casilla libre.",
    sacrifices: 0,
    attack: 0,
    health: RULES.breathHealth,
    temporary: true,
  }),
});

export const STARTING_DECK = Object.freeze([
  "sprout", "sprout", "sprout", "sprout", "sprout", "sprout",
  "moss", "moss", "moss", "moss",
]);
