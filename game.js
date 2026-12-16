// 시간 흐름, 손님, 그릇/칸 누르기, 소리 연결, 정산. 규칙은 logic.js, 그림은 pixel.js, 소리는 sound.js에 있어요.

var ROUND_SECONDS = 60;
var PATIENCE_SECONDS = 20;
var SEAT_COUNT = 2;
var SEAT_REFILL_SECONDS = 2;
var MAX_ORDER_ITEMS = 2;
var WRAP_SECONDS = 1.5;      // 꾹 누르면 이 시간 동안 게이지가 0 → 1
var CELL_COUNT = 6;
var TICK_MS = 50;
var CUSTOMER_KINDS = 8;     // 손님 그림 종류 수 (pixel.js)

var round = 1;
var running = false;
var timer = null;
var lastTick = 0;
var timeLeft = 0;
var lastSecond = 99;
var money = 0;
var cells = [];
var tray = [];
var seats = [];
var seatWait = [];
var selectedTool = null;     // 손에 든 그릇: "mochi" | "redbean" | 과일 id | null
var stats = { served: 0, left: 0, burst: 0 };

var cellEls = [], seatEls = [], bowlEls = {};

function $(id) { return document.getElementById(id); }
function fruitById(id) { return FRUITS.filter(function (f) { return f.id === id; })[0]; }
function toolName(t) { return t === "mochi" ? "모찌" : (t === "redbean" ? "팥" : fruitById(t).name); }
var NEED_TEXT = { mochi: "모찌를", redbean: "팥을", fruit: "과일을" };

function newCell() { return { stage: "empty", fruit: null, quality: null, wrapStart: null }; }

function startRound() {
  Sfx.init();
  Sfx.play("start");
  Sfx.startBgm();
  Sfx.duck(false);
  Sfx.setFast(false);
  running = true;
  timeLeft = ROUND_SECONDS;
  lastSecond = 99;
  money = 0;
  selectedTool = null;
  cells = []; tray = []; seats = []; seatWait = [];
  for (var i = 0; i < CELL_COUNT; i++) cells.push(newCell());
  for (var s = 0; s < SEAT_COUNT; s++) { seats.push(null); seatWait.push(0); }
  stats = { served: 0, left: 0, burst: 0 };
  $("overlay").classList.add("hidden");
  setMessage("아래 그릇을 눌러 재료를 들고, 칸을 눌러 올려요!", "");
  lastTick = performance.now();
  if (timer) clearInterval(timer);
  timer = setInterval(tick, TICK_MS);
  render();
}

function endRound() {
  running = false;
  clearInterval(timer);
  timer = null;
  Sfx.wrapStop();
  cells.forEach(function (c) { c.wrapStart = null; });   // 감싸는 중이어도 오류 없이 멈춰요
  var goal = goalForRound(round);
  var ok = money >= goal;
  Sfx.play(ok ? "win" : "lose");
  Sfx.duck(true);
  showOverlay(
    Px.mood(ok ? "happy" : "angry"),
    "LV" + round + (ok ? " 성공!" : " 아쉬워요"),
    "번 용돈: <b>₩" + money + "</b> / 목표 ₩" + goal + "<br>" +
    "건넨 주문: <b>" + stats.served + "개</b><br>" +
    "화나서 간 손님: <b>" + stats.left + "명</b><br>" +
    "터진 모찌: <b>" + stats.burst + "개</b>",
    ok ? "다음 라운드 ▶" : "다시 도전 ▶"
  );
  if (ok) round++;
}

function tick() {
  var now = performance.now();
  var dt = Math.min(0.25, (now - lastTick) / 1000);
  lastTick = now;
  timeLeft -= dt;
  if (timeLeft <= 0) {
    timeLeft = 0;
    render();
    endRound();
    return;
  }
  // 마지막 10초: 똑딱 소리, 음악이 빨라져요
  var sec = Math.ceil(timeLeft);
  if (sec !== lastSecond) {
    lastSecond = sec;
    if (sec <= 10) { Sfx.play("tick"); Sfx.setFast(true); }
  }
  for (var i = 0; i < CELL_COUNT; i++) {
    var c = cells[i];
    if (c.wrapStart !== null) {
      var p = (now - c.wrapStart) / 1000 / WRAP_SECONDS;
      Sfx.wrapUpdate(Math.min(1, p));
      if (p >= 1) finishWrap(i);   // 게이지가 끝까지 차면 자동으로 뗀 걸로 처리
    }
    if (c.stage === "done") moveDoneToTray(i);
  }
  for (var s = 0; s < SEAT_COUNT; s++) {
    var cu = seats[s];
    if (cu) {
      cu.patience -= dt;
      if (cu.patience <= 0) {       // 화나서 떠남 (여기서만 처리해서 한 번만 일어나요)
        seats[s] = null;
        seatWait[s] = 0;
        stats.left++;
        shake(s);
        sayLine(s, "angry", cu.face);
        Sfx.play("angry");
        setMessage("손님이 화나서 갔어요!", "bad");
      }
    } else {
      seatWait[s] += dt;
      if (seatWait[s] >= SEAT_REFILL_SECONDS) {
        var order = makeOrder(MAX_ORDER_ITEMS);
        seats[s] = {
          order: order, items: sumCounts(order), earned: 0,
          patience: PATIENCE_SECONDS, arrived: false,
          face: Math.floor(Math.random() * CUSTOMER_KINDS)
        };
        seatWait[s] = 0;
        Sfx.play("bell");
      }
    }
  }
  render();
}

// ---- 그릇 고르기 ----
function onBowl(tool) {
  if (!running) return;
  Sfx.play("pick");
  selectedTool = (selectedTool === tool) ? null : tool;
  setMessage(selectedTool ? toolName(tool) + " 그릇을 들었어요! 칸을 눌러 올려요" : "", "");
  render();
}

// ---- 칸 누르기 / 꾹 누르기 ----
function onCellDown(i, e) {
  if (!running) return;
  var c = cells[i];
  if (c.stage === "fruit") {                 // 꾹 눌러 감싸기 시작
    c.wrapStart = performance.now();
    c.stage = "wrapping";
    Sfx.wrapStart();
    try { cellEls[i].setPointerCapture(e.pointerId); } catch (err) {}
    render();
    return;
  }
  if (c.stage === "done") { moveDoneToTray(i); render(); return; }
  if (c.stage === "wrapping") return;
  if (!selectedTool) {
    Sfx.play("wrong");
    setMessage("아래 그릇을 먼저 눌러서 재료를 들어요!", "bad");
    render();
    return;
  }
  var next = advanceCell(c, selectedTool);
  if (next.stage === c.stage) {              // 순서가 안 맞는 재료
    Sfx.play("wrong");
    setMessage("여기엔 " + NEED_TEXT[neededTool(c)] + " 먼저 올려야 해요!", "bad");
    shakeCell(i);
    render();
    return;
  }
  Sfx.play(selectedTool === "mochi" ? "dough" : (selectedTool === "redbean" ? "bean" : "fruit"));
  c.stage = next.stage;
  c.fruit = next.fruit;
  render();
}

function onCellUp(i) {
  var c = cells[i];
  if (!running || c.wrapStart === null) return;   // 감싸는 중이 아니면 무시 (겹쳐 불려도 한 번만)
  finishWrap(i);
}

function finishWrap(i) {
  var c = cells[i];
  if (c.wrapStart === null) return;
  var p = Math.min(1, (performance.now() - c.wrapStart) / 1000 / WRAP_SECONDS);
  var q = wrapQuality(p);
  c.wrapStart = null;
  c.quality = q;
  c.stage = "done";
  Sfx.wrapStop();
  Sfx.play(q);
  if (q === "bad") stats.burst++;
  floatText(q === "perfect" ? "완벽!" : (q === "ok" ? "좋아요!" : "터졌어요!"), cellEls[i], q === "bad" ? "bad small" : "small");
  setMessage(q === "perfect" ? "완벽해요!" : (q === "ok" ? "좋아요!" : "앗, 터졌어요!"), q === "bad" ? "bad" : "good");
  moveDoneToTray(i);
}

// 쟁반에 자리가 있으면 옮기고, 없으면 칸에 남겨 둬요
function moveDoneToTray(i) {
  var c = cells[i];
  if (c.stage !== "done") return;
  var next = trayAdd(tray, { fruit: c.fruit, quality: c.quality });
  if (next.length === tray.length) return;
  tray = next;
  cells[i] = newCell();
  Sfx.play("tray");
  var el = $("tray").children[tray.length - 1];
  if (el) { el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop"); }
}

// ---- 쟁반 모찌 건네기 ----
function onTrayClick(j) {
  if (!running) return;
  var m = tray[j];
  if (!m) return;
  var best = -1;
  for (var s = 0; s < SEAT_COUNT; s++) {
    var cu = seats[s];
    if (cu && canServe(cu.order, m.fruit) && (best === -1 || cu.patience < seats[best].patience)) best = s;
  }
  if (best === -1) {
    Sfx.play("wrong");
    setMessage("이 모찌를 시킨 손님이 없어요", "bad");
    render();
    return;
  }
  var cu2 = seats[best];
  var seatEl = seatEls[best];
  tray.splice(j, 1);
  cu2.order = serve(cu2.order, m.fruit);
  cu2.earned += mochiValue(m.quality);
  if (isOrderDone(cu2.order)) {
    var pay = cu2.earned + orderBonus(cu2.items, Math.max(0, cu2.patience / PATIENCE_SECONDS));
    money = addToMoney(money, pay);
    stats.served++;
    seats[best] = null;
    seatWait[best] = 0;
    Sfx.play("coin");
    sayLine(best, "thanks", cu2.face);
    floatText("+₩" + pay, seatEl, "");
    setMessage("주문 완료! +₩" + pay, "good");
  } else {
    Sfx.play("serve");
    setMessage("남은 주문이 있어요!", "good");
  }
  render();
}

// ---- 화면 ----
function setMessage(text, kind) {
  $("message").textContent = text;
  $("message").className = kind || "";
}

function shake(s) {
  var el = seatEls[s];
  el.classList.remove("shake");
  void el.offsetWidth;
  el.classList.add("shake");
}
function shakeCell(i) {
  var el = cellEls[i];
  el.style.animation = "none";
  void el.offsetWidth;
  el.style.animation = "shake .3s steps(4)";
}

// ---- 손님 한마디: 등장 / 모찌 받았을 때 / 화나서 갈 때 ----
var SAY = {
  hello: ["너무 스트레스 받아… 모찌 땡겨요!", "요즘 이게 유행이라던데요?", "여기가 그 유명한 과일모찌 맛집이죠?", "퇴근길에 생각나서 왔어요~", "달달한 게 필요한 날이에요!", "친구가 여기 꼭 가보래요!", "오늘 기분이다, 모찌 먹자!", "배고파요… 빨리 주세요!"],
  thanks: ["와, 정말 맛있겠다! 고마워요~", "스트레스가 싹 풀려요!", "인생 모찌예요, 또 올게요!", "SNS에 올려야겠다!", "딱 제가 원하던 맛이에요!", "사장님 최고예요!", "역시 소문대로네요~"],
  angry: ["너무 오래 걸려요! 그냥 갈래요!", "다른 데 갈게요… 흥!", "배고파서 못 기다리겠어요!", "다음엔 빨리 부탁해요!"]
};
// 캐릭터마다 다른 등장 대사 (0 아저씨, 1 금발 소녀, 2 안경 학생, 3 할머니, 4 꼬마, 5 비니 아저씨, 6 교복 학생, 7 곰 모자 아기)
var SAY_FACE = {
  0: ["허허, 여기가 그 과일모찌 집이군!", "퇴근길에 달달한 게 땡기네~"],
  1: ["와~ 여기 완전 예쁘다!", "친구가 여기 꼭 가보래서 왔어요!"],
  2: ["시험 기간이라 당 충전이 필요해요…", "과제하다 모찌 생각나서 왔어요!"],
  3: ["아이고, 요즘 이게 그렇게 유행이라며?", "우리 손주가 여기 모찌 맛있대요~"],
  4: ["엄마가 모찌 사 먹으래요!", "나 딸기모찌 줘요! 빨리빨리!"],
  5: ["음… 힙한 분위기네요. 모찌 하나 주세요.", "요즘 이게 인스타 핫플이라던데요?"],
  6: ["학교 끝나고 바로 왔어요!", "야자 전에 모찌 먹고 힘내야 해요!"],
  7: ["모찌 모찌~ 맛있는 모찌!", "엄마, 나 이거 먹을래!"]
};
function sayLine(s, kind, face) {
  var list = SAY[kind];
  if (kind === "hello" && SAY_FACE[face] && Math.random() < 0.6) list = SAY_FACE[face];
  var text = list[Math.floor(Math.random() * list.length)];
  var g = $("game").getBoundingClientRect();
  var r = seatEls[s].querySelector(".cust").getBoundingClientRect();
  var old = seatEls[s]._say;
  if (old && old.parentNode) old.parentNode.removeChild(old);
  var d = document.createElement("div");
  d.className = "say " + kind;
  d.textContent = text;
  var sc = g.width / $("game").offsetWidth;   // 화면 맞춤으로 줄어든 비율
  d.style.left = Math.max(8, Math.min(g.width / sc - 8, (r.left - g.left + r.width / 2) / sc)) + "px";
  d.style.top = ((r.bottom - g.top) / sc + 6) + "px";
  $("game").appendChild(d);
  seatEls[s]._say = d;
  setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 3400);
}

function floatText(text, el, cls) {
  var g = $("game").getBoundingClientRect();
  var r = el.getBoundingClientRect();
  var f = document.createElement("div");
  f.className = "float " + (cls || "");
  f.textContent = text;
  var sc = g.width / $("game").offsetWidth;
  f.style.left = ((r.left - g.left + r.width / 2) / sc) + "px";
  f.style.top = ((r.top - g.top + r.height / 3) / sc) + "px";
  $("game").appendChild(f);
  setTimeout(function () { if (f.parentNode) f.parentNode.removeChild(f); }, 1150);
}

function orderHtml(order) {
  return FRUITS.filter(function (f) { return order[f.id] > 0; })
    .map(function (f) { return Px.img(Px.fruit(f.id), "ico") + "<span>×" + order[f.id] + "</span>"; }).join("");
}

function cellHtml(c) {
  var src = Px.cell(c.stage, c.fruit, c.quality);
  if (c.stage === "empty") return Px.img(src, "cspr") + '<div class="plus">+</div><div class="hint">모찌 올리기</div>';
  var cls = "cspr" + (c.stage === "wrapping" ? " grow" : " pop");
  var h = Px.img(src, cls);
  if (c.stage === "mochi") h += '<div class="hint">팥 올리기</div>';
  if (c.stage === "redbean") h += '<div class="hint">과일 올리기</div>';
  if (c.stage === "fruit") h += '<div class="hint">꾹 눌러 감싸기!</div>';
  if (c.stage === "done") h += '<div class="hint">쟁반이 가득 참</div>';
  if (c.stage === "wrapping") h += '<div class="wrapbar"><div class="mark"></div></div><div class="hint">초록일 때 손 떼기!</div>';
  return h;
}

function render() {
  var now = performance.now();
  var goal = goalForRound(round);
  $("roundNum").textContent = round;
  $("money").textContent = money;
  $("goal").textContent = goal;
  $("goalFill").style.width = Math.min(100, money / goal * 100) + "%";
  $("goalFill").classList.toggle("done", money >= goal);
  $("time").textContent = timeLeft.toFixed(1);
  $("clock").classList.toggle("hurry", running && timeLeft <= 10);

  for (var i = 0; i < CELL_COUNT; i++) {
    var c = cells[i];
    var html = cellHtml(c);
    var inner = cellEls[i].firstChild;
    if (inner._html !== html) { inner.innerHTML = html; inner._html = html; }
    if (c.stage === "wrapping") {
      var mk = inner.querySelector(".mark");
      if (mk) mk.style.left = (Math.min(1, (now - c.wrapStart) / 1000 / WRAP_SECONDS) * 100) + "%";
    }
    var ready = running && selectedTool && advanceCell(c, selectedTool).stage !== c.stage;
    cellEls[i].className = "cell " + c.stage + (ready ? " ready" : "");
  }

  var tEls = $("tray").children;
  for (var j = 0; j < tEls.length; j++) {
    var m = tray[j];
    var wasPop = tEls[j].classList.contains("pop");
    tEls[j].className = "tslot" + (m ? " full" + (m.quality === "bad" ? " bad" : "") : "") + (wasPop ? " pop" : "");
    var th = m ? Px.img(Px.mini(m.fruit, m.quality), "mini") : "";
    if (tEls[j]._html !== th) { tEls[j].innerHTML = th; tEls[j]._html = th; }
  }

  for (var s = 0; s < SEAT_COUNT; s++) {
    var cu = seats[s];
    var el = seatEls[s];
    el.classList.toggle("empty", !cu);
    if (!cu) continue;
    if (!cu.arrived) {
      cu.arrived = true;
      el.classList.remove("arrive"); void el.offsetWidth; el.classList.add("arrive");
      sayLine(s, "hello", cu.face);
    }
    var ratio = Math.max(0, cu.patience / PATIENCE_SECONDS);
    var bh = orderHtml(cu.order);
    if (el._bubble._html !== bh) { el._bubble.innerHTML = bh; el._bubble._html = bh; }
    el._fill.style.width = (ratio * 100) + "%";
    el._fill.className = ratio > 0.5 ? "" : (ratio > 0.25 ? "mid" : "low");
    var faceSrc = Px.customer(cu.face);
    if (el._face.getAttribute("src") !== faceSrc) el._face.src = faceSrc;
    var moodSrc = Px.mood(ratio > 0.5 ? "happy" : (ratio > 0.25 ? "mid" : "angry"));
    if (el._mood.getAttribute("src") !== moodSrc) el._mood.src = moodSrc;
  }

  Object.keys(bowlEls).forEach(function (k) { bowlEls[k].classList.toggle("sel", selectedTool === k); });
  $("muteBtn").textContent = Sfx.isMuted() ? "소리끔" : "소리켬";
}

function showOverlay(iconSrc, title, bodyHtml, btnText) {
  $("overlayIcon").innerHTML = Px.img(iconSrc, "big");
  $("overlayTitle").textContent = title;
  $("overlayBody").innerHTML = bodyHtml;
  $("overlayBtn").textContent = btnText;
  $("overlay").classList.remove("hidden");
}

// ---- 처음 한 번 화면 부품 만들기 ----
(function build() {
  // 폰 화면 크기에 맞춰 게임 판 전체를 줄이거나 키워요 (기준 420x780)
  function fitScreen() {
    var k = Math.min(window.innerWidth / 420, window.innerHeight / 780, 1.3);
    document.documentElement.style.setProperty("--k", k);
  }
  fitScreen();
  window.addEventListener("resize", fitScreen);
  $("coinImg").src = Px.coin();
  $("introChef").src = Px.chef();
  $("seats").style.backgroundImage = 'url("' + Px.alley() + '")';
  var cellsEl = $("cells");
  for (var i = 0; i < CELL_COUNT; i++) {
    (function (idx) {
      var el = document.createElement("div");
      el.className = "cell empty";
      var inner = document.createElement("div");
      inner.className = "inner";
      el.appendChild(inner);
      el.addEventListener("pointerdown", function (e) { e.preventDefault(); onCellDown(idx, e); });
      el.addEventListener("pointerup", function () { onCellUp(idx); });
      el.addEventListener("pointercancel", function () { onCellUp(idx); });
      el.addEventListener("lostpointercapture", function () { onCellUp(idx); });
      cellsEl.appendChild(el);
      cellEls.push(el);
    })(i);
  }
  for (var j = 0; j < TRAY_MAX; j++) {
    (function (idx) {
      var t = document.createElement("div");
      t.className = "tslot";
      t.addEventListener("click", function () { onTrayClick(idx); });
      t.addEventListener("animationend", function () { t.classList.remove("pop"); });
      $("tray").appendChild(t);
    })(j);
  }
  for (var s = 0; s < SEAT_COUNT; s++) {
    var seat = $("seat" + s);
    seat.innerHTML = '<div class="bubble"></div><div class="gauge"><div></div></div>' +
      '<div class="cust"><img class="spr cface" alt=""><img class="spr cmood" alt=""></div>';
    seat._bubble = seat.querySelector(".bubble");
    seat._fill = seat.querySelector(".gauge > div");
    seat._face = seat.querySelector(".cface");
    seat._mood = seat.querySelector(".cmood");
    seat.addEventListener("animationend", function (e) { if (e.target === this) this.classList.remove("shake"); });
    seatEls.push(seat);
  }

  // 재료 그릇 5개: 모찌, 팥, 과일 3종
  function addBowl(tool, label) {
    var b = document.createElement("button");
    b.className = "bowl";
    b.innerHTML = Px.img(Px.bowl(tool), "bowlimg") + '<span class="plaque">' + label + "</span>";
    b.addEventListener("click", function () { onBowl(tool); });
    $("bowls").appendChild(b);
    bowlEls[tool] = b;
  }
  addBowl("mochi", "모찌");
  addBowl("redbean", "팥");
  FRUITS.forEach(function (f) { addBowl(f.id, f.name); });

  $("overlayBtn").addEventListener("click", startRound);
  $("muteBtn").addEventListener("click", function () {
    Sfx.init();
    Sfx.setMuted(!Sfx.isMuted());
    render();
  });
  for (var k = 0; k < CELL_COUNT; k++) cells.push(newCell());
  for (var q = 0; q < SEAT_COUNT; q++) { seats.push(null); seatWait.push(0); }
  showOverlay(Px.fruit("strawberry"), "과일모찌 가게",
    "1) 아래 <b>그릇</b>을 눌러 재료를 들어요<br>2) <b>칸</b>을 눌러 올려요: 모찌 → 팥 → 과일<br>3) 과일 칸을 <b>꾹</b> 누르고 <b>초록</b>일 때 떼면 완성!<br>4) 쟁반의 모찌를 눌러 손님에게 건네요",
    "영업 시작 ▶");
  render();

  // 인트로(시작) 화면: 누르면 사라지고 설명 창이 나와요
  $("overlay").classList.add("hidden");
  $("introCusts").innerHTML = [0, 1, 6, 7, 3, 5].map(function (n) { return Px.img(Px.customer(n)); }).join("");
  $("logoFruits").innerHTML = FRUITS.map(function (f) { return f.id; }).concat(["blueberry", "muscat", "kiwi"])
    .map(function (id) { return Px.img(Px.half(id)); }).join("");
  $("introBtn").addEventListener("click", function () {
    Sfx.init();
    Sfx.play("start");
    $("intro").classList.add("hidden");
    $("overlay").classList.remove("hidden");
  });
})();
