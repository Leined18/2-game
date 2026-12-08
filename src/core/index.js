import { CARDS, ENEMY_TYPES, RULES, STARTING_DECK } from "../data/index.js";
import { createRng, shuffle } from "../shared/index.js";

function drawCard(state) {
  if (state.deck.length === 0) {
    state.deck = shuffle(state.discard, state.random);
    state.discard = [];
  }
  const cardId = state.deck.pop();
  if (cardId) {
    state.hand.push({ instanceId: `card-${state.nextCardId++}`, cardId });
  }
}

function hasFreePlayerSlot(state) {
  for (let lane = 0; lane < RULES.lanes; lane += 1) {
    for (let column = 0; column < RULES.playerColumns; column += 1) {
      if (!state.plants.some((plant) => plant.lane === lane && plant.column === column)) {
        return true;
      }
    }
  }
  return false;
}

function generateBreath(state) {
  if (!hasFreePlayerSlot(state) || state.hand.some((card) => card.cardId === "breath")) {
    return;
  }
  state.hand.push({ instanceId: `card-${state.nextCardId++}`, cardId: "breath" });
}

function expireUnplacedBreath(state) {
  state.hand = state.hand.filter((card) => card.cardId !== "breath");
}

function chooseEnemyPreview(state) {
  return {
    lane: Math.floor(state.random() * RULES.lanes),
    column: RULES.enemySpawnColumn,
    type: "slime",
  };
}

function createEnemy(state) {
  const preview = state.nextEnemy;
  const definition = preview && ENEMY_TYPES[preview.type];
  if (
    !preview
    || !definition
    || state.enemies.some(
      (enemy) => enemy.lane === preview.lane && enemy.column === RULES.enemySpawnColumn,
    )
  ) {
    return false;
  }

  state.enemies.push({
    id: `slime-${state.nextEnemyId++}`,
    ...preview,
    health: definition.health,
    attack: definition.attack,
  });
  state.enemiesSpawned += 1;
  state.nextEnemy = null;
  return true;
}

function updateEnemyPreview(state) {
  state.nextEnemy = state.enemiesSpawned < RULES.maxSpawnRounds
    ? chooseEnemyPreview(state)
    : null;
}

export function createGame(seed = Date.now()) {
  const state = {
    seed,
    random: createRng(seed),
    turn: 1,
    health: RULES.startingHealth,
    status: "playing",
    message: "Un slime desciende por la ruta. Prepara la defensa del viajero.",
    hand: [],
    deck: shuffle(STARTING_DECK, createRng(seed)),
    discard: [],
    plants: [],
    enemies: [],
    enemiesSpawned: 0,
    nextEnemy: null,
    selectedCardInstanceId: null,
    selectedSacrificeIds: [],
    nextCardId: 1,
    nextPlantId: 1,
    nextEnemyId: 1,
  };

  for (let index = 0; index < RULES.startingHandSize; index += 1) {
    drawCard(state);
  }
  state.nextEnemy = chooseEnemyPreview(state);
  generateBreath(state);
  return state;
}

export function selectCard(state, instanceId) {
  const card = state.hand.find((item) => item.instanceId === instanceId);
  if (state.status !== "playing" || !card) {
    return false;
  }
  state.selectedCardInstanceId = instanceId;
  state.selectedSacrificeIds = [];
  const definition = CARDS[card.cardId];
  state.message = definition.sacrifices
    ? `Seleccionada: ${definition.name}. Marca ${definition.sacrifices} unidad(es) para sacrificar y elige dónde colocarla.`
    : `Seleccionado: ${definition.name}. Elige una casilla libre.`;
  return true;
}

export function toggleSacrifice(state, plantId) {
  const selectedCard = state.hand.find(
    (card) => card.instanceId === state.selectedCardInstanceId,
  );
  const definition = selectedCard && CARDS[selectedCard.cardId];
  const plant = state.plants.find((item) => item.id === plantId);
  if (state.status !== "playing" || !definition || definition.sacrifices === 0 || !plant) {
    state.message = "Selecciona una carta que requiera sacrificios y una unidad aliada.";
    return false;
  }

  const selected = state.selectedSacrificeIds;
  const selectedIndex = selected.indexOf(plantId);
  if (selectedIndex >= 0) {
    selected.splice(selectedIndex, 1);
  } else if (selected.length >= definition.sacrifices) {
    state.message = `Esta carta requiere exactamente ${definition.sacrifices} sacrificio(s).`;
    return false;
  } else {
    selected.push(plantId);
  }

  state.message = `Sacrificios seleccionados: ${selected.length}/${definition.sacrifices}.`;
  return true;
}

export function clearSelection(state) {
  state.selectedCardInstanceId = null;
  state.selectedSacrificeIds = [];
  state.message = "Selección cancelada.";
}

export function placeSelectedCard(state, lane, column) {
  const cardIndex = state.hand.findIndex(
    (item) => item.instanceId === state.selectedCardInstanceId,
  );
  const card = state.hand[cardIndex];
  if (state.status !== "playing" || !card) {
    state.message = "Selecciona una carta antes de elegir una casilla.";
    return false;
  }

  const definition = CARDS[card.cardId];
  if (
    !Number.isInteger(lane)
    || !Number.isInteger(column)
    || lane < 0
    || lane >= RULES.lanes
    || column < 0
    || column >= RULES.columns
  ) {
    state.message = "Esa casilla está fuera del jardín.";
    return false;
  }
  if (column >= RULES.playerColumns) {
    state.message = "Los guardianes solo pueden colocarse en la zona inferior.";
    return false;
  }
  if (state.plants.some((plant) => plant.lane === lane && plant.column === column)) {
    const target = state.plants.find(
      (plant) => plant.lane === lane && plant.column === column,
    );
    if (!state.selectedSacrificeIds.includes(target.id)) {
      state.message = "Casilla ocupada: selecciónala como sacrificio para reemplazar la unidad.";
      return false;
    }
  }
  if (state.selectedSacrificeIds.length !== definition.sacrifices) {
    state.message = `Selecciona exactamente ${definition.sacrifices} unidad(es) para pagar esta carta.`;
    return false;
  }

  const selectedSacrifices = new Set(state.selectedSacrificeIds);
  state.plants = state.plants.filter((plant) => !selectedSacrifices.has(plant.id));
  state.plants.push({
    id: `plant-${state.nextPlantId++}`,
    cardId: definition.id,
    lane,
    column,
    health: definition.health,
    attack: definition.attack,
  });
  if (!definition.temporary) {
    state.discard.push(card.cardId);
  }
  state.hand.splice(cardIndex, 1);
  state.selectedCardInstanceId = null;
  state.selectedSacrificeIds = [];
  state.message = definition.temporary
    ? `El Aliento acompaña al viajero por el carril ${lane + 1}.`
    : `${definition.name} acompaña al viajero por el carril ${lane + 1}.`;
  return true;
}

function resolveCombat(state) {
  for (const plant of state.plants) {
    if (plant.attack === 0) {
      continue;
    }
    const target = state.enemies
      .filter((enemy) => enemy.lane === plant.lane && enemy.column > plant.column)
      .sort((left, right) => left.column - right.column)[0];
    if (target) {
      target.health -= plant.attack;
    }
  }
  state.enemies = state.enemies.filter((enemy) => enemy.health > 0);

  for (const enemy of state.enemies) {
    if (enemy.column === RULES.enemySpawnColumn) {
      const frontOccupied = state.enemies.some(
        (other) => other.id !== enemy.id
          && other.lane === enemy.lane
          && other.column === RULES.enemyFrontColumn,
      );
      if (!frontOccupied) {
        enemy.column = RULES.enemyFrontColumn;
      }
    }

    if (enemy.column !== RULES.enemyFrontColumn) {
      continue;
    }

    const target = state.plants
      .filter((plant) => plant.lane === enemy.lane && plant.column < enemy.column)
      .sort((left, right) => right.column - left.column)[0];
    if (target) {
      target.health -= enemy.attack;
    } else {
      state.health -= 1;
    }
  }
  state.plants = state.plants.filter((plant) => plant.health > 0);
}

export function endTurn(state) {
  if (state.status !== "playing") {
    return false;
  }

  state.selectedCardInstanceId = null;
  state.selectedSacrificeIds = [];
  resolveCombat(state);
  if (state.health <= 0) {
    state.status = "lost";
    state.message = "El viajero no pudo continuar. Inicia otra expedición para volver a intentarlo.";
    return true;
  }
  if (state.enemies.length === 0 && state.enemiesSpawned >= RULES.maxSpawnRounds) {
    state.status = "won";
    state.message = "¡Ruta despejada! El viajero ha superado este trayecto.";
    return true;
  }
  if (state.turn >= RULES.maxTurns) {
    state.status = "lost";
    state.message = "La ruta quedó atrás. Inicia otra expedición para volver a intentarlo.";
    return true;
  }

  expireUnplacedBreath(state);
  const spawnedEnemy = createEnemy(state);
  if (spawnedEnemy) {
    updateEnemyPreview(state);
  }
  state.turn += 1;
  drawCard(state);
  generateBreath(state);
  if (spawnedEnemy) {
    state.message = `Tramo ${state.enemiesSpawned}/${RULES.maxSpawnRounds}: un slime desciende a la ruta.`;
  } else if (state.nextEnemy) {
    state.message = "La amenaza anunciada espera a que se libere su entrada.";
  } else {
    state.message = `Limpieza: quedan ${RULES.maxTurns - state.turn + 1} turnos para detener los slimes.`;
  }
  return true;
}
