// 게임 그림을 코드로 그려요 (SVG, 매끈한 음영 + 얇은 검정 테두리).
// 그림을 바꾸고 싶으면 이 파일의 그리기 함수만 고치면 돼요. 함수 이름(Px.fruit 등)은 game.js가 쓰니까 그대로 둬요.

var Px = (function () {
  var cache = {};

  function uri(svg) { return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg); }
  function svg(vb, body, defs) {
    var p = vb.split(" ");
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + vb + '" width="' + p[2] + '" height="' + p[3] + '"><defs>' + (defs || "") + "</defs>" + body + "</svg>";
  }
  function lg(id, c1, c2, x1, y1, x2, y2) {
    return '<linearGradient id="' + id + '" x1="' + (x1 || 0) + '" y1="' + (y1 || 0) + '" x2="' + (x2 === undefined ? 1 : x2) + '" y2="' + (y2 === undefined ? 1 : y2) + '"><stop offset="0" stop-color="' + c1 + '"/><stop offset="1" stop-color="' + c2 + '"/></linearGradient>';
  }
  function rg(id, c1, c2, cx, cy) {
    return '<radialGradient id="' + id + '" cx="' + (cx || 0.38) + '" cy="' + (cy || 0.3) + '" r="0.8"><stop offset="0" stop-color="' + c1 + '"/><stop offset="1" stop-color="' + c2 + '"/></radialGradient>';
  }
  function star(cx, cy, r, col) {
    var a = r * 0.3;
    return '<path d="M' + cx + " " + (cy - r) + " L" + (cx + a) + " " + (cy - a) + " L" + (cx + r) + " " + cy + " L" + (cx + a) + " " + (cy + a) +
      " L" + cx + " " + (cy + r) + " L" + (cx - a) + " " + (cy + a) + " L" + (cx - r) + " " + cy + " L" + (cx - a) + " " + (cy - a) + 'Z" fill="' + col + '" stroke="#b8860b" stroke-width="1.5" stroke-linejoin="round"/>';
  }

  // ---- 과일 (64x64 안에 그려요) ----
  function fruitDefs(id) {
    if (id === "strawberry") return lg("fg", "#ff7a68", "#c4211c");
    if (id === "mango") return lg("fg", "#ffe86e", "#f2991c");
    return lg("fg", "#ffc45e", "#ec6f0e");
  }
  function fruitBody(id) {
    if (id === "strawberry") {
      var seeds = [[22, 34], [32, 30], [42, 34], [27, 43], [37, 43], [32, 50]].map(function (p) {
        return '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="1.4" ry="2.2" fill="#ffe58a"/>';
      }).join("");
      return '<path d="M32 59C14 49 5 33 9 23C13 13 26 15 32 22C38 15 51 13 55 23C59 33 50 49 32 59Z" fill="url(#fg)" stroke="#6e1410" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<ellipse cx="22" cy="28" rx="6" ry="3.6" fill="#fff" opacity=".4" transform="rotate(-25 22 28)"/>' + seeds +
        '<path d="M32 24L21 15L26 25L15 22L27 30ZM32 24L43 15L38 25L49 22L37 30Z" fill="#43b552" stroke="#1d6a2a" stroke-width="2" stroke-linejoin="round"/>' +
        '<rect x="30" y="8" width="4" height="10" rx="2" fill="#43b552" stroke="#1d6a2a" stroke-width="1.6"/>';
    }
    if (id === "mango") {
      return '<path d="M10 38C8 20 28 8 45 15C60 21 58 42 42 54C27 63 12 53 10 38Z" fill="url(#fg)" stroke="#8a5200" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<path d="M40 21C55 26 54 43 42 52C48 42 48 31 40 21Z" fill="#ff7a3a" opacity=".5"/>' +
        '<ellipse cx="24" cy="25" rx="7" ry="3.8" fill="#fff" opacity=".45" transform="rotate(-30 24 25)"/>' +
        '<path d="M44 14C47 6 56 5 59 9C55 14 50 16 44 14Z" fill="#43b552" stroke="#1d6a2a" stroke-width="1.8" stroke-linejoin="round"/>';
    }
    return '<circle cx="32" cy="36" r="23" fill="url(#fg)" stroke="#8e4306" stroke-width="2.5"/>' +
      '<ellipse cx="23" cy="26" rx="8" ry="4.6" fill="#fff" opacity=".42" transform="rotate(-30 23 26)"/>' +
      '<circle cx="32" cy="15" r="3" fill="#b85c10"/>' +
      '<path d="M32 14C32 6 42 4 48 8C44 14 38 16 32 14Z" fill="#43b552" stroke="#1d6a2a" stroke-width="1.8" stroke-linejoin="round"/>';
  }

  // ---- 접시 위 모찌 (140x110) ----
  function cellSvg(stage, fruit, quality) {
    var defs = lg("pg", "#f6f9fc", "#a9b9ca", 0, 0, 0, 1) + rg("mg", "#ffffff", "#e8dcc6") + rg("bg", "#bd5d50", "#5a221b") + rg("dg", "#ffffff", "#e4d7bf") + (fruit ? fruitDefs(fruit) : "");
    var b = '<ellipse cx="70" cy="70" rx="64" ry="36" fill="#5f7084"/>' +
      '<ellipse cx="70" cy="64" rx="64" ry="36" fill="url(#pg)" stroke="#43546a" stroke-width="2.5"/>' +
      '<ellipse cx="70" cy="64" rx="48" ry="25" fill="#f9fcff" stroke="#c0cedb" stroke-width="1.6"/>';
    if (stage === "mochi" || stage === "redbean" || stage === "fruit") {
      b += '<ellipse cx="70" cy="62" rx="38" ry="22" fill="url(#mg)" stroke="#a29172" stroke-width="2"/>' +
        '<ellipse cx="56" cy="53" rx="12" ry="4.6" fill="#fff" opacity=".85"/>';
    }
    if (stage === "redbean" || stage === "fruit") {
      b += '<ellipse cx="70" cy="61" rx="22" ry="12" fill="url(#bg)" stroke="#3a1410" stroke-width="2"/>' +
        '<ellipse cx="62" cy="57" rx="6" ry="2.4" fill="#e9a79b" opacity=".7"/>';
    }
    if (stage === "fruit") {
      b += '<g transform="translate(46 20) scale(.75)">' + fruitBody(fruit) + "</g>";
    }
    if (stage === "wrapping" || stage === "done") {
      var bad = (stage === "done" && quality === "bad");
      var dome = '<path d="M22 68C22 34 44 18 70 18C96 18 118 34 118 68C118 82 98 90 70 90C42 90 22 82 22 68Z" fill="' + (bad ? "#ffd9d1" : "url(#dg)") + '" stroke="#9c8b6c" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<ellipse cx="50" cy="40" rx="14" ry="6.5" fill="#fff" opacity=".75" transform="rotate(-20 50 40)"/>' +
        (fruit ? '<g opacity=".92" transform="translate(50 36) scale(.62)">' + fruitBody(fruit) + "</g>" : "");
      if (bad) dome += '<path d="M66 19L73 31L63 40L72 49" fill="none" stroke="#b3261e" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>';
      b += bad ? '<g transform="rotate(-7 70 60)">' + dome + "</g>" : dome;
      if (stage === "done" && quality === "perfect") b += star(116, 22, 13, "#ffd23f") + star(100, 12, 7, "#fff0a0");
    }
    return svg("0 0 140 110", b, defs);
  }

  // ---- 쟁반 위 완성 모찌 (80x64) ----
  function miniSvg(fruit, quality) {
    var bad = quality === "bad";
    var defs = rg("dg", "#ffffff", "#e4d7bf") + fruitDefs(fruit);
    var b = '<path d="M7 40C7 18 22 8 40 8C58 8 73 18 73 40C73 52 58 58 40 58C22 58 7 52 7 40Z" fill="' + (bad ? "#ffd9d1" : "url(#dg)") + '" stroke="#9c8b6c" stroke-width="2.5"/>' +
      '<ellipse cx="28" cy="22" rx="8" ry="3.6" fill="#fff" opacity=".75" transform="rotate(-20 28 22)"/>' +
      '<g transform="translate(25 17) scale(.48)">' + fruitBody(fruit) + "</g>";
    if (bad) b += '<path d="M36 9L41 17L34 23L40 30" fill="none" stroke="#b3261e" stroke-width="2.4" stroke-linecap="round"/>';
    if (quality === "perfect") b += star(68, 12, 9, "#ffd23f");
    return svg("0 0 80 64", b, defs);
  }

  // ---- 재료 그릇 (100x102) ----
  function bowlSvg(tool) {
    var defs = lg("bw", "#ffffff", "#b9d0e5", 0, 0, 0, 1) + lg("inn", "#8ea7be", "#cddbe8", 0, 0, 0, 1) + rg("mg", "#ffffff", "#e8dcc6") + rg("bg", "#bd5d50", "#5a221b") +
      ((tool !== "mochi" && tool !== "redbean") ? fruitDefs(tool) : "");
    var b = '<ellipse cx="50" cy="52" rx="42" ry="11" fill="url(#inn)" stroke="#3d5a78" stroke-width="2.5"/>';
    if (tool === "mochi") {
      b += '<ellipse cx="32" cy="48" rx="16" ry="12" fill="url(#mg)" stroke="#a29172" stroke-width="2"/>' +
        '<ellipse cx="68" cy="48" rx="16" ry="12" fill="url(#mg)" stroke="#a29172" stroke-width="2"/>' +
        '<ellipse cx="50" cy="38" rx="17" ry="13" fill="url(#mg)" stroke="#a29172" stroke-width="2"/>' +
        '<ellipse cx="44" cy="33" rx="6" ry="2.6" fill="#fff"/>';
    } else if (tool === "redbean") {
      b += '<path d="M22 56C22 36 36 28 50 28C64 28 78 36 78 56Z" fill="url(#bg)" stroke="#3a1410" stroke-width="2.2"/>' +
        '<ellipse cx="42" cy="38" rx="8" ry="3" fill="#e9a79b" opacity=".65"/>';
    } else {
      var f = fruitBody(tool);
      b += '<g transform="translate(30 6) scale(.62)">' + f + "</g>" +
        '<g transform="translate(6 16) scale(.62)">' + f + "</g>" +
        '<g transform="translate(54 16) scale(.62)">' + f + "</g>";
    }
    b += '<path d="M8 52C8 80 28 96 50 96C72 96 92 80 92 52C92 61 73 64 50 64C27 64 8 61 8 52Z" fill="url(#bw)" stroke="#3d5a78" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<path d="M16 74C28 82 40 84 50 84C60 84 72 82 84 74" fill="none" stroke="#4a90d9" stroke-width="4.5" opacity=".75" stroke-linecap="round"/>';
    return svg("0 0 100 102", b, defs);
  }

  // ---- 손님 (90x110) ----
  var SKIN = ["#ffd9b3", "#f6c99a", "#ffe0c2", "#f2cba4", "#ffd6b0", "#f4c8a0"];
  var HAIR = ["#3b2a20", "#d9a40a", "#8a3a2a", "#b8bcc2", "#1b1b1b", "#5b3a8a"];
  var SHIRT = ["#f08a1c", "#4a9ad4", "#d6322e", "#3ea34a", "#b469c9", "#6b7a8a"];
  function customerSvg(i) {
    i = i % 6;
    var skin = SKIN[i], hair = HAIR[i], shirt = SHIRT[i];
    var defs = lg("sh", shirt, "#222", 0, 0, 0, 2.4) + rg("sk", "#fff0dc", skin);
    var b = '<path d="M8 110C8 82 24 72 45 72C66 72 82 82 82 110Z" fill="url(#sh)" stroke="#1b1b1b" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<rect x="37" y="60" width="16" height="16" rx="6" fill="' + skin + '" stroke="#1b1b1b" stroke-width="2"/>' +
      '<path d="M35 74L45 88L55 74Z" fill="' + skin + '" stroke="#1b1b1b" stroke-width="2" stroke-linejoin="round"/>';
    if (i === 3) b += '<circle cx="45" cy="9" r="9" fill="' + hair + '" stroke="#1b1b1b" stroke-width="2.5"/>';   // 올림머리
    b += '<ellipse cx="45" cy="44" rx="24" ry="26" fill="url(#sk)" stroke="#1b1b1b" stroke-width="2.5"/>';
    if (i === 5) {                                                                                                    // 털모자
      b += '<path d="M20 38C20 14 34 8 45 8C56 8 70 14 70 38C60 32 30 32 20 38Z" fill="#d6322e" stroke="#1b1b1b" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<rect x="19" y="32" width="52" height="10" rx="5" fill="#fff" stroke="#1b1b1b" stroke-width="2.2"/><circle cx="45" cy="6" r="5.5" fill="#fff" stroke="#1b1b1b" stroke-width="2"/>';
    } else {
      b += '<path d="M20 42C18 20 32 12 45 12C60 12 74 20 70 42C66 32 58 27 45 27C32 27 24 32 20 42Z" fill="' + hair + '" stroke="#1b1b1b" stroke-width="2.5" stroke-linejoin="round"/>';
    }
    b += '<ellipse cx="35" cy="47" rx="3.3" ry="4.6" fill="#1b1b1b"/><ellipse cx="55" cy="47" rx="3.3" ry="4.6" fill="#1b1b1b"/>' +
      '<circle cx="36" cy="45" r="1.2" fill="#fff"/><circle cx="56" cy="45" r="1.2" fill="#fff"/>' +
      '<ellipse cx="29" cy="57" rx="5" ry="3" fill="#ff8a7a" opacity=".5"/><ellipse cx="61" cy="57" rx="5" ry="3" fill="#ff8a7a" opacity=".5"/>' +
      '<path d="M38 58Q45 65 52 58" fill="none" stroke="#8a2a20" stroke-width="2.6" stroke-linecap="round"/>';
    if (i === 2) b += '<circle cx="35" cy="47" r="8.5" fill="none" stroke="#1b1b1b" stroke-width="2.2"/><circle cx="55" cy="47" r="8.5" fill="none" stroke="#1b1b1b" stroke-width="2.2"/><path d="M43.5 47H46.5" stroke="#1b1b1b" stroke-width="2.2"/>';
    return svg("0 0 90 110", b, defs);
  }

  // ---- 반으로 가른 과일모찌 단면 (80x64): 모찌 껍질 > 팥 > 과일 ----
  function halfSvg(fruit) {
    var defs = rg("mg", "#ffffff", "#e8dcc6") + rg("bg", "#bd5d50", "#5a221b");
    var inner = "";
    if (fruit === "strawberry") {
      defs += rg("fi", "#ff8a78", "#d6322e", 0.5, 0.5);
      inner = '<ellipse cx="40" cy="36" rx="15" ry="13" fill="url(#fi)" stroke="#8e1d1a" stroke-width="1.6"/>' +
        '<ellipse cx="40" cy="36" rx="5.5" ry="6" fill="#ffe6e0"/>' +
        '<path d="M40 36L40 25M40 36L50 30M40 36L51 40M40 36L40 48M40 36L30 40M40 36L29 30" stroke="#ffd0c8" stroke-width="1.4" stroke-linecap="round"/>';
    } else if (fruit === "mango") {
      defs += rg("fi", "#ffe86e", "#f2991c", 0.5, 0.5);
      inner = '<ellipse cx="40" cy="36" rx="15" ry="13" fill="url(#fi)" stroke="#b87400" stroke-width="1.6"/>' +
        '<ellipse cx="40" cy="36" rx="5" ry="7" fill="#f7d070" stroke="#d9a030" stroke-width="1.4"/>' +
        '<path d="M32 30Q40 26 48 30" fill="none" stroke="#fff3a0" stroke-width="1.6" stroke-linecap="round"/>';
    } else if (fruit === "blueberry") {
      defs += rg("fi", "#8a8fe0", "#3a3f9e", 0.5, 0.5);
      inner = '<ellipse cx="40" cy="36" rx="15" ry="13" fill="url(#fi)" stroke="#1f2260" stroke-width="1.6"/>' +
        '<ellipse cx="40" cy="36" rx="9" ry="7.5" fill="#b9bdf2" opacity=".55"/>' +
        '<circle cx="40" cy="36" r="2.6" fill="#e8eaff"/><circle cx="33" cy="33" r="1.4" fill="#e8eaff"/><circle cx="47" cy="34" r="1.4" fill="#e8eaff"/><circle cx="35" cy="42" r="1.4" fill="#e8eaff"/><circle cx="46" cy="42" r="1.4" fill="#e8eaff"/>';
    } else if (fruit === "muscat") {
      defs += rg("fi", "#f4ffb0", "#9ed84a", 0.5, 0.5);
      inner = '<ellipse cx="40" cy="36" rx="15" ry="13" fill="url(#fi)" stroke="#5c8c1c" stroke-width="1.6"/>' +
        '<ellipse cx="40" cy="36" rx="6" ry="8" fill="#e6f7a0" stroke="#8fba3a" stroke-width="1.3"/>' +
        '<ellipse cx="40" cy="36" rx="2.2" ry="3.6" fill="#8a7a2a"/><path d="M31 30Q40 25 49 30" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round" opacity=".8"/>';
    } else if (fruit === "kiwi") {
      defs += rg("fi", "#b6e86a", "#5aa72a", 0.5, 0.5);
      inner = '<ellipse cx="40" cy="36" rx="15" ry="13" fill="url(#fi)" stroke="#2f6d12" stroke-width="1.6"/>' +
        '<ellipse cx="40" cy="36" rx="5" ry="4.4" fill="#f6ffd8"/>' +
        '<g fill="#1b1b1b"><ellipse cx="40" cy="27.5" rx="1" ry="1.6"/><ellipse cx="47" cy="30" rx="1" ry="1.6" transform="rotate(50 47 30)"/><ellipse cx="49" cy="37" rx="1" ry="1.6" transform="rotate(90 49 37)"/><ellipse cx="46" cy="43.5" rx="1" ry="1.6" transform="rotate(130 46 43.5)"/><ellipse cx="40" cy="45" rx="1" ry="1.6"/><ellipse cx="34" cy="43.5" rx="1" ry="1.6" transform="rotate(50 34 43.5)"/><ellipse cx="31" cy="37" rx="1" ry="1.6" transform="rotate(90 31 37)"/><ellipse cx="34" cy="30" rx="1" ry="1.6" transform="rotate(130 34 30)"/></g>';
    } else {
      defs += rg("fi", "#ffc45e", "#ec6f0e", 0.5, 0.5);
      inner = '<ellipse cx="40" cy="36" rx="15" ry="13" fill="url(#fi)" stroke="#b85c10" stroke-width="1.6"/>' +
        '<circle cx="40" cy="36" r="2" fill="#ffe6b0"/>' +
        '<path d="M40 36L40 24.5M40 36L51 31M40 36L51 41M40 36L40 48M40 36L29 41M40 36L29 31" stroke="#ffe6b0" stroke-width="1.6" stroke-linecap="round"/>';
    }
    var b = '<ellipse cx="40" cy="56" rx="32" ry="6" fill="rgba(0,0,0,.28)"/>' +
      '<path d="M6 50C6 22 22 8 40 8C58 8 74 22 74 50C74 56 58 58 40 58C22 58 6 56 6 50Z" fill="url(#mg)" stroke="#9c8b6c" stroke-width="2.6" stroke-linejoin="round"/>' +
      '<ellipse cx="40" cy="38" rx="21" ry="19" fill="url(#bg)" stroke="#3a1410" stroke-width="2"/>' + inner +
      '<ellipse cx="22" cy="24" rx="8" ry="3.4" fill="#fff" opacity=".8" transform="rotate(-28 22 24)"/>';
    return svg("0 0 80 64", b, defs);
  }

  // ---- 손님 6명: 머리, 얼굴, 옷, 소품이 전부 달라요 ----
  var K = "#1b1b1b";
  function eyes(o) {   // o: {dx, y, rx, ry}
    var l = 45 - o.dx, r = 45 + o.dx;
    return '<ellipse cx="' + l + '" cy="' + o.y + '" rx="' + o.rx + '" ry="' + o.ry + '" fill="' + K + '"/><ellipse cx="' + r + '" cy="' + o.y + '" rx="' + o.rx + '" ry="' + o.ry + '" fill="' + K + '"/>' +
      '<circle cx="' + (l + 1) + '" cy="' + (o.y - 1.6) + '" r="1.3" fill="#fff"/><circle cx="' + (r + 1) + '" cy="' + (o.y - 1.6) + '" r="1.3" fill="#fff"/>';
  }
  function customerSvg2(i) {
    i = i % 8;
    var defs = rg("sk", "#fff0dc", ["#f6c99a", "#ffe0c2", "#f2cba4", "#e9b98a", "#ffd9b3", "#f4c8a0", "#ffe0c2", "#ffd9b3"][i]);
    var skin = "url(#sk)", b = "";
    function body(col, col2, neck) {
      return '<path d="M6 110C6 82 24 72 45 72C66 72 84 82 84 110Z" fill="' + col + '" stroke="' + K + '" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<path d="M6 110C6 96 12 88 20 84L20 110Z" fill="' + col2 + '" opacity=".35"/>' +
        '<rect x="38" y="60" width="14" height="16" rx="6" fill="#e7b88c" stroke="' + K + '" stroke-width="2"/>';
    }
    if (i === 0) {          // 수염 아저씨: 넓은 얼굴, 짙은 눈썹, 콧수염, 주황 티
      b += body("#f08a1c", "#fff") + '<path d="M36 76L45 90L54 76Z" fill="#e7b88c" stroke="' + K + '" stroke-width="2"/>' +
        '<path d="M18 44C16 12 74 12 72 44Z" fill="#2a2018" stroke="' + K + '" stroke-width="2.5"/>' +
        '<ellipse cx="45" cy="46" rx="27" ry="25" fill="' + skin + '" stroke="' + K + '" stroke-width="2.5"/>' +
        '<path d="M18 40C18 16 36 12 45 12C54 12 72 16 72 40C66 28 56 24 45 24C34 24 24 28 18 40Z" fill="#2a2018" stroke="' + K + '" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<path d="M26 38L40 41M64 38L50 41" stroke="' + K + '" stroke-width="4" stroke-linecap="round"/>' + eyes({ dx: 10, y: 47, rx: 2.6, ry: 3.4 }) +
        '<path d="M30 58C34 52 42 55 45 57C48 55 56 52 60 58C54 62 48 60 45 60C42 60 36 62 30 58Z" fill="#2a2018" stroke="' + K + '" stroke-width="1.5"/>' +
        '<path d="M38 66Q45 70 52 66" fill="none" stroke="#8a2a20" stroke-width="2.6" stroke-linecap="round"/>';
    } else if (i === 1) {   // 양갈래 금발 소녀: 큰 눈, 주근깨, 활짝 웃음
      b += body("#4a9ad4", "#fff") + '<circle cx="14" cy="50" r="9" fill="#f2c230" stroke="' + K + '" stroke-width="2.5"/><circle cx="76" cy="50" r="9" fill="#f2c230" stroke="' + K + '" stroke-width="2.5"/>' +
        '<path d="M16 42L12 66L22 60Z M74 42L78 66L68 60Z" fill="#f2c230" stroke="' + K + '" stroke-width="2.2" stroke-linejoin="round"/>' +
        '<ellipse cx="45" cy="44" rx="25" ry="26" fill="' + skin + '" stroke="' + K + '" stroke-width="2.5"/>' +
        '<path d="M20 42C18 16 34 10 45 10C58 10 72 16 70 42C62 30 54 26 45 28C36 26 28 30 20 42Z" fill="#f2c230" stroke="' + K + '" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<circle cx="12" cy="42" r="4.5" fill="#e5484d" stroke="' + K + '" stroke-width="1.8"/><circle cx="78" cy="42" r="4.5" fill="#e5484d" stroke="' + K + '" stroke-width="1.8"/>' +
        eyes({ dx: 10, y: 47, rx: 4, ry: 5.2 }) +
        '<g fill="#e08a6a"><circle cx="27" cy="57" r="1.2"/><circle cx="31" cy="59" r="1.2"/><circle cx="59" cy="59" r="1.2"/><circle cx="63" cy="57" r="1.2"/></g>' +
        '<path d="M36 58Q45 72 54 58Z" fill="#b3261e" stroke="' + K + '" stroke-width="2" stroke-linejoin="round"/><path d="M40 63Q45 66 50 63" fill="#ff8a8a"/>';
    } else if (i === 2) {   // 안경 대학생: 부스스한 갈색 머리, 동그란 안경, 빨간 후드
      b += body("#d6322e", "#fff") + '<path d="M30 74Q45 92 60 74" fill="none" stroke="' + K + '" stroke-width="2.5"/><path d="M45 82V100" stroke="#fff" stroke-width="2.5"/>' +
        '<ellipse cx="45" cy="44" rx="23" ry="26" fill="' + skin + '" stroke="' + K + '" stroke-width="2.5"/>' +
        '<path d="M20 44C14 20 24 8 34 10C38 4 52 4 56 10C68 8 76 20 70 44C66 32 60 24 50 22L40 30L30 24C24 28 22 36 20 44Z" fill="#7a4a2a" stroke="' + K + '" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<path d="M34 8L30 0M46 6L47 -2M58 9L63 2" stroke="#7a4a2a" stroke-width="3" stroke-linecap="round"/>' +
        '<circle cx="35" cy="47" r="9" fill="#fff" fill-opacity=".45" stroke="' + K + '" stroke-width="2.4"/><circle cx="55" cy="47" r="9" fill="#fff" fill-opacity=".45" stroke="' + K + '" stroke-width="2.4"/><path d="M44 46H46" stroke="' + K + '" stroke-width="2.4"/>' +
        eyes({ dx: 10, y: 47, rx: 2.4, ry: 3 }) + '<path d="M39 62Q45 66 51 62" fill="none" stroke="#8a2a20" stroke-width="2.6" stroke-linecap="round"/>';
    } else if (i === 3) {   // 할머니: 회색 올림머리, 주름, 웃는 눈, 초록 카디건
      b += '<circle cx="45" cy="10" r="10" fill="#c9ccd1" stroke="' + K + '" stroke-width="2.5"/>' + body("#3ea34a", "#fff") +
        '<path d="M45 76V110" stroke="' + K + '" stroke-width="2"/><circle cx="41" cy="90" r="1.8" fill="#fff"/><circle cx="41" cy="100" r="1.8" fill="#fff"/>' +
        '<ellipse cx="45" cy="45" rx="24" ry="25" fill="' + skin + '" stroke="' + K + '" stroke-width="2.5"/>' +
        '<path d="M21 46C18 20 32 14 45 14C58 14 72 20 69 46C66 34 58 28 45 28C32 28 24 34 21 46Z" fill="#c9ccd1" stroke="' + K + '" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<path d="M26 40Q45 33 64 40" fill="none" stroke="#a8abb0" stroke-width="2"/>' +
        '<path d="M29 48Q35 42 41 48M49 48Q55 42 61 48" fill="none" stroke="' + K + '" stroke-width="3" stroke-linecap="round"/>' +
        '<path d="M26 53Q29 55 32 53M58 53Q61 55 64 53" fill="none" stroke="#c9976a" stroke-width="1.6"/>' +
        '<ellipse cx="29" cy="58" rx="5" ry="3" fill="#ff8a7a" opacity=".55"/><ellipse cx="61" cy="58" rx="5" ry="3" fill="#ff8a7a" opacity=".55"/>' +
        '<path d="M37 60Q45 68 53 60" fill="none" stroke="#8a2a20" stroke-width="2.6" stroke-linecap="round"/>';
    } else if (i === 4) {   // 꼬마: 큰 머리, 바가지 머리, 앞니 빠짐, 노란 우비
      b += '<path d="M10 110C10 88 26 80 45 80C64 80 80 88 80 110Z" fill="#ffd23f" stroke="' + K + '" stroke-width="2.5" stroke-linejoin="round"/><rect x="38" y="68" width="14" height="14" rx="6" fill="#e7b88c" stroke="' + K + '" stroke-width="2"/>' +
        '<path d="M30 82L45 94L60 82" fill="#e8a800" stroke="' + K + '" stroke-width="2" stroke-linejoin="round"/>' +
        '<ellipse cx="45" cy="42" rx="30" ry="29" fill="' + skin + '" stroke="' + K + '" stroke-width="2.5"/>' +
        '<path d="M15 42C12 8 78 8 75 42L75 30C75 16 62 12 45 12C28 12 15 16 15 30Z" fill="' + K + '"/><path d="M16 36C14 14 30 10 45 10C60 10 76 14 74 36C66 24 24 24 16 36Z" fill="#1f1a17" stroke="' + K + '" stroke-width="2.5" stroke-linejoin="round"/>' +
        eyes({ dx: 11, y: 46, rx: 4.4, ry: 5.6 }) +
        '<ellipse cx="25" cy="57" rx="5.5" ry="3.4" fill="#ff7a6a" opacity=".6"/><ellipse cx="65" cy="57" rx="5.5" ry="3.4" fill="#ff7a6a" opacity=".6"/>' +
        '<path d="M36 58Q45 70 54 58Z" fill="#b3261e" stroke="' + K + '" stroke-width="2" stroke-linejoin="round"/><rect x="41" y="58" width="4" height="4" fill="#fff"/>';
    } else if (i === 6) {   // 교복 학생: 단정한 단발, 흰 셔츠 + 남색 재킷 + 빨간 리본, 가방끈
      b += '<path d="M6 110C6 82 24 72 45 72C66 72 84 82 84 110Z" fill="#26345e" stroke="' + K + '" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<rect x="38" y="60" width="14" height="16" rx="6" fill="#e7b88c" stroke="' + K + '" stroke-width="2"/>' +
        '<path d="M33 74L45 92L57 74Z" fill="#fff" stroke="' + K + '" stroke-width="2" stroke-linejoin="round"/>' +
        '<path d="M45 84L37 80L37 90Z M45 84L53 80L53 90Z" fill="#d6322e" stroke="' + K + '" stroke-width="1.8" stroke-linejoin="round"/><circle cx="45" cy="84" r="2.6" fill="#a31f1b" stroke="' + K + '" stroke-width="1.4"/>' +
        '<path d="M14 90L22 110M76 90L68 110" stroke="#8a5a2a" stroke-width="5" stroke-linecap="round"/>' +
        '<path d="M20 44C14 60 18 76 24 78L28 50Z M70 44C76 60 72 76 66 78L62 50Z" fill="#1f1a17" stroke="' + K + '" stroke-width="2.2" stroke-linejoin="round"/>' +
        '<ellipse cx="45" cy="45" rx="23" ry="25" fill="' + skin + '" stroke="' + K + '" stroke-width="2.5"/>' +
        '<path d="M19 46C16 16 32 8 45 8C58 8 74 16 71 46C70 34 62 26 52 26L38 26C28 26 20 34 19 46Z" fill="#1f1a17" stroke="' + K + '" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<path d="M34 14Q40 10 46 14" fill="none" stroke="#5a5048" stroke-width="2" stroke-linecap="round"/>' +
        eyes({ dx: 10, y: 47, rx: 3, ry: 4 }) + '<ellipse cx="29" cy="56" rx="4.5" ry="2.8" fill="#ff8a7a" opacity=".5"/><ellipse cx="61" cy="56" rx="4.5" ry="2.8" fill="#ff8a7a" opacity=".5"/>' +
        '<path d="M39 60Q45 65 51 60" fill="none" stroke="#8a2a20" stroke-width="2.6" stroke-linecap="round"/>';
    } else if (i === 7) {   // 어린아이: 곰 귀 모자, 아주 큰 머리, 반짝 눈, 막대사탕
      b += '<path d="M14 110C14 92 28 86 45 86C62 86 76 92 76 110Z" fill="#f48fb1" stroke="' + K + '" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<circle cx="76" cy="84" r="9" fill="#ff5c8a" stroke="' + K + '" stroke-width="2.2"/><path d="M76 84m-5 0a5 5 0 1 0 10 0M76 84m-2.5 0a2.5 2.5 0 1 0 5 0" fill="none" stroke="#fff" stroke-width="1.6"/><path d="M76 93L72 110" stroke="#e8e8e8" stroke-width="3" stroke-linecap="round"/>' +
        '<circle cx="22" cy="14" r="9" fill="#8a5a3a" stroke="' + K + '" stroke-width="2.5"/><circle cx="22" cy="14" r="4.5" fill="#f4b8a0"/>' +
        '<circle cx="68" cy="14" r="9" fill="#8a5a3a" stroke="' + K + '" stroke-width="2.5"/><circle cx="68" cy="14" r="4.5" fill="#f4b8a0"/>' +
        '<ellipse cx="45" cy="48" rx="31" ry="32" fill="' + skin + '" stroke="' + K + '" stroke-width="2.5"/>' +
        '<path d="M14 46C12 18 28 12 45 12C62 12 78 18 76 46C70 34 62 30 45 30C28 30 20 34 14 46Z" fill="#8a5a3a" stroke="' + K + '" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<path d="M44 14Q45 22 46 30" stroke="#6a4226" stroke-width="2" fill="none"/>' +
        eyes({ dx: 12, y: 50, rx: 5.2, ry: 6.4 }) + '<circle cx="35" cy="48" r="1.6" fill="#fff"/><circle cx="59" cy="48" r="1.6" fill="#fff"/>' +
        '<ellipse cx="24" cy="62" rx="6" ry="3.6" fill="#ff7a6a" opacity=".6"/><ellipse cx="66" cy="62" rx="6" ry="3.6" fill="#ff7a6a" opacity=".6"/>' +
        '<path d="M40 63Q45 69 50 63" fill="none" stroke="#8a2a20" stroke-width="2.6" stroke-linecap="round"/>';
    } else {                // 힙스터: 회색 비니, 수염, 선글라스 느낌의 졸린 눈, 보라 재킷
      b += body("#6b4a9a", "#fff") + '<path d="M30 74L45 98L60 74" fill="#3d2a5c" stroke="' + K + '" stroke-width="2" stroke-linejoin="round"/>' +
        '<ellipse cx="45" cy="46" rx="24" ry="25" fill="' + skin + '" stroke="' + K + '" stroke-width="2.5"/>' +
        '<path d="M22 56C22 72 34 78 45 78C56 78 68 72 68 56C62 62 56 60 45 62C34 60 28 62 22 56Z" fill="#5a3a22" stroke="' + K + '" stroke-width="2.2" stroke-linejoin="round"/>' +
        '<path d="M20 38C20 12 34 6 45 6C56 6 70 12 70 38Z" fill="#8c939b" stroke="' + K + '" stroke-width="2.5" stroke-linejoin="round"/>' +
        '<rect x="18" y="32" width="54" height="10" rx="5" fill="#6b727a" stroke="' + K + '" stroke-width="2.2"/><path d="M26 33V41M34 33V41M42 33V41M50 33V41M58 33V41M66 33V41" stroke="#4d535a" stroke-width="1.4"/>' +
        '<rect x="27" y="45" width="15" height="9" rx="3" fill="#222" stroke="' + K + '" stroke-width="2"/><rect x="48" y="45" width="15" height="9" rx="3" fill="#222" stroke="' + K + '" stroke-width="2"/><path d="M42 48H48" stroke="' + K + '" stroke-width="2.4"/>' +
        '<path d="M29 47L36 47" stroke="#fff" stroke-width="1.6" opacity=".6"/><path d="M40 66Q45 69 50 66" fill="none" stroke="#f3d6c0" stroke-width="2.4" stroke-linecap="round"/>';
    }
    return svg("0 0 90 110", b, defs);
  }

  // ---- 손님 8명 (사실적인 비율): 갸름한 얼굴, 코·귀·목, 음영, 눈매가 있는 눈 ----
  var OUT = "#2a1d18";
  var JAW = {
    normal: "M25 38C25 21 35 13 45 13C55 13 65 21 65 38C65 50 61 60 54 66C50 69.5 40 69.5 36 66C29 60 25 50 25 38Z",
    strong: "M24 37C24 21 34 13 45 13C56 13 66 21 66 37C66 49 63 60 57 66.5C52 71 38 71 33 66.5C27 60 24 49 24 37Z",
    soft: "M26 39C26 21 35 14 45 14C55 14 64 21 64 39C64 53 57 65 45 67C33 65 26 53 26 39Z"
  };
  function eyeSvg(cx, cy, s, iris, lash) {
    var w = 5.4 * s, h = 3 * s, dir = cx < 45 ? -1 : 1, o = cx + dir * w;
    return '<path d="M' + (cx - w) + " " + cy + " Q" + cx + " " + (cy - h * 1.6) + " " + (cx + w) + " " + cy + " Q" + cx + " " + (cy + h) + " " + (cx - w) + " " + cy + 'Z" fill="#fff" stroke="' + OUT + '" stroke-width="1"/>' +
      '<circle cx="' + cx + '" cy="' + (cy - 0.3) + '" r="' + (2.5 * s) + '" fill="' + iris + '"/><circle cx="' + cx + '" cy="' + (cy - 0.3) + '" r="' + (1.2 * s) + '" fill="#111"/>' +
      '<circle cx="' + (cx + 0.9) + '" cy="' + (cy - 1.2) + '" r="0.8" fill="#fff"/>' +
      '<path d="M' + (cx - w - 0.4) + " " + (cy + 0.2) + " Q" + cx + " " + (cy - h * 2) + " " + (cx + w + 0.4) + " " + (cy + 0.2) + '" fill="none" stroke="' + OUT + '" stroke-width="1.7" stroke-linecap="round"/>' +
      (lash ? '<path d="M' + o + " " + (cy - 0.6) + " L" + (o + dir * 2.4) + " " + (cy - 2.4) + '" stroke="' + OUT + '" stroke-width="1.4" stroke-linecap="round"/>' : "");
  }
  function browSvg(cx, cy, col, w, angry) {
    var dir = cx < 45 ? -1 : 1, inner = cx - dir * 6, outer = cx + dir * 6;
    var iy = cy - 6 + (angry ? 2.5 : 0), oy = cy - 6.6 - (angry ? 0.5 : 0);
    return '<path d="M' + inner + " " + iy + " Q" + cx + " " + (cy - 9.4) + " " + outer + " " + oy + '" fill="none" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round"/>';
  }
  function customerSvg3(i) {
    i = i % 8;
    var P = [
      { skin: "#f1c29a", shade: "#cf9468", shirt: "#f08a1c", hair: "#2a2018", jaw: "strong", iris: "#5a3a22" },
      { skin: "#fbd5b5", shade: "#e8a483", shirt: "#4a9ad4", hair: "#e8b92f", jaw: "soft", iris: "#3a78b8", lash: 1 },
      { skin: "#f6cfa8", shade: "#d6a077", shirt: "#d6322e", hair: "#6b4426", jaw: "normal", iris: "#4a3020" },
      { skin: "#f2cdb0", shade: "#d09c7d", shirt: "#3ea34a", hair: "#cfd2d6", jaw: "normal", iris: "#4a4a4a" },
      { skin: "#f8d2ae", shade: "#dca47c", shirt: "#ffd23f", hair: "#1f1a17", jaw: "soft", iris: "#3a2a1c", kid: 1 },
      { skin: "#e3b48c", shade: "#bd865c", shirt: "#6b4a9a", hair: "#5a3a22", jaw: "strong", iris: "#3a2a1c" },
      { skin: "#fbdcc0", shade: "#e6b090", shirt: "#26345e", hair: "#1b1714", jaw: "soft", iris: "#3a2a1c", lash: 1 },
      { skin: "#fbd5b5", shade: "#e8a483", shirt: "#f48fb1", hair: "#8a5a3a", jaw: "soft", iris: "#3a2a1c", kid: 1, lash: 1 }
    ][i];
    var defs = '<linearGradient id="fs" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="' + P.shade + '"/><stop offset=".28" stop-color="' + P.skin + '"/><stop offset=".72" stop-color="' + P.skin + '"/><stop offset="1" stop-color="' + P.shade + '"/></linearGradient>' +
      '<linearGradient id="bs" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".28"/><stop offset=".3" stop-color="#000" stop-opacity="0"/><stop offset=".75" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient>';
    var kid = P.kid, ey = kid ? 45 : 42, es = kid ? 1.28 : 1, ex = kid ? 8.8 : 9.4;
    var hairBack = "", hairFront = "", extras = "", brows = "", mouth, body, neckExtra = "";
    var bodyPath = "M4 110C4 86 22 77 45 77C68 77 86 86 86 110Z";
    // 머리카락/소품/표정은 사람마다 따로
    if (i === 0) {
      hairFront = '<path d="M23 38C20 15 34 8 45 8C56 8 70 15 67 38C65 28 60 22 54 20C48 25 40 26 34 21C28 24 25 30 23 38Z" fill="' + P.hair + '" stroke="' + OUT + '" stroke-width="1.6" stroke-linejoin="round"/><path d="M33 13Q45 8 56 13" stroke="#5a4a3a" stroke-width="1.5" fill="none" stroke-linecap="round"/>';
      extras = '<path d="M30 57Q45 78 60 57Q59 68 45 71Q31 68 30 57Z" fill="#2a2018" opacity=".22"/><path d="M36.5 58Q41 55 45 57.2Q49 55 53.5 58Q49 61.2 45 59.6Q41 61.2 36.5 58Z" fill="' + P.hair + '"/>';
      brows = browSvg(35.6, ey, P.hair, 2.8, true) + browSvg(54.4, ey, P.hair, 2.8, true);
      mouth = '<path d="M39.5 63.5Q45 65 50.5 63.5" fill="none" stroke="#8a3a30" stroke-width="1.8" stroke-linecap="round"/>';
      body = '<path d="' + bodyPath + '" fill="#f08a1c" stroke="' + OUT + '" stroke-width="2" stroke-linejoin="round"/><path d="M33 77L45 92L57 77L52 75L45 82L38 75Z" fill="#fff" stroke="' + OUT + '" stroke-width="1.6" stroke-linejoin="round"/><path d="M45 85V110" stroke="' + OUT + '" stroke-width="1.4"/>';
    } else if (i === 1) {
      hairBack = '<path d="M25 36C12 42 6 62 10 84C17 80 23 70 26 56Z M65 36C78 42 84 62 80 84C73 80 67 70 64 56Z" fill="' + P.hair + '" stroke="' + OUT + '" stroke-width="1.6" stroke-linejoin="round"/><circle cx="14" cy="46" r="3.6" fill="#e5484d" stroke="' + OUT + '" stroke-width="1.3"/><circle cx="76" cy="46" r="3.6" fill="#e5484d" stroke="' + OUT + '" stroke-width="1.3"/>';
      hairFront = '<path d="M24 40C20 15 34 8 45 8C58 8 71 15 66 40C63 28 56 20 47 20C40 28 31 31 24 40Z" fill="' + P.hair + '" stroke="' + OUT + '" stroke-width="1.6" stroke-linejoin="round"/><path d="M34 12Q42 8 52 11" stroke="#fff3b0" stroke-width="1.7" fill="none" stroke-linecap="round"/>';
      extras = '<g fill="#d98a6a"><circle cx="30" cy="52" r=".9"/><circle cx="33" cy="53.5" r=".9"/><circle cx="57" cy="53.5" r=".9"/><circle cx="60" cy="52" r=".9"/></g>';
      brows = browSvg(35.6, ey, "#a8801c", 1.8) + browSvg(54.4, ey, "#a8801c", 1.8);
      mouth = '<path d="M39 61Q45 68 51 61Q45 63 39 61Z" fill="#b03a3a" stroke="' + OUT + '" stroke-width="1.1" stroke-linejoin="round"/><path d="M41 62.3Q45 63.8 49 62.3" stroke="#fff" stroke-width="1.2" fill="none"/>';
      body = '<path d="' + bodyPath + '" fill="#4a9ad4" stroke="' + OUT + '" stroke-width="2" stroke-linejoin="round"/><path d="M31 77Q45 92 59 77" fill="' + P.skin + '" stroke="' + OUT + '" stroke-width="1.6"/>';
    } else if (i === 2) {
      hairFront = '<path d="M23 40C16 22 24 8 36 9C40 4 52 4 56 9C68 8 74 22 67 40C65 30 60 24 52 22L42 28L33 22C28 26 25 32 23 40Z" fill="' + P.hair + '" stroke="' + OUT + '" stroke-width="1.6" stroke-linejoin="round"/><path d="M31 11L28 5M44 8L45 2M57 11L62 5" stroke="' + P.hair + '" stroke-width="2.6" stroke-linecap="round"/>';
      extras = '<rect x="26.5" y="37" width="15" height="11" rx="3.5" fill="#fff" fill-opacity=".22" stroke="#222" stroke-width="1.7"/><rect x="48.5" y="37" width="15" height="11" rx="3.5" fill="#fff" fill-opacity=".22" stroke="#222" stroke-width="1.7"/><path d="M41.5 41H48.5" stroke="#222" stroke-width="1.7"/>';
      brows = browSvg(35.6, ey - 1, P.hair, 2.2) + browSvg(54.4, ey - 1, P.hair, 2.2);
      mouth = '<path d="M39.5 62Q45 66 50.5 62" fill="none" stroke="#a23a3a" stroke-width="1.9" stroke-linecap="round"/>';
      body = '<path d="M16 84Q45 66 74 84L86 110H4Z" fill="#a82420" stroke="' + OUT + '" stroke-width="2" stroke-linejoin="round"/><path d="' + bodyPath + '" fill="#d6322e" stroke="' + OUT + '" stroke-width="2" stroke-linejoin="round"/><path d="M33 77Q45 88 57 77" fill="' + P.skin + '" stroke="' + OUT + '" stroke-width="1.5"/><path d="M40 84V100M50 84V100" stroke="#fff" stroke-width="1.7" stroke-linecap="round"/>';
    } else if (i === 3) {
      hairBack = '<circle cx="45" cy="8" r="9" fill="' + P.hair + '" stroke="' + OUT + '" stroke-width="1.6"/><path d="M40 5Q45 2 50 5" stroke="#fff" stroke-width="1.4" fill="none"/>';
      hairFront = '<path d="M23 40C20 17 33 10 45 10C57 10 70 17 67 40C65 30 58 24 45 24C32 24 25 30 23 40Z" fill="' + P.hair + '" stroke="' + OUT + '" stroke-width="1.6" stroke-linejoin="round"/><path d="M31 18Q45 11 59 18" stroke="#fff" stroke-width="1.4" fill="none" stroke-linecap="round"/>';
      extras = '<g fill="none" stroke="#c9976a" stroke-width="1.1" stroke-linecap="round"><path d="M32 26Q45 23 58 26"/><path d="M34 29Q45 27 56 29"/><path d="M26.5 44L29 45M26.5 46.5L29 46.6M63.5 44L61 45M63.5 46.5L61 46.6"/><path d="M36.5 55Q35 59 37 62M53.5 55Q55 59 53 62"/></g>' +
        '<circle cx="35.6" cy="42" r="7" fill="#fff" fill-opacity=".18" stroke="#b8860b" stroke-width="1.5"/><circle cx="54.4" cy="42" r="7" fill="#fff" fill-opacity=".18" stroke="#b8860b" stroke-width="1.5"/><path d="M42.6 41.5H47.4" stroke="#b8860b" stroke-width="1.5"/>';
      brows = browSvg(35.6, ey - 1, "#a9acb0", 1.8) + browSvg(54.4, ey - 1, "#a9acb0", 1.8);
      mouth = '<path d="M38.5 61Q45 67 51.5 61" fill="none" stroke="#a23a3a" stroke-width="1.9" stroke-linecap="round"/>';
      body = '<path d="' + bodyPath + '" fill="#3ea34a" stroke="' + OUT + '" stroke-width="2" stroke-linejoin="round"/><path d="M34 77Q45 90 56 77L52 110H38Z" fill="#f7efe0" stroke="' + OUT + '" stroke-width="1.5" stroke-linejoin="round"/><g fill="#fff" stroke="#c9b99a" stroke-width=".6"><circle cx="38" cy="82" r="1.5"/><circle cx="42" cy="85" r="1.5"/><circle cx="46" cy="86.2" r="1.5"/><circle cx="50" cy="85" r="1.5"/><circle cx="54" cy="82" r="1.5"/></g>';
    } else if (i === 4) {
      hairFront = '<path d="M23 44C18 14 34 7 45 7C56 7 72 14 67 44C66 35 64 29 62 26C52 30 38 30 28 26C26 29 24 35 23 44Z" fill="' + P.hair + '" stroke="' + OUT + '" stroke-width="1.6" stroke-linejoin="round"/><path d="M32 12Q44 6 56 11" stroke="#6a625c" stroke-width="1.6" fill="none" stroke-linecap="round"/>';
      extras = '<ellipse cx="31" cy="55" rx="4.6" ry="3" fill="#ff7a6a" opacity=".45"/><ellipse cx="59" cy="55" rx="4.6" ry="3" fill="#ff7a6a" opacity=".45"/>';
      brows = browSvg(36, ey, P.hair, 2) + browSvg(54, ey, P.hair, 2);
      mouth = '<path d="M38 61Q45 69 52 61Z" fill="#a8302c" stroke="' + OUT + '" stroke-width="1.1" stroke-linejoin="round"/><rect x="43" y="61.2" width="3.4" height="3" fill="#fff"/>';
      body = '<path d="M8 110C8 88 24 80 45 80C66 80 82 88 82 110Z" fill="#ffd23f" stroke="' + OUT + '" stroke-width="2" stroke-linejoin="round"/><path d="M30 80L45 94L60 80" fill="#e8a800" stroke="' + OUT + '" stroke-width="1.6" stroke-linejoin="round"/><path d="M45 94V110" stroke="' + OUT + '" stroke-width="1.4"/>';
    } else if (i === 5) {
      hairBack = '<path d="M24 40C22 50 22 56 24 62L30 54Z M66 40C68 50 68 56 66 62L60 54Z" fill="#6a727a"/>';
      hairFront = '<path d="M22 40C20 12 34 5 45 5C56 5 70 12 68 40Z" fill="#8c939b" stroke="' + OUT + '" stroke-width="1.6" stroke-linejoin="round"/><rect x="20" y="31" width="50" height="9" rx="4.5" fill="#6b727a" stroke="' + OUT + '" stroke-width="1.6"/><path d="M26 32V39M33 32V39M40 32V39M47 32V39M54 32V39M61 32V39" stroke="#4d535a" stroke-width="1.2"/>';
      extras = '<path d="M25 52Q27 72 45 77Q63 72 65 52Q60 62 56 61Q50 58 45 59.6Q40 58 34 61Q30 62 25 52Z" fill="' + P.hair + '" stroke="' + OUT + '" stroke-width="1.4" stroke-linejoin="round"/><path d="M38 63Q45 66 52 63" fill="none" stroke="#f3d6c0" stroke-width="1.8" stroke-linecap="round"/>' +
        '<path d="M27 42Q35.6 38 44 42L42 49Q35.6 51 29 49Z M46 42Q54.4 38 63 42L61 49Q54.4 51 48 49Z" fill="#1c1c22" stroke="' + OUT + '" stroke-width="1.6" stroke-linejoin="round"/><path d="M44 42H46" stroke="' + OUT + '" stroke-width="1.8"/><path d="M30 43.5L36 42.6" stroke="#fff" stroke-width="1.3" opacity=".55"/>';
      brows = ""; ey = -99;
      mouth = "";
      body = '<path d="' + bodyPath + '" fill="#6b4a9a" stroke="' + OUT + '" stroke-width="2" stroke-linejoin="round"/><path d="M30 77L45 100L60 77L52 75L45 86L38 75Z" fill="#3d2a5c" stroke="' + OUT + '" stroke-width="1.5" stroke-linejoin="round"/>';
    } else if (i === 6) {
      hairBack = '<path d="M25 34C14 48 16 80 26 94L36 72Z M65 34C76 48 74 80 64 94L54 72Z" fill="' + P.hair + '" stroke="' + OUT + '" stroke-width="1.6" stroke-linejoin="round"/>';
      hairFront = '<path d="M24 42C19 14 34 7 45 7C56 7 71 14 66 42C65 29 58 20 45 18C32 20 25 29 24 42Z" fill="' + P.hair + '" stroke="' + OUT + '" stroke-width="1.6" stroke-linejoin="round"/><path d="M34 12Q42 8 50 10" stroke="#6a625c" stroke-width="1.6" fill="none" stroke-linecap="round"/>';
      extras = '<ellipse cx="31" cy="54" rx="4" ry="2.6" fill="#ff8a7a" opacity=".35"/><ellipse cx="59" cy="54" rx="4" ry="2.6" fill="#ff8a7a" opacity=".35"/>';
      brows = browSvg(35.6, ey, P.hair, 1.7) + browSvg(54.4, ey, P.hair, 1.7);
      mouth = '<path d="M39.5 61.6Q45 65.6 50.5 61.6" fill="none" stroke="#b44a4a" stroke-width="1.9" stroke-linecap="round"/>';
      body = '<path d="' + bodyPath + '" fill="#26345e" stroke="' + OUT + '" stroke-width="2" stroke-linejoin="round"/><path d="M32 77L45 100L58 77L52 75L45 84L38 75Z" fill="#fff" stroke="' + OUT + '" stroke-width="1.5" stroke-linejoin="round"/><path d="M45 87L37 83L38 92Z M45 87L53 83L52 92Z" fill="#d6322e" stroke="' + OUT + '" stroke-width="1.3" stroke-linejoin="round"/><circle cx="45" cy="87" r="2.2" fill="#a31f1b"/><path d="M14 92L20 110M76 92L70 110" stroke="#8a5a2a" stroke-width="4.5" stroke-linecap="round"/>';
    } else {
      hairBack = '<circle cx="24" cy="14" r="8.5" fill="#8a5a3a" stroke="' + OUT + '" stroke-width="1.6"/><circle cx="24" cy="14" r="4" fill="#f4b8a0"/><circle cx="66" cy="14" r="8.5" fill="#8a5a3a" stroke="' + OUT + '" stroke-width="1.6"/><circle cx="66" cy="14" r="4" fill="#f4b8a0"/>';
      hairFront = '<path d="M23 42C19 14 34 7 45 7C56 7 71 14 67 42C64 30 57 23 45 23C33 23 26 30 23 42Z" fill="' + P.hair + '" stroke="' + OUT + '" stroke-width="1.6" stroke-linejoin="round"/><path d="M45 8Q45 15 46 23" stroke="#6a4226" stroke-width="1.3" fill="none"/>';
      extras = '<ellipse cx="31" cy="55" rx="4.8" ry="3.2" fill="#ff7a6a" opacity=".5"/><ellipse cx="59" cy="55" rx="4.8" ry="3.2" fill="#ff7a6a" opacity=".5"/>';
      brows = browSvg(36, ey, P.hair, 1.6) + browSvg(54, ey, P.hair, 1.6);
      mouth = '<path d="M40 61.6Q45 66.4 50 61.6" fill="none" stroke="#b44a4a" stroke-width="1.9" stroke-linecap="round"/>';
      body = '<path d="M8 110C8 90 24 82 45 82C66 82 82 90 82 110Z" fill="#f48fb1" stroke="' + OUT + '" stroke-width="2" stroke-linejoin="round"/><circle cx="78" cy="92" r="8" fill="#ff5c8a" stroke="' + OUT + '" stroke-width="1.6"/><path d="M78 92m-4.4 0a4.4 4.4 0 1 0 8.8 0M78 92m-2 0a2 2 0 1 0 4 0" fill="none" stroke="#fff" stroke-width="1.4"/><path d="M78 100L74 110" stroke="#e8e8e8" stroke-width="2.6" stroke-linecap="round"/>';
    }
    if (i === 4) bodyPath = "M8 110C8 88 24 80 45 80C66 80 82 88 82 110Z";   // 어린이는 어깨가 좁아요
    if (i === 7) bodyPath = "M8 110C8 90 24 82 45 82C66 82 82 90 82 110Z";
    var b = hairBack + body + '<path d="M0 0" /><rect x="38" y="60" width="14" height="20" rx="5" fill="' + P.shade + '" stroke="' + OUT + '" stroke-width="1.4"/><path d="M38 70Q45 76 52 70L52 78L38 78Z" fill="#000" opacity=".12"/>' +
      '<path d="' + bodyPath + '" fill="url(#bs)"/>' +
      '<ellipse cx="24.6" cy="46" rx="3.2" ry="5.4" fill="' + P.skin + '" stroke="' + OUT + '" stroke-width="1.3"/><ellipse cx="65.4" cy="46" rx="3.2" ry="5.4" fill="' + P.skin + '" stroke="' + OUT + '" stroke-width="1.3"/>' +
      '<path d="' + JAW[P.jaw] + '" fill="url(#fs)" stroke="' + OUT + '" stroke-width="1.6" stroke-linejoin="round"/>' +
      extras + brows;
    if (i !== 5) b += eyeSvg(45 - ex, ey, es, P.iris, P.lash) + eyeSvg(45 + ex, ey, es, P.iris, P.lash);
    b += '<path d="M45 ' + (ey + 3) + 'Q43 ' + (ey + 10.5) + ' 42.2 ' + (ey + 12.5) + 'Q45 ' + (ey + 14.6) + ' 47.8 ' + (ey + 12.5) + '" fill="none" stroke="' + P.shade + '" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<circle cx="43.4" cy="' + (ey + 13.4) + '" r=".8" fill="' + OUT + '" opacity=".5"/><circle cx="46.6" cy="' + (ey + 13.4) + '" r=".8" fill="' + OUT + '" opacity=".5"/>' +
      mouth + hairFront;
    return svg("0 0 90 110", b, defs);
  }

  // ---- 손님 8명 (사랑스러운 스타일): 큰 반짝 눈, 볼터치, 작은 코와 입, 부드러운 갈색 윤곽선 ----
  var LN = "#5a3d36";
  function bigEye(cx, cy, s, iris) {
    var rx = 4.5 * s, ry = 5.6 * s;
    return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="#2b1d1a"/>' +
      '<ellipse cx="' + cx + '" cy="' + (cy + 1.6 * s) + '" rx="' + (rx - 1) + '" ry="' + (ry - 2.4 * s) + '" fill="' + iris + '"/>' +
      '<circle cx="' + (cx - 1.3 * s) + '" cy="' + (cy - 1.8 * s) + '" r="' + (1.7 * s) + '" fill="#fff"/><circle cx="' + (cx + 1.5 * s) + '" cy="' + (cy + 2 * s) + '" r="' + (0.85 * s) + '" fill="#fff"/>' +
      '<path d="M' + (cx - rx - 0.6) + " " + (cy - 0.6) + " Q" + cx + " " + (cy - ry * 1.5) + " " + (cx + rx + 0.6) + " " + (cy - 0.6) + '" fill="none" stroke="#1d1412" stroke-width="2" stroke-linecap="round"/>';
  }
  function happyEye(cx, cy) {
    return '<path d="M' + (cx - 4.4) + " " + (cy + 1.4) + " Q" + cx + " " + (cy - 5.4) + " " + (cx + 4.4) + " " + (cy + 1.4) + '" fill="none" stroke="#2b1d1a" stroke-width="2.4" stroke-linecap="round"/>';
  }
  function softBrow(cx, cy, col, w) {
    return '<path d="M' + (cx - 4.2) + " " + (cy - 1) + " Q" + cx + " " + (cy - 3.6) + " " + (cx + 4.2) + " " + (cy - 1) + '" fill="none" stroke="' + col + '" stroke-width="' + (w || 1.7) + '" stroke-linecap="round"/>';
  }
  function cheeks(col) {
    return '<ellipse cx="29.5" cy="56" rx="5.2" ry="3.4" fill="' + (col || "#ff8f8a") + '" opacity=".55"/><ellipse cx="60.5" cy="56" rx="5.2" ry="3.4" fill="' + (col || "#ff8f8a") + '" opacity=".55"/>';
  }
  function cuteMouth(kind) {
    if (kind === "open") return '<path d="M39.5 57.6Q45 67 50.5 57.6Q45 59.4 39.5 57.6Z" fill="#c2413e" stroke="' + LN + '" stroke-width="1.3" stroke-linejoin="round"/><path d="M42 61.6Q45 64 48 61.6" fill="#ff8f8f"/>';
    if (kind === "gap") return '<path d="M39 57.4Q45 66.4 51 57.4Z" fill="#c2413e" stroke="' + LN + '" stroke-width="1.3" stroke-linejoin="round"/><rect x="43.4" y="57.6" width="3.4" height="3.2" rx=".6" fill="#fff"/>';
    if (kind === "cat") return '<path d="M39.5 58.2Q42.7 62 45 58.6Q47.3 62 50.5 58.2" fill="none" stroke="#b5453f" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>';
    return '<path d="M40.5 58.6Q45 63 49.5 58.6" fill="none" stroke="#b5453f" stroke-width="2" stroke-linecap="round"/>';
  }
  function customerSvg4(i) {
    i = i % 8;
    var P = [
      { skin: "#ffd9b8", rim: "#f0b690", shirt: "#f59a23", shirt2: "#c46a0a" },
      { skin: "#ffe3cc", rim: "#f5bfa0", shirt: "#5aa8e6", shirt2: "#2f78b8" },
      { skin: "#ffdcbc", rim: "#f0b896", shirt: "#e8453f", shirt2: "#a82420" },
      { skin: "#ffe0c6", rim: "#f0bc9c", shirt: "#4cb85a", shirt2: "#2a7f36" },
      { skin: "#ffdcc0", rim: "#f2b994", shirt: "#ffd23f", shirt2: "#d9a400" },
      { skin: "#f4c9a0", rim: "#dba070", shirt: "#8a62c4", shirt2: "#5a3a94" },
      { skin: "#ffe6d2", rim: "#f6c4a8", shirt: "#2f4278", shirt2: "#1b2a55" },
      { skin: "#ffe3cc", rim: "#f5bfa0", shirt: "#ff9cc4", shirt2: "#d9609a" }
    ][i];
    var defs = rg("sk", "#fff6ea", P.skin, 0.5, 0.35) + lg("sh", P.shirt, P.shirt2, 0, 0, 0, 1);
    var head = '<path d="M22 42C22 22 33 14 45 14C57 14 68 22 68 42C68 58 58 68 45 68C32 68 22 58 22 42Z" fill="url(#sk)" stroke="' + LN + '" stroke-width="2" stroke-linejoin="round"/>';
    var neck = '<rect x="39" y="62" width="12" height="18" rx="5" fill="' + P.rim + '" stroke="' + LN + '" stroke-width="1.8"/>';
    var bodyP = "M6 110C6 88 22 78 45 78C68 78 84 88 84 110Z";
    var body = '<path d="' + bodyP + '" fill="url(#sh)" stroke="' + LN + '" stroke-width="2" stroke-linejoin="round"/>';
    var back = "", front = "", face = "", acc = "";
    if (i === 0) {          // 웃는 눈의 다정한 아저씨: 짧은 갈색 머리, 곱슬 콧수염, 주황 앞치마
      back = "";
      body = '<path d="' + bodyP + '" fill="url(#sh)" stroke="' + LN + '" stroke-width="2" stroke-linejoin="round"/><path d="M30 80L45 92L60 80L56 110H34Z" fill="#fff8ec" stroke="' + LN + '" stroke-width="1.8" stroke-linejoin="round"/><path d="M40 98H50" stroke="#e8d3b0" stroke-width="2" stroke-linecap="round"/>';
      front = '<path d="M21 40C17 14 33 6 45 6C57 6 73 14 69 40C66 29 60 22 52 20C46 26 36 27 29 22C25 26 22 32 21 40Z" fill="#6b4426" stroke="' + LN + '" stroke-width="2" stroke-linejoin="round"/><path d="M33 11Q45 6 57 11" fill="none" stroke="#a87a4e" stroke-width="2" stroke-linecap="round"/><path d="M44 6Q41 0 47 1" fill="none" stroke="#6b4426" stroke-width="3" stroke-linecap="round"/>';
      face = happyEye(35, 46) + happyEye(55, 46) + softBrow(35, 38, "#4a2f18", 2.4) + softBrow(55, 38, "#4a2f18", 2.4) + cheeks() +
        '<path d="M45 49Q43.6 53 45 54.4Q46.4 53 45 49" fill="' + P.rim + '"/>' +
        '<path d="M45 57.2Q39 54.4 35.6 58.6Q38.6 59.2 41 58.4Q43.6 59 45 57.6Q46.4 59 49 58.4Q51.4 59.2 54.4 58.6Q51 54.4 45 57.2Z" fill="#4a2f18" stroke="' + LN + '" stroke-width="1"/>' + '<path d="M38.4 62Q45 69 51.6 62Z" fill="#c2413e" stroke="' + LN + '" stroke-width="1.3" stroke-linejoin="round"/>';
    } else if (i === 1) {   // 양갈래 금발 소녀: 파란 큰 눈, 빨간 리본, 활짝 웃음
      back = '<path d="M24 34C10 40 4 62 9 86C17 82 23 70 26 54Z M66 34C80 40 86 62 81 86C73 82 67 70 64 54Z" fill="#f2c230" stroke="' + LN + '" stroke-width="2" stroke-linejoin="round"/>';
      front = '<path d="M22 42C18 15 33 7 45 7C57 7 72 15 68 42C65 30 58 21 49 21C42 29 31 31 22 42Z" fill="#f7d04a" stroke="' + LN + '" stroke-width="2" stroke-linejoin="round"/><path d="M31 12Q42 7 54 11" fill="none" stroke="#fff3b0" stroke-width="2.2" stroke-linecap="round"/>' +
        '<path d="M14 40L7 34L8 46Z M14 40L21 34L20 46Z" fill="#e8453f" stroke="' + LN + '" stroke-width="1.6" stroke-linejoin="round"/><circle cx="14" cy="40" r="2.6" fill="#c42a25" stroke="' + LN + '" stroke-width="1.2"/>' +
        '<path d="M76 40L69 34L70 46Z M76 40L83 34L82 46Z" fill="#e8453f" stroke="' + LN + '" stroke-width="1.6" stroke-linejoin="round"/><circle cx="76" cy="40" r="2.6" fill="#c42a25" stroke="' + LN + '" stroke-width="1.2"/>';
      face = bigEye(35, 46, 1.05, "#4aa0e8") + bigEye(55, 46, 1.05, "#4aa0e8") + softBrow(35, 38, "#b88a20") + softBrow(55, 38, "#b88a20") + cheeks("#ff7f86") +
        '<g fill="#e08a6a" opacity=".8"><circle cx="30" cy="52" r=".8"/><circle cx="33" cy="53.2" r=".8"/><circle cx="57" cy="53.2" r=".8"/><circle cx="60" cy="52" r=".8"/></g>' +
        '<path d="M45 51Q43.8 53.6 45 54.6" fill="none" stroke="' + P.rim + '" stroke-width="1.5" stroke-linecap="round"/>' + cuteMouth("open");
    } else if (i === 2) {   // 안경 대학생: 부스스한 갈색 머리, 동그란 안경, 빨간 후드
      body = '<path d="M14 86Q45 66 76 86L84 110H6Z" fill="' + P.shirt2 + '" stroke="' + LN + '" stroke-width="2" stroke-linejoin="round"/><path d="' + bodyP + '" fill="url(#sh)" stroke="' + LN + '" stroke-width="2" stroke-linejoin="round"/><path d="M31 79Q45 92 59 79" fill="' + P.rim + '" stroke="' + LN + '" stroke-width="1.8"/><path d="M40 88V102M50 88V102" stroke="#fff" stroke-width="2" stroke-linecap="round"/><circle cx="40" cy="103" r="1.8" fill="#fff"/><circle cx="50" cy="103" r="1.8" fill="#fff"/>';
      front = '<path d="M21 42C13 22 22 6 35 8C40 2 52 2 56 8C70 6 77 22 69 42C67 31 61 24 53 22L44 29L35 22C28 26 23 33 21 42Z" fill="#8a5a34" stroke="' + LN + '" stroke-width="2" stroke-linejoin="round"/><path d="M31 11Q40 6 50 8" fill="none" stroke="#c28a56" stroke-width="2" stroke-linecap="round"/><path d="M30 9L26 3M45 6L46 0M58 9L63 3" stroke="#8a5a34" stroke-width="3.4" stroke-linecap="round"/>';
      face = bigEye(35, 46, 0.95, "#8a5a34") + bigEye(55, 46, 0.95, "#8a5a34") + softBrow(35, 37, "#6a4426") + softBrow(55, 37, "#6a4426") + cheeks() +
        '<circle cx="35" cy="46" r="9.6" fill="#fff" fill-opacity=".14" stroke="#3a3a46" stroke-width="2"/><circle cx="55" cy="46" r="9.6" fill="#fff" fill-opacity=".14" stroke="#3a3a46" stroke-width="2"/><path d="M44.6 45H45.4" stroke="#3a3a46" stroke-width="2.2"/><path d="M29 41Q32 38.6 35 39" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>' +
        '<path d="M45 51Q43.8 53.6 45 54.6" fill="none" stroke="' + P.rim + '" stroke-width="1.5" stroke-linecap="round"/>' + cuteMouth("cat");
    } else if (i === 3) {   // 인자한 할머니: 하얀 올림머리+꽃핀, 웃는 눈, 금테 안경, 초록 카디건
      back = '<circle cx="45" cy="8" r="10" fill="#f1f2f4" stroke="' + LN + '" stroke-width="2"/><path d="M39 6Q45 2 51 6" fill="none" stroke="#c9ccd1" stroke-width="1.8" stroke-linecap="round"/>';
      body = '<path d="' + bodyP + '" fill="url(#sh)" stroke="' + LN + '" stroke-width="2" stroke-linejoin="round"/><path d="M33 79Q45 92 57 79L53 110H37Z" fill="#fff6e4" stroke="' + LN + '" stroke-width="1.8" stroke-linejoin="round"/><g fill="#fff" stroke="#d8c8a8" stroke-width=".8"><circle cx="37" cy="84" r="1.7"/><circle cx="41" cy="88" r="1.7"/><circle cx="45" cy="89.4" r="1.7"/><circle cx="49" cy="88" r="1.7"/><circle cx="53" cy="84" r="1.7"/></g>';
      front = '<path d="M22 42C19 18 32 10 45 10C58 10 71 18 68 42C66 31 58 24 45 24C32 24 24 31 22 42Z" fill="#f1f2f4" stroke="' + LN + '" stroke-width="2" stroke-linejoin="round"/><path d="M29 20Q45 12 61 20" fill="none" stroke="#c9ccd1" stroke-width="1.6" stroke-linecap="round"/>' +
        '<g transform="translate(60 18)"><circle r="3" fill="#ff8fb8"/><circle cx="4" cy="-1" r="2.6" fill="#ff8fb8"/><circle cx="-4" cy="-1" r="2.6" fill="#ff8fb8"/><circle cx="2.4" cy="3.4" r="2.6" fill="#ff8fb8"/><circle cx="-2.4" cy="3.4" r="2.6" fill="#ff8fb8"/><circle r="1.7" fill="#ffd23f"/></g>';
      face = happyEye(35, 46) + happyEye(55, 46) + softBrow(35, 38, "#b9bcc2", 1.8) + softBrow(55, 38, "#b9bcc2", 1.8) + cheeks("#ff8f8a") +
        '<circle cx="35" cy="46" r="8.6" fill="#fff" fill-opacity=".14" stroke="#c9a02c" stroke-width="1.8"/><circle cx="55" cy="46" r="8.6" fill="#fff" fill-opacity=".14" stroke="#c9a02c" stroke-width="1.8"/><path d="M43.6 45H46.4" stroke="#c9a02c" stroke-width="1.8"/>' +
        '<path d="M45 51Q43.8 53.6 45 54.6" fill="none" stroke="' + P.rim + '" stroke-width="1.5" stroke-linecap="round"/>' + cuteMouth("smile");
    } else if (i === 4) {   // 장난꾸러기 꼬마: 바가지 머리+삐죽 머리카락, 앞니 빠진 웃음, 노란 우비
      body = '<path d="M8 110C8 90 24 82 45 82C66 82 82 90 82 110Z" fill="url(#sh)" stroke="' + LN + '" stroke-width="2" stroke-linejoin="round"/><path d="M30 83L45 96L60 83" fill="' + P.shirt2 + '" stroke="' + LN + '" stroke-width="1.8" stroke-linejoin="round"/><path d="M45 96V110" stroke="' + LN + '" stroke-width="1.5"/><circle cx="45" cy="100" r="1.8" fill="#fff"/>';
      front = '<path d="M21 46C16 14 33 5 45 5C57 5 74 14 69 46C68 36 66 29 63 25C52 30 38 30 27 25C24 29 22 36 21 46Z" fill="#2b2420" stroke="' + LN + '" stroke-width="2" stroke-linejoin="round"/><path d="M31 12Q43 5 57 11" fill="none" stroke="#6a5e56" stroke-width="2.2" stroke-linecap="round"/><path d="M44 5Q42 -2 49 0" fill="none" stroke="#2b2420" stroke-width="3.2" stroke-linecap="round"/>';
      face = bigEye(35, 47, 1.12, "#6a4a2a") + bigEye(55, 47, 1.12, "#6a4a2a") + softBrow(35, 39, "#2b2420") + softBrow(55, 39, "#2b2420") + cheeks("#ff7a74") +
        '<path d="M45 52Q43.8 54.4 45 55.4" fill="none" stroke="' + P.rim + '" stroke-width="1.5" stroke-linecap="round"/>' + cuteMouth("gap");
    } else if (i === 5) {   // 포근한 힙스터: 방울 비니, 보송한 수염, 반쯤 감은 졸린 눈, 보라 목도리
      body = '<path d="' + bodyP + '" fill="url(#sh)" stroke="' + LN + '" stroke-width="2" stroke-linejoin="round"/><path d="M28 80Q45 96 62 80L66 92Q45 108 24 92Z" fill="#ff8f6a" stroke="' + LN + '" stroke-width="1.8" stroke-linejoin="round"/><path d="M33 90Q45 98 57 90M31 95Q45 103 59 95" fill="none" stroke="#ffd0b8" stroke-width="1.6" stroke-linecap="round"/>';
      front = '<path d="M21 40C19 12 33 4 45 4C57 4 71 12 69 40Z" fill="#6aa8a0" stroke="' + LN + '" stroke-width="2" stroke-linejoin="round"/><rect x="19" y="30" width="52" height="11" rx="5.5" fill="#4d8a82" stroke="' + LN + '" stroke-width="2"/><path d="M26 31V40M33 31V40M40 31V40M47 31V40M54 31V40M61 31V40" stroke="#3a6d66" stroke-width="1.4"/><circle cx="45" cy="3" r="6" fill="#fff" stroke="' + LN + '" stroke-width="1.8"/>';
      face = '<path d="M30 49Q35 45 40 49" fill="none" stroke="#2b1d1a" stroke-width="2.4" stroke-linecap="round"/><path d="M50 49Q55 45 60 49" fill="none" stroke="#2b1d1a" stroke-width="2.4" stroke-linecap="round"/><path d="M31 49.4L33 52M38 49.6L37 52M52 49.6L53 52M59 49.4L57 52" stroke="#2b1d1a" stroke-width="1.2" stroke-linecap="round"/>' + softBrow(35, 40, "#6a4426", 2) + softBrow(55, 40, "#6a4426", 2) + cheeks("#e8806a") +
        '<path d="M23 52Q24 70 45 74Q66 70 67 52Q62 62 55 60Q50 57.6 45 58.6Q40 57.6 35 60Q28 62 23 52Z" fill="#8a5a34" stroke="' + LN + '" stroke-width="1.8" stroke-linejoin="round"/><path d="M40 62.4Q45 66 50 62.4" fill="none" stroke="#ffd7c4" stroke-width="2" stroke-linecap="round"/><path d="M45 52Q43.8 54.6 45 55.6" fill="none" stroke="' + P.rim + '" stroke-width="1.5" stroke-linecap="round"/>';
    } else if (i === 6) {   // 교복 학생: 긴 생머리+머리핀, 큰 검은 눈, 빨간 리본, 남색 교복
      back = '<path d="M24 34C12 50 14 82 24 98L36 74Z M66 34C78 50 76 82 66 98L54 74Z" fill="#241c1a" stroke="' + LN + '" stroke-width="2" stroke-linejoin="round"/>';
      body = '<path d="' + bodyP + '" fill="url(#sh)" stroke="' + LN + '" stroke-width="2" stroke-linejoin="round"/><path d="M33 79L45 102L57 79L52 77L45 86L38 77Z" fill="#fff" stroke="' + LN + '" stroke-width="1.8" stroke-linejoin="round"/><path d="M45 89L36 84L37 95Z M45 89L54 84L53 95Z" fill="#e8453f" stroke="' + LN + '" stroke-width="1.5" stroke-linejoin="round"/><circle cx="45" cy="89" r="2.4" fill="#b32b27" stroke="' + LN + '" stroke-width="1.1"/><path d="M12 94L19 110M78 94L71 110" stroke="#a8743a" stroke-width="4.5" stroke-linecap="round"/>';
      front = '<path d="M22 44C17 14 33 6 45 6C57 6 73 14 68 44C66 29 58 19 45 17C32 19 24 29 22 44Z" fill="#2f2522" stroke="' + LN + '" stroke-width="2" stroke-linejoin="round"/><path d="M32 11Q42 6 52 9" fill="none" stroke="#7a6a62" stroke-width="2.2" stroke-linecap="round"/><rect x="55" y="16" width="9" height="3.6" rx="1.8" fill="#ffd23f" stroke="' + LN + '" stroke-width="1.3" transform="rotate(-22 59 18)"/><rect x="57" y="20.6" width="9" height="3.6" rx="1.8" fill="#ff8fb8" stroke="' + LN + '" stroke-width="1.3" transform="rotate(-22 61 22)"/>';
      face = bigEye(35, 46, 1.02, "#5a4a8a") + bigEye(55, 46, 1.02, "#5a4a8a") + softBrow(35, 37.6, "#241c1a", 1.6) + softBrow(55, 37.6, "#241c1a", 1.6) + cheeks("#ff9a9a") +
        '<path d="M45 51Q43.8 53.6 45 54.6" fill="none" stroke="' + P.rim + '" stroke-width="1.5" stroke-linecap="round"/>' + cuteMouth("smile");
    } else {                // 막대사탕 아기: 곰 귀 모자, 아주 큰 눈, 통통 볼
      back = '<circle cx="23" cy="15" r="9.4" fill="#a8744a" stroke="' + LN + '" stroke-width="2"/><circle cx="23" cy="15" r="4.6" fill="#ffc4b0"/><circle cx="67" cy="15" r="9.4" fill="#a8744a" stroke="' + LN + '" stroke-width="2"/><circle cx="67" cy="15" r="4.6" fill="#ffc4b0"/>';
      body = '<path d="M8 110C8 90 24 82 45 82C66 82 82 90 82 110Z" fill="url(#sh)" stroke="' + LN + '" stroke-width="2" stroke-linejoin="round"/><circle cx="72" cy="94" r="9" fill="#ff5c8a" stroke="' + LN + '" stroke-width="1.8"/><path d="M72 94m-5 0a5 5 0 1 0 10 0M72 94m-2.4 0a2.4 2.4 0 1 0 4.8 0" fill="none" stroke="#fff" stroke-width="1.6"/><path d="M72 103L69 110" stroke="#eee" stroke-width="3" stroke-linecap="round"/>';
      front = '<path d="M21 44C17 14 32 6 45 6C58 6 73 14 69 44C66 29 58 20 45 20C32 20 24 29 21 44Z" fill="#a8744a" stroke="' + LN + '" stroke-width="2" stroke-linejoin="round"/><path d="M45 7Q45 14 46 20" stroke="#7a5030" stroke-width="1.6" fill="none"/><path d="M30 12Q40 7 52 10" fill="none" stroke="#d6a070" stroke-width="2.2" stroke-linecap="round"/>';
      face = bigEye(34.5, 47, 1.18, "#6a4a2a") + bigEye(55.5, 47, 1.18, "#6a4a2a") + softBrow(34.5, 38.6, "#7a5030", 1.5) + softBrow(55.5, 38.6, "#7a5030", 1.5) + cheeks("#ff7a8a") +
        '<path d="M45 53Q43.8 55.2 45 56" fill="none" stroke="' + P.rim + '" stroke-width="1.4" stroke-linecap="round"/><path d="M41 59Q45 63.4 49 59" fill="none" stroke="#b5453f" stroke-width="2" stroke-linecap="round"/>';
    }
    var b = back + body + neck + head + face + front + acc;
    return svg("0 0 90 110", b, defs);
  }

  // ---- 기분 표시 (48x48) ----
  function moodSvg(kind) {
    var angry = kind === "angry";
    var defs = rg("mf", angry ? "#ff8a7a" : "#fff08a", angry ? "#d6322e" : "#f5b014");
    var b = '<circle cx="24" cy="24" r="21" fill="url(#mf)" stroke="#1b1b1b" stroke-width="2.5"/>';
    if (kind === "happy") {
      b += '<ellipse cx="16" cy="20" rx="2.6" ry="3.6" fill="#1b1b1b"/><ellipse cx="32" cy="20" rx="2.6" ry="3.6" fill="#1b1b1b"/><path d="M13 29Q24 41 35 29" fill="none" stroke="#1b1b1b" stroke-width="3" stroke-linecap="round"/>';
    } else if (kind === "mid") {
      b += '<ellipse cx="16" cy="21" rx="2.6" ry="3.4" fill="#1b1b1b"/><ellipse cx="32" cy="21" rx="2.6" ry="3.4" fill="#1b1b1b"/><path d="M15 34H33" stroke="#1b1b1b" stroke-width="3" stroke-linecap="round"/>';
    } else {
      b += '<ellipse cx="16" cy="23" rx="2.6" ry="3.2" fill="#1b1b1b"/><ellipse cx="32" cy="23" rx="2.6" ry="3.2" fill="#1b1b1b"/>' +
        '<path d="M9 14L21 20M39 14L27 20" stroke="#1b1b1b" stroke-width="3.2" stroke-linecap="round"/><path d="M14 36Q24 28 34 36" fill="none" stroke="#1b1b1b" stroke-width="3" stroke-linecap="round"/>';
    }
    return svg("0 0 48 48", b, defs);
  }

  function coinSvg() {
    var defs = rg("cg", "#fff3a0", "#f0a800");
    return svg("0 0 40 40", '<circle cx="20" cy="20" r="17" fill="url(#cg)" stroke="#8a5a00" stroke-width="2.5"/><circle cx="20" cy="20" r="11.5" fill="none" stroke="#b97d0c" stroke-width="2"/><path d="M20 11V29M15 16H25M15 24H25" stroke="#b97d0c" stroke-width="2.4" stroke-linecap="round"/>', defs);
  }

  // 빼꼼 요리사 소녀 (인트로, 시작 버튼 뒤에서 얼굴을 내밀어요)
  function chefSvg() {
    var skin = "#ffdcbc", hair = "#7a4a2c";
    var d = rg("sk", "#fff6ea", skin, 0.5, 0.35);
    var b = '<path d="M26 60C22 34 40 22 60 22C80 22 98 34 94 60C94 74 80 82 60 82C40 82 26 74 26 60Z" fill="' + hair + '" stroke="' + LN + '" stroke-width="2" stroke-linejoin="round"/>';
    // 요리사복: 흰 더블 단추 상의 + 핑크 스카프
    b += '<path d="M12 122C12 96 32 84 60 84C88 84 108 96 108 122Z" fill="#fff" stroke="' + LN + '" stroke-width="2" stroke-linejoin="round"/>';
    b += '<rect x="51" y="74" width="18" height="16" rx="6" fill="#f0b896" stroke="' + LN + '" stroke-width="2"/>';
    b += '<path d="M60 96V122M60 96L40 86M60 96L80 86" stroke="' + LN + '" stroke-width="1.8" fill="none" stroke-linecap="round"/>';
    b += '<path d="M44 86Q60 100 76 86L70 80Q60 88 50 80Z" fill="#ff8fbf" stroke="' + LN + '" stroke-width="1.8" stroke-linejoin="round"/>';
    b += '<circle cx="50" cy="106" r="2.8" fill="#ee4c93" stroke="' + LN + '" stroke-width="1.2"/><circle cx="70" cy="106" r="2.8" fill="#ee4c93" stroke="' + LN + '" stroke-width="1.2"/><circle cx="50" cy="116" r="2.8" fill="#ee4c93" stroke="' + LN + '" stroke-width="1.2"/><circle cx="70" cy="116" r="2.8" fill="#ee4c93" stroke="' + LN + '" stroke-width="1.2"/>';
    b += '<ellipse cx="60" cy="58" rx="27" ry="24" fill="url(#sk)" stroke="' + LN + '" stroke-width="2"/>';
    // 요리사 모자
    b += '<path d="M36 36C26 36 24 20 36 17C36 6 52 2 60 8C68 2 84 6 84 17C96 20 94 36 84 36Z" fill="#fff" stroke="' + LN + '" stroke-width="2" stroke-linejoin="round"/>';
    b += '<path d="M46 14Q44 24 46 32M60 10V30M74 14Q76 24 74 32" fill="none" stroke="#f3dbe6" stroke-width="1.8" stroke-linecap="round"/>';
    b += '<rect x="35" y="33" width="50" height="9" rx="3.5" fill="#ff8fbf" stroke="' + LN + '" stroke-width="2"/><path d="M40 37.5H80" stroke="#fff" stroke-width="1.6" stroke-dasharray="3 4" opacity=".8"/>';
    // 앞머리
    b += '<path d="M34 58C34 48 46 43 60 43C74 43 86 48 86 58C80 51 72 48 60 48C48 48 40 51 34 58Z" fill="' + hair + '" stroke="' + LN + '" stroke-width="1.6" stroke-linejoin="round"/>';
    // 얼굴
    b += bigEye(48, 60, 1.05, "#7a4a2c") + bigEye(72, 60, 1.05, "#7a4a2c");
    b += '<ellipse cx="40" cy="69" rx="5.4" ry="3.4" fill="#ff8f8a" opacity=".6"/><ellipse cx="80" cy="69" rx="5.4" ry="3.4" fill="#ff8f8a" opacity=".6"/>';
    b += '<path d="M60 64Q58.8 66.6 60 67.6" fill="none" stroke="#f0b896" stroke-width="1.5" stroke-linecap="round"/>';
    b += '<path d="M54 71Q60 78 66 71Z" fill="#c2413e" stroke="' + LN + '" stroke-width="1.4" stroke-linejoin="round"/><path d="M57 74.6Q60 77 63 74.6" fill="#ff8f8f"/>';
    // 가장자리를 붙잡은 두 손
    [[16, 112], [104, 112]].forEach(function (p) {
      b += '<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="10" ry="8" fill="url(#sk)" stroke="' + LN + '" stroke-width="2"/>' +
        '<path d="M' + (p[0] - 4) + " " + (p[1] + 7) + "V" + (p[1] + 2) + "M" + p[0] + " " + (p[1] + 8) + "V" + (p[1] + 3) + "M" + (p[0] + 4) + " " + (p[1] + 7) + "V" + (p[1] + 2) + '" stroke="' + LN + '" stroke-width="1.5" stroke-linecap="round"/>';
    });
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 124" width="120" height="124"><defs>' + d + "</defs>" + b + "</svg>";
  }
  // 골목길 배경 (손님 뒤): 벽돌 담, 등롱, 창문, 문, 화분, 돌바닥
  function alleySvg() {
    var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 220" width="400" height="220" preserveAspectRatio="xMidYMid slice"><defs>' +
      '<pattern id="br" width="40" height="20" patternUnits="userSpaceOnUse"><rect width="40" height="20" fill="#e9b8a6"/>' +
      '<path d="M0 0H40M0 10H40M0 20H40M20 0V10M0 10V20M40 10V20" stroke="#d49a88" stroke-width="1.6" fill="none"/></pattern>' +
      '<pattern id="br2" width="40" height="20" patternUnits="userSpaceOnUse"><rect width="40" height="20" fill="#cf8f7e"/>' +
      '<path d="M0 0H40M0 10H40M0 20H40M20 0V10M0 10V20M40 10V20" stroke="#b97866" stroke-width="1.6" fill="none"/></pattern>' +
      lg("sk", "#ffe9f2", "#ffc9de", 0, 0, 0, 1) + lg("gr", "#c9a095", "#a77f78", 0, 0, 0, 1) + '</defs>';
    s += '<rect width="400" height="220" fill="url(#sk)"/>';
    s += '<rect x="70" y="0" width="260" height="170" fill="url(#br)"/>';                       // 안쪽 벽
    s += '<rect x="0" y="0" width="78" height="170" fill="url(#br2)"/><rect x="322" y="0" width="78" height="170" fill="url(#br2)"/>';  // 양쪽 건물
    s += '<path d="M78 0V170M322 0V170" stroke="#9c6556" stroke-width="3"/>';
    // 왼쪽 창문
    s += '<rect x="14" y="30" width="44" height="58" rx="3" fill="#fff6da" stroke="#7a4a3d" stroke-width="3"/><path d="M36 30V88M14 59H58" stroke="#7a4a3d" stroke-width="2.4"/><rect x="14" y="30" width="44" height="58" rx="3" fill="#ffd0e0" opacity=".35"/>' +
      '<rect x="10" y="88" width="52" height="7" rx="2" fill="#7a4a3d"/><circle cx="22" cy="84" r="4" fill="#ff7fb0"/><circle cx="31" cy="82" r="4" fill="#ff5c9a"/><circle cx="41" cy="84" r="4" fill="#ff7fb0"/><rect x="18" y="86" width="28" height="3" fill="#3f9a5a"/>';
    // 오른쪽 문
    s += '<rect x="338" y="62" width="44" height="108" rx="4" fill="#ff8fb8" stroke="#7a4a3d" stroke-width="3"/><rect x="346" y="72" width="28" height="36" rx="2" fill="#fff6da" stroke="#7a4a3d" stroke-width="2"/><circle cx="372" cy="126" r="2.6" fill="#ffe27a" stroke="#7a4a3d" stroke-width="1"/>' +
      '<path d="M334 62H386L380 48H340Z" fill="#fff" stroke="#7a4a3d" stroke-width="2.4"/><path d="M345 48L342 62M356 48L355 62M368 48L368 62M379 48L381 62" stroke="#ff5c9a" stroke-width="5"/>';
    // 가운데 간판 (모찌)
    s += '<rect x="152" y="14" width="96" height="30" rx="8" fill="#fff" stroke="#c4306f" stroke-width="3"/><circle cx="176" cy="29" r="9" fill="#fff" stroke="#c4306f" stroke-width="2.4"/><circle cx="176" cy="29" r="3.6" fill="#ee4c93"/>' +
      '<path d="M194 25H232M194 33H222" stroke="#ee4c93" stroke-width="4" stroke-linecap="round"/>';
    // 등롱 줄
    s += '<path d="M0 6Q100 30 200 8T400 6" fill="none" stroke="#7a4a3d" stroke-width="2"/>';
    [[44, 20], [110, 27], [276, 24], [350, 14]].forEach(function (p, k) {
      s += '<path d="M' + p[0] + " " + p[1] + 'v6" stroke="#7a4a3d" stroke-width="2"/><ellipse cx="' + p[0] + '" cy="' + (p[1] + 14) + '" rx="8" ry="10" fill="' + (k % 2 ? "#ff5c9a" : "#ff8f6a") + '" stroke="#7a4a3d" stroke-width="2"/>' +
        '<path d="M' + (p[0] - 6) + " " + (p[1] + 8) + "H" + (p[0] + 6) + "M" + (p[0] - 7) + " " + (p[1] + 20) + "H" + (p[0] + 7) + '" stroke="#ffe27a" stroke-width="2"/>';
    });
    // 바닥 돌길
    s += '<rect x="0" y="168" width="400" height="52" fill="url(#gr)"/><path d="M0 168H400" stroke="#8a6660" stroke-width="3"/>';
    for (var y = 0; y < 3; y++) for (var x = -1; x < 9; x++) {
      var ox = x * 52 + (y % 2) * 26;
      s += '<rect x="' + (ox + 3) + '" y="' + (174 + y * 16) + '" width="46" height="13" rx="5" fill="#d8b3a8" stroke="#a77f78" stroke-width="1.6"/>';
    }
    // 화분, 나무 상자
    s += '<path d="M96 168L100 148H122L126 168Z" fill="#c4764f" stroke="#7a4a3d" stroke-width="2.4"/><path d="M110 148C100 132 102 122 110 118C112 128 120 132 110 148Z M110 148C120 134 130 134 134 128C128 142 120 146 110 148Z" fill="#4fae64" stroke="#2f7a42" stroke-width="1.6"/>';
    s += '<rect x="290" y="146" width="30" height="22" rx="2" fill="#e8b46a" stroke="#7a4a3d" stroke-width="2.4"/><path d="M290 157H320M305 146V168" stroke="#7a4a3d" stroke-width="2"/>';
    return s + "</svg>";
  }
  function url(key, make) {
    if (!cache[key]) cache[key] = uri(make());
    return cache[key];
  }

  return {
    fruit: function (id) { return url("f-" + id, function () { return svg("0 0 64 64", fruitBody(id), fruitDefs(id)); }); },
    cell: function (stage, fruit, quality) { return url("c-" + stage + "-" + fruit + "-" + quality, function () { return cellSvg(stage, fruit, quality); }); },
    customer: function (i) { return url("u-" + i, function () { return customerSvg4(i); }); },
    chef: function () { return url("chef", chefSvg); },
    alley: function () { return url("alley", alleySvg); },
    mood: function (kind) { return url("m-" + kind, function () { return moodSvg(kind); }); },
    half: function (fruit) { return url("half-" + fruit, function () { return halfSvg(fruit); }); },
    coin: function () { return url("coin", coinSvg); },
    mini: function (fruit, quality) { return url("mini-" + fruit + "-" + quality, function () { return miniSvg(fruit, quality); }); },
    bowl: function (tool) { return url("b-" + tool, function () { return bowlSvg(tool); }); },
    img: function (src, cls) { return '<img class="spr ' + (cls || "") + '" src="' + src + '" alt="">'; }
  };
})();
