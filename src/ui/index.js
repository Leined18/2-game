import { CARDS, ENEMY_TYPES, RULES } from "../data/index.js";

function createUnit(icon, name, health, enemy = false) {
  const unit = document.createElement("span");
  unit.className = `unit${enemy ? " unit-enemy" : ""}`;
  unit.innerHTML = `<span class="unit-icon" aria-hidden="true">${icon}</span>
    <span class="unit-name">${name}</span><span class="unit-hp">♥ ${health}</span>`;
  return unit;
}

function renderBoard(board, state) {
  board.replaceChildren();
  for (let laneIndex = 0; laneIndex < RULES.lanes; laneIndex += 1) {
    const lane = document.createElement("div");
    lane.className = "lane";
    lane.setAttribute("role", "group");
    lane.setAttribute("aria-label", `Carril ${laneIndex + 1}`);

    for (let columnIndex = 0; columnIndex < RULES.columns; columnIndex += 1) {
      const tile = document.createElement("button");
      tile.type = "button";
      tile.className = "tile";
      tile.dataset.lane = String(laneIndex);
      tile.dataset.column = String(columnIndex);
      const isPlayerCell = columnIndex < RULES.playerColumns;
      const isEnemyCell = columnIndex >= RULES.enemyFrontColumn
        && columnIndex <= RULES.enemySpawnColumn;
      const isPreviewCell = columnIndex === RULES.previewColumn;

      const plant = state.plants.find(
        (item) => item.lane === laneIndex && item.column === columnIndex,
      );
      const enemy = state.enemies.find(
        (item) => item.lane === laneIndex && item.column === columnIndex,
      );
      if (isPlayerCell) {
        tile.setAttribute("aria-label", `Carril ${laneIndex + 1}, casilla ${columnIndex + 1}`);
      } else if (isEnemyCell) {
        tile.classList.add("tile-enemy-slot");
        tile.setAttribute("aria-label", `Zona enemiga, carril ${laneIndex + 1}, posición ${columnIndex - RULES.enemyFrontColumn + 1}`);
      } else {
        tile.classList.add("tile-preview");
        const preview = state.nextEnemy;
        const enemyName = preview && ENEMY_TYPES[preview.type]?.name;
        tile.setAttribute("aria-label", preview?.lane === laneIndex
          ? `Próximo enemigo: ${enemyName}, carril ${laneIndex + 1}`
          : `Vista previa del próximo enemigo, carril ${laneIndex + 1}`);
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
        tile.append(createUnit(definition.icon, definition.name, definition.health, true));
      }
      tile.disabled = state.status !== "playing" || !isPlayerCell;
      lane.append(tile);
    }
    board.append(lane);
  }
}

function renderHand(hand, state, handElement) {
  handElement.replaceChildren();
  if (hand.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty-hand";
    empty.textContent = "Sin cartas en la mano. Termina el turno para robar.";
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
    const costLabel = card.sacrifices === 0
      ? "Gratis"
      : `Sacrifica ${card.sacrifices}`;
    button.innerHTML = `<span class="card-top"><span class="card-cost">${costLabel}</span>
      <span class="card-icon" aria-hidden="true">${card.icon}</span></span>
      <span class="card-name">${card.name}</span>
      <span class="card-description">${card.description}</span>
      <span class="card-bottom"><span>⚔ ${card.attack}</span><span>♥ ${card.health}</span></span>`;
    handElement.append(button);
  }
}

export function renderGame(state) {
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
}
