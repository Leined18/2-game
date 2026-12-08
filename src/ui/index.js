import { BIOMES, CARDS, ENEMY_TYPES, RULES } from "../data/index.js";

function createUnit(icon, name, health, enemy = false) {
  const unit = document.createElement("span");
  unit.className = `unit${enemy ? " unit-enemy" : ""}`;
  unit.innerHTML = `<span class="unit-icon" aria-hidden="true">${icon}</span>
    <span class="unit-name">${name}</span><span class="unit-hp">♥ ${health}</span>`;
  return unit;
}

function renderBoard(board, state) {
  board.replaceChildren();
  for (let depth = RULES.columns - 1; depth >= 0; depth -= 1) {
    for (let laneIndex = 0; laneIndex < RULES.lanes; laneIndex += 1) {
      const tile = document.createElement("button");
      tile.type = "button";
      tile.className = "tile";
      tile.dataset.lane = String(laneIndex);
      tile.dataset.column = String(depth);
      const isPlayerCell = depth < RULES.playerColumns;
      const isEnemyCell = depth >= RULES.enemyFrontColumn
        && depth <= RULES.enemySpawnColumn;
      const isPreviewCell = depth === RULES.previewColumn;

      const plant = state.plants.find(
        (item) => item.lane === laneIndex && item.column === depth,
      );
      const enemy = state.enemies.find(
        (item) => item.lane === laneIndex && item.column === depth,
      );
      if (isPlayerCell) {
        tile.classList.add("tile-player-slot");
        tile.setAttribute("aria-label", `Carril ${laneIndex + 1}, espacio del viajero ${depth + 1}`);
      } else if (isEnemyCell) {
        tile.classList.add("tile-enemy-slot");
        tile.setAttribute("aria-label", `Zona de amenaza, carril ${laneIndex + 1}, distancia ${depth - RULES.enemyFrontColumn + 1}`);
      } else {
        tile.classList.add("tile-preview");
        const preview = state.nextEnemy;
        const enemyName = preview && ENEMY_TYPES[preview.type]?.name;
        tile.setAttribute("aria-label", preview?.lane === laneIndex
          ? `Aviso: ${enemyName} se acerca por el carril ${laneIndex + 1}`
          : `Carril ${laneIndex + 1}, sin amenaza anunciada`);
      }

      if (plant) {
        const definition = CARDS[plant.cardId];
        tile.classList.add("tile-plant");
        if (state.selectedSacrificeIds.includes(plant.id)) {
          tile.classList.add("tile-sacrifice-selected");
          tile.setAttribute("aria-pressed", "true");
        } else {
          tile.setAttribute("aria-pressed", "false");
        }
        tile.append(createUnit(definition.icon, definition.name, plant.health));
      }
      if (enemy) {
        tile.classList.add("tile-enemy");
        const definition = ENEMY_TYPES[enemy.type];
        tile.append(createUnit(definition.icon, definition.name, enemy.health, true));
      }
      if (isPreviewCell && state.nextEnemy?.lane === laneIndex) {
        const definition = ENEMY_TYPES[state.nextEnemy.type];
        tile.append(createUnit(definition.icon, "Se aproxima", definition.health, true));
      }
      tile.disabled = state.status !== "playing" || !isPlayerCell;
      board.append(tile);
    }
  }
}

function renderHand(hand, state, handElement) {
  handElement.replaceChildren();
  document.querySelector("#hand-count").textContent = String(hand.length);
  if (hand.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-hand";
    empty.textContent = "La mano está vacía. Termina el turno para robar.";
    handElement.append(empty);
    return;
  }

  for (const item of hand) {
    const card = CARDS[item.cardId];
    const button = document.createElement("button");
    button.type = "button";
    button.className = "card";
    button.dataset.cardId = item.instanceId;
    button.disabled = state.status !== "playing";
    if (item.instanceId === state.selectedCardInstanceId) {
      button.classList.add("card-selected");
    }
    if (card.temporary) {
      button.classList.add("card-breath");
    }
    button.setAttribute("aria-pressed", String(item.instanceId === state.selectedCardInstanceId));
    const costLabel = card.sacrifices === 0
      ? "Sin coste"
      : `${card.sacrifices} sacrificio${card.sacrifices > 1 ? "s" : ""}`;
    button.innerHTML = `<span class="card-inner">
      <span class="card-top"><span class="card-cost">${costLabel}</span><span class="card-seal" aria-hidden="true">${card.icon}</span></span>
      <span class="card-art" aria-hidden="true"><span>${card.icon}</span></span>
      <span class="card-name">${card.name}</span>
      <span class="card-description">${card.description}</span>
      <span class="card-bottom"><span>⚔ ${card.attack}</span><span>♥ ${card.health}</span></span>
      </span>`;
    handElement.append(button);
  }
}

function renderRoute(state) {
  const activeBiome = Math.min(
    BIOMES.length - 1,
    Math.floor(((state.turn - 1) / RULES.maxTurns) * BIOMES.length),
  );
  document.querySelector("#biome-name").textContent = BIOMES[activeBiome];
  const route = document.querySelector("#route");
  route.replaceChildren();
  BIOMES.forEach((biome, index) => {
    const stop = document.createElement("li");
    stop.className = "route-stop";
    if (index < activeBiome) {
      stop.classList.add("route-stop-passed");
    }
    if (index === activeBiome) {
      stop.classList.add("route-stop-active");
    }
    stop.setAttribute("aria-current", index === activeBiome ? "step" : "false");
    stop.innerHTML = `<span class="route-node" aria-hidden="true"></span><span>${biome}</span>`;
    route.append(stop);
  });
}

export function renderGame(state) {
  renderRoute(state);
  document.querySelector("#health").textContent = `${"♥".repeat(state.health)}${"♡".repeat(Math.max(0, RULES.startingHealth - state.health))}`;
  document.querySelector("#sacrifice-count").textContent = String(state.plants.length);
  document.querySelector("#round").textContent = `${state.turn}/${RULES.maxTurns}`;
  document.querySelector("#message").textContent = state.message;
  const selectedCard = state.hand.find(
    (item) => item.instanceId === state.selectedCardInstanceId,
  );
  const selectionStatus = document.querySelector("#selection-status");
  if (selectedCard) {
    const required = CARDS[selectedCard.cardId].sacrifices;
    selectionStatus.textContent = required
      ? `Sacrificios: ${state.selectedSacrificeIds.length}/${required}. Marca unidades aliadas y luego elige dónde colocar la carta.`
      : "Aliento: elige una casilla libre para colocarlo gratis.";
  } else {
    selectionStatus.textContent = "Selecciona una carta; después marca las unidades que quieras sacrificar.";
  }
  document.querySelector("#cancel-selection").disabled = !selectedCard;
  document.querySelector("#board").setAttribute("aria-disabled", String(state.status !== "playing"));
  renderBoard(document.querySelector("#board"), state);
  renderHand(state.hand, state, document.querySelector("#hand"));
  document.querySelector("#end-turn").disabled = state.status !== "playing";
  document.querySelector("#hand-toggle").setAttribute(
    "aria-expanded",
    String(document.body.classList.contains("hand-revealed")),
  );
}
