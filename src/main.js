import {
  clearSelection,
  createGame,
  endTurn,
  placeSelectedCard,
  selectCard,
  toggleSacrifice,
} from "./core/index.js";
import { CARDS } from "./data/index.js";
import { renderGame } from "./ui/index.js";

let state = createGame(readSeed());

function readSeed() {
  const seed = Number(new URLSearchParams(window.location.search).get("seed"));
  return Number.isSafeInteger(seed) && seed !== 0 ? seed : Date.now();
}

function refresh() {
  renderGame(state);
}

document.querySelector("#board").addEventListener("click", (event) => {
  const tile = event.target.closest("[data-lane][data-column]");
  if (tile) {
    const lane = Number(tile.dataset.lane);
    const column = Number(tile.dataset.column);
    const plant = state.plants.find((item) => item.lane === lane && item.column === column);
    const selectedCard = state.hand.find(
      (item) => item.instanceId === state.selectedCardInstanceId,
    );
    const sacrificesRequired = selectedCard
      ? CARDS[selectedCard.cardId].sacrifices
      : 0;
    if (
      plant
      && state.selectedSacrificeIds.includes(plant.id)
      && state.selectedSacrificeIds.length === sacrificesRequired
    ) {
      placeSelectedCard(state, lane, column);
    } else if (plant) {
      toggleSacrifice(state, plant.id);
    } else {
      placeSelectedCard(state, lane, column);
    }
    refresh();
  }
});

document.querySelector("#hand").addEventListener("click", (event) => {
  const card = event.target.closest("[data-card-id]");
  if (card) {
    selectCard(state, card.dataset.cardId);
    refresh();
  }
});

document.querySelector("#end-turn").addEventListener("click", () => {
  endTurn(state);
  refresh();
});

document.querySelector("#cancel-selection").addEventListener("click", () => {
  clearSelection(state);
  refresh();
});

document.querySelector("#restart").addEventListener("click", () => {
  state = createGame(Date.now());
  refresh();
});

refresh();
