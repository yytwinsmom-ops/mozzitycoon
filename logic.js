// v2 게임 규칙. 화면은 건드리지 않아요.

// 그림은 여기서만 정해요. 나중에 이모지를 그림 파일로 바꿀 때 이 부분만 고치면 돼요.
var FRUITS = [
  { id: "strawberry", emoji: "🍓", name: "딸기" },
  { id: "mango", emoji: "🥭", name: "망고" },
  { id: "tangerine", emoji: "🍊", name: "귤" }
];
var STAGE_EMOJI = { empty: "", mochi: "⚪", redbean: "🟤", fruit: "", wrapping: "", done: "🍡" };

var TRAY_MAX = 5;

function sumCounts(obj) {
  return Object.keys(obj).reduce(function (s, k) { return s + obj[k]; }, 0);
}

// 주문 만들기: 과일 id별 개수. 전체 개수는 1~maxItems개.
function makeOrder(maxItems, rng) {
  rng = rng || Math.random;
  var total = 1 + Math.min(maxItems - 1, Math.floor(rng() * maxItems));
  var order = {};
  for (var i = 0; i < total; i++) {
    var f = FRUITS[Math.min(FRUITS.length - 1, Math.floor(rng() * FRUITS.length))];
    order[f.id] = (order[f.id] || 0) + 1;
  }
  return order;
}

function isFruitId(id) {
  return FRUITS.some(function (f) { return f.id === id; });
}

// 이 칸에 지금 올려야 하는 재료: "mochi" | "redbean" | "fruit" | 없으면 null
function neededTool(cell) {
  if (cell.stage === "empty") return "mochi";
  if (cell.stage === "mochi") return "redbean";
  if (cell.stage === "redbean") return "fruit";
  return null;
}

// 들고 있는 그릇(tool)으로 칸을 눌렀을 때: 순서에 맞는 재료일 때만 올라가요.
// tool은 "mochi" | "redbean" | 과일 id | null
function advanceCell(cell, tool) {
  var keep = { stage: cell.stage, fruit: cell.fruit || null };
  if (cell.stage === "empty" && tool === "mochi") return { stage: "mochi", fruit: null };
  if (cell.stage === "mochi" && tool === "redbean") return { stage: "redbean", fruit: null };
  if (cell.stage === "redbean" && isFruitId(tool)) return { stage: "fruit", fruit: tool };
  return keep;
}

// 꾹 눌러 감싸기: 손을 뗀 순간의 게이지(0~1)로 품질을 정해요.
function wrapQuality(p) {
  if (p >= 0.6 && p <= 0.8) return "perfect";
  if ((p >= 0.4 && p < 0.6) || (p > 0.8 && p <= 0.95)) return "ok";
  return "bad";
}

function mochiValue(quality) {
  return { perfect: 600, ok: 400, bad: 150 }[quality];
}

function canServe(order, fruitId) {
  return (order[fruitId] || 0) > 0;
}

// 모찌 하나를 건네요. 새 주문을 돌려주고 원래 주문은 그대로 둬요.
function serve(order, fruitId) {
  var next = {};
  Object.keys(order).forEach(function (k) { next[k] = order[k]; });
  if (canServe(next, fruitId)) next[fruitId] -= 1;
  return next;
}

function isOrderDone(order) {
  return sumCounts(order) === 0;
}

// 주문을 다 채웠을 때 참을성이 많이 남았을수록 보너스
function orderBonus(items, patienceRatio) {
  return Math.round(items * 200 * patienceRatio);
}

function goalForRound(r) {
  return 1500 + 500 * (r - 1);
}

// 쟁반에 올리기. 가득이면 그대로 돌려줘요.
function trayAdd(tray, mochi, max) {
  max = max || TRAY_MAX;
  var next = tray.slice();
  if (next.length < max) next.push(mochi);
  return next;
}

// 용돈은 0원 아래로 내려가지 않아요
function addToMoney(money, delta) {
  return Math.max(0, money + delta);
}
