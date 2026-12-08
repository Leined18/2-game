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
let handTogglePointerType = null;

function readSeed() {
  const seed = Number(new URLSearchParams(window.location.search).get("seed"));
  return Number.isSafeInteger(seed) && seed !== 0 ? seed : Date.now();
}

function refresh() {
  renderGame(state);
}

function setHandRevealed(revealed) {
  document.body.classList.toggle("hand-revealed", revealed);
  document.querySelector("#hand-toggle").setAttribute("aria-expanded", String(revealed));
}

document.addEventListener("pointermove", (event) => {
  if (event.pointerType === "mouse") {
    setHandRevealed(event.clientY >= window.innerHeight * 0.76);
  }
});

document.querySelector("#hand-dock").addEventListener("focusin", () => {
  if (document.activeElement.id !== "hand-toggle") {
    setHandRevealed(true);
  }
});

document.querySelector("#hand-toggle").addEventListener("pointerdown", (event) => {
  handTogglePointerType = event.pointerType;
});

document.querySelector("#hand-toggle").addEventListener("click", () => {
  const isRevealed = document.body.classList.contains("hand-revealed");
  setHandRevealed(handTogglePointerType === "mouse" || !isRevealed);
  handTogglePointerType = null;
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    setHandRevealed(false);
  }
});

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
