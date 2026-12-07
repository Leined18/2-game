import test from "node:test";
import assert from "node:assert/strict";
import {
  clearSelection,
  createGame,
  endTurn,
  placeSelectedCard,
  selectCard,
  toggleSacrifice,
} from "../src/core/index.js";
import { ENEMY_TYPES, RULES } from "../src/data/index.js";

function addPlant(state, id, cardId, lane, column, overrides = {}) {
  state.plants.push({
    id,
    cardId,
    lane,
    column,
    health: 2,
    attack: 0,
    ...overrides,
  });
}

function addHandCard(state, instanceId, cardId) {
  state.hand.push({ instanceId, cardId });
}

test("the same seed creates the same hand and announced enemy", () => {
  const first = createGame(12);
  const second = createGame(12);
  assert.deepEqual(first.hand, second.hand);
  assert.deepEqual(first.nextEnemy, second.nextEnemy);
  assert.equal(first.enemies.length, 0);

  const preview = { ...first.nextEnemy };
  endTurn(first);
  endTurn(second);
  assert.ok(first.enemies.some(
    (enemy) => enemy.lane === preview.lane
      && enemy.column === RULES.enemySpawnColumn
      && enemy.type === preview.type,
  ));
  assert.deepEqual(first.enemies, second.enemies);
});

test("Aliento is free, occupies a player cell, and is not added to the deck", () => {
  const state = createGame(4);
  const breath = state.hand.find((card) => card.cardId === "breath");
  assert.ok(breath);

  selectCard(state, breath.instanceId);
  assert.equal(placeSelectedCard(state, 0, 0), true);
  assert.equal(state.plants[0].cardId, "breath");
  assert.equal(state.plants[0].health, RULES.breathHealth);
  assert.equal(state.discard.includes("breath"), false);
});

test("a card is paid by sacrificing a placed unit from any lane", () => {
  const state = createGame(4);
  const breath = state.hand.find((card) => card.cardId === "breath");
  selectCard(state, breath.instanceId);
  placeSelectedCard(state, 0, 0);
  const plant = state.plants[0];
  const sprout = state.hand.find((card) => card.cardId === "sprout");

  selectCard(state, sprout.instanceId);
  assert.equal(toggleSacrifice(state, plant.id), true);
  assert.equal(placeSelectedCard(state, 3, 1), true);
  assert.deepEqual(
    state.plants.map(({ cardId, lane, column }) => ({ cardId, lane, column })),
    [{ cardId: "sprout", lane: 3, column: 1 }],
  );
  assert.equal(state.discard.includes("sprout"), true);
});

test("a sacrificed cell can be reused as the new unit's destination", () => {
  const state = createGame(4);
  const breath = state.hand.find((card) => card.cardId === "breath");
  selectCard(state, breath.instanceId);
  placeSelectedCard(state, 1, 0);
  const plant = state.plants[0];
  const sprout = state.hand.find((card) => card.cardId === "sprout");

  selectCard(state, sprout.instanceId);
  toggleSacrifice(state, plant.id);
  assert.equal(placeSelectedCard(state, 1, 0), true);
  assert.equal(state.plants.length, 1);
  assert.equal(state.plants[0].cardId, "sprout");
  assert.equal(state.plants[0].lane, 1);
  assert.equal(state.plants[0].column, 0);
});

test("a two-sacrifice card cannot be placed until both units are selected", () => {
  const state = createGame(5);
  state.hand = [];
  addHandCard(state, "moss-card", "moss");
  addPlant(state, "unit-one", "sprout", 0, 0);
  addPlant(state, "unit-two", "breath", 3, 1);

  selectCard(state, "moss-card");
  toggleSacrifice(state, "unit-one");
  assert.equal(placeSelectedCard(state, 2, 0), false);
  assert.equal(state.plants.length, 2);

  toggleSacrifice(state, "unit-two");
  assert.equal(placeSelectedCard(state, 2, 0), true);
  assert.deepEqual(state.plants.map((plant) => plant.cardId), ["moss"]);
});

test("invalid placement and cancelling selection preserve all units", () => {
  const state = createGame(5);
  addPlant(state, "unit-one", "sprout", 0, 0);
  const sprout = state.hand.find((card) => card.cardId === "sprout");
  selectCard(state, sprout.instanceId);
  assert.equal(placeSelectedCard(state, 0, 0), false);
  assert.equal(placeSelectedCard(state, 0, RULES.enemyFrontColumn), false);
  assert.equal(state.plants.length, 1);
  assert.equal(state.plants[0].id, "unit-one");

  clearSelection(state);
  assert.equal(state.selectedCardInstanceId, null);
  assert.deepEqual(state.selectedSacrificeIds, []);
});

test("an unplaced Aliento expires and a new one appears next turn when space exists", () => {
  const state = createGame(2);
  const firstBreath = state.hand.find((card) => card.cardId === "breath");
  endTurn(state);

  const nextBreath = state.hand.find((card) => card.cardId === "breath");
  assert.ok(nextBreath);
  assert.notEqual(nextBreath.instanceId, firstBreath.instanceId);
});

test("Aliento is not generated when the player area has no free cell", () => {
  const state = createGame(2);
  state.hand = state.hand.filter((card) => card.cardId !== "breath");
  for (let lane = 0; lane < RULES.lanes; lane += 1) {
    for (let column = 0; column < RULES.playerColumns; column += 1) {
      addPlant(state, `unit-${lane}-${column}`, "sprout", lane, column, { health: 9 });
    }
  }

  endTurn(state);
  assert.equal(state.hand.some((card) => card.cardId === "breath"), false);
});

test("a blocked enemy entry keeps the same threat announced", () => {
  const state = createGame(2);
  state.nextEnemy = { lane: 0, column: RULES.enemySpawnColumn, type: "slime" };
  state.enemiesSpawned = 0;
  state.enemies = [
    { id: "front", lane: 0, column: RULES.enemyFrontColumn, health: 10, attack: 0, type: "slime" },
    { id: "blocker", lane: 0, column: RULES.enemySpawnColumn, health: 10, attack: 0, type: "slime" },
  ];

  endTurn(state);
  assert.deepEqual(state.nextEnemy, {
    lane: 0,
    column: RULES.enemySpawnColumn,
    type: "slime",
  });
  assert.equal(state.enemiesSpawned, 0);
});

test("a slime damages the garden but stays at the front until defeated", () => {
  const state = createGame(2);
  state.turn = RULES.maxSpawnRounds;
  state.enemiesSpawned = RULES.maxSpawnRounds;
  state.nextEnemy = null;
  state.plants = [];
  state.enemies = [{
    id: "front-slime",
    type: "slime",
    lane: 0,
    column: RULES.enemyFrontColumn,
    health: ENEMY_TYPES.slime.health,
    attack: ENEMY_TYPES.slime.attack,
  }];

  const initialHealth = state.health;
  endTurn(state);
  assert.equal(state.health, initialHealth - 1);
  assert.equal(state.enemies[0].column, RULES.enemyFrontColumn);

  addPlant(state, "front-guardian", "sprout", 0, RULES.playerColumns - 1, {
    health: 2,
    attack: 1,
  });
  endTurn(state);
  assert.equal(state.enemies[0].health, 1);
  assert.equal(state.plants[0].health, 1);

  endTurn(state);
  assert.equal(state.enemies.length, 0);
});

test("clearing the final wave wins and prevents further turns", () => {
  const state = createGame(2);
  state.turn = RULES.maxSpawnRounds;
  state.enemies = [];
  state.enemiesSpawned = RULES.maxSpawnRounds;
  state.nextEnemy = null;
  endTurn(state);
  assert.equal(state.status, "won");
  assert.equal(endTurn(state), false);
});

test("surviving enemies at the end of the last round cause a loss", () => {
  const state = createGame(2);
  state.turn = RULES.maxTurns;
  state.enemiesSpawned = RULES.maxSpawnRounds;
  state.nextEnemy = null;
  state.plants = [];
  state.enemies = [{
    id: "last-slime",
    type: "slime",
    lane: 0,
    column: RULES.enemyFrontColumn,
    health: 2,
    attack: 1,
  }];
  endTurn(state);
  assert.equal(state.status, "lost");
});

test("cleanup turns do not spawn enemies after the final wave", () => {
  const state = createGame(2);
  state.turn = RULES.maxSpawnRounds;
  state.enemiesSpawned = RULES.maxSpawnRounds;
  state.nextEnemy = null;
  state.enemies = [{
    id: "last-slime",
    type: "slime",
    lane: 0,
    column: RULES.enemyFrontColumn,
    health: 2,
    attack: 0,
  }];
  const lastEnemyId = state.nextEnemyId;
  endTurn(state);
  assert.equal(state.turn, RULES.maxSpawnRounds + 1);
  assert.equal(state.nextEnemyId, lastEnemyId);
});
