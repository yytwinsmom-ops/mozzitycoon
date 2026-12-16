// 소리 담당. 파일 없이 브라우저가 직접 만들어 내는 효과음과 배경음악이에요.
// 브라우저 규칙상 사용자가 한 번 누른 뒤에야 소리가 나요 (Sfx.init()을 버튼 누를 때 불러요).

var Sfx = (function () {
  var ctx = null, master = null, sfxBus = null, bgmBus = null;
  var muted = false;
  try { muted = localStorage.getItem("mochi-muted") === "1"; } catch (e) {}
  var bgmOn = false, bgmTimer = null, nextTime = 0, step = 0, fast = false;
  var wrapOsc = null, wrapGain = null;

  function init() {
    if (ctx) { if (ctx.state === "suspended") ctx.resume(); return; }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 1;
    master.connect(ctx.destination);
    sfxBus = ctx.createGain(); sfxBus.gain.value = 0.55; sfxBus.connect(master);
    bgmBus = ctx.createGain(); bgmBus.gain.value = 0.16; bgmBus.connect(master);
  }

  // 음 하나: 높이(Hz), 길이(초), 파형, 크기, 끝 높이(미끄러지기), 늦춤(초), 어디로 보낼지
  function tone(freq, dur, type, vol, slideTo, delay, bus) {
    if (!ctx) return;
    var t = ctx.currentTime + (delay || 0);
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type || "sine";
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.3, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(bus || sfxBus);
    o.start(t); o.stop(t + dur + 0.03);
  }

  function noise(dur, vol, delay, freq, bus) {
    if (!ctx) return;
    var t = ctx.currentTime + (delay || 0);
    var len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    var buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    var s = ctx.createBufferSource(); s.buffer = buf;
    var f = ctx.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = freq || 1500;
    var g = ctx.createGain();
    g.gain.setValueAtTime(vol || 0.2, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(bus || sfxBus);
    s.start(t);
  }

  var sounds = {
    pick:   function () { tone(520, 0.08, "triangle", 0.3, 780); },
    place:  function () { tone(300, 0.1, "sine", 0.45, 150); noise(0.05, 0.08, 0, 800); },
    // 반죽: 말랑한 "퐁실" — 낮은 소리가 눌리듯 내려가고 부드러운 바람 소리가 살짝
    dough:  function () { tone(260, 0.16, "sine", 0.5, 120); tone(390, 0.1, "sine", 0.22, 200, 0.02); noise(0.12, 0.1, 0, 500); },
    // 팥: 묵직한 "퍽" — 아주 낮은 소리와 둔탁한 잡음
    bean:   function () { tone(150, 0.14, "sine", 0.55, 70); noise(0.1, 0.2, 0, 300); tone(210, 0.07, "triangle", 0.2, 130, 0.05); },
    // 과일: 상큼한 "톡-뾰롱" — 높은 소리 두 번
    fruit:  function () { tone(880, 0.07, "triangle", 0.3, 1200); tone(1320, 0.14, "sine", 0.26, 1760, 0.06); noise(0.03, 0.08, 0, 4000); },
    wrong:  function () { tone(180, 0.16, "sawtooth", 0.22, 120); tone(150, 0.16, "sawtooth", 0.2, 100, 0.1); },
    perfect: function () { [784, 988, 1175, 1568].forEach(function (f, i) { tone(f, 0.22, "triangle", 0.3, 0, i * 0.07); }); },
    ok:     function () { tone(660, 0.12, "triangle", 0.3); tone(880, 0.16, "triangle", 0.28, 0, 0.08); },
    bad:    function () { tone(400, 0.28, "square", 0.2, 90); noise(0.18, 0.25, 0, 600); },
    tray:   function () { tone(900, 0.07, "sine", 0.28, 1300); },
    serve:  function () { tone(700, 0.08, "triangle", 0.3); tone(1000, 0.1, "triangle", 0.28, 0, 0.07); },
    coin:   function () { tone(988, 0.08, "square", 0.18); tone(1319, 0.32, "square", 0.18, 0, 0.08); tone(1976, 0.18, "triangle", 0.12, 0, 0.12); },
    bell:   function () { tone(1318, 0.5, "sine", 0.22); tone(1760, 0.5, "sine", 0.14, 0, 0.12); },
    angry:  function () { tone(440, 0.4, "sawtooth", 0.18, 150); },
    tick:   function () { tone(1200, 0.04, "square", 0.12); },
    start:  function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, 0.18, "triangle", 0.3, 0, i * 0.09); }); },
    win:    function () { [523, 659, 784, 659, 784, 1047, 1319].forEach(function (f, i) { tone(f, 0.22, "triangle", 0.32, 0, i * 0.11); }); },
    lose:   function () { [392, 349, 330, 262].forEach(function (f, i) { tone(f, 0.3, "triangle", 0.3, 0, i * 0.16); }); }
  };

  function play(name) {
    if (!ctx || muted) return;
    var s = sounds[name];
    if (s) s();
  }

  // 꾹 누르는 동안 높아지는 소리
  function wrapStart() {
    if (!ctx || muted || wrapOsc) return;
    wrapOsc = ctx.createOscillator(); wrapGain = ctx.createGain();
    wrapOsc.type = "triangle";
    wrapOsc.frequency.value = 280;
    wrapGain.gain.value = 0.0001;
    wrapGain.gain.exponentialRampToValueAtTime(0.16, ctx.currentTime + 0.05);
    wrapOsc.connect(wrapGain); wrapGain.connect(sfxBus);
    wrapOsc.start();
  }
  function wrapUpdate(p) {
    if (!wrapOsc) return;
    wrapOsc.frequency.setTargetAtTime(280 + p * 700, ctx.currentTime, 0.03);
  }
  function wrapStop() {
    if (!wrapOsc) return;
    var o = wrapOsc, g = wrapGain;
    wrapOsc = null; wrapGain = null;
    g.gain.cancelScheduledValues(ctx.currentTime);
    g.gain.setValueAtTime(g.gain.value, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.06);
    o.stop(ctx.currentTime + 0.08);
  }

  // ---- 배경음악: 밝은 4마디 반복 ----
  var N = { C3: 130.8, A2: 110, F2: 87.3, G2: 98, C5: 523.3, D5: 587.3, E5: 659.3, F5: 698.5, G5: 784, A5: 880, B5: 987.8, C6: 1046.5 };
  var bars = [
    { bass: N.C3, mel: [N.E5, N.G5, N.C6, N.G5, N.E5, N.G5, N.C6, 0] },
    { bass: N.A2, mel: [N.E5, N.A5, N.C6, N.A5, N.E5, N.A5, N.C6, 0] },
    { bass: N.F2, mel: [N.C5, N.F5, N.A5, N.F5, N.C5, N.F5, N.A5, 0] },
    { bass: N.G2, mel: [N.D5, N.G5, N.B5, N.G5, N.D5, N.G5, N.B5, 0] }
  ];

  function scheduleBgm() {
    if (!ctx || !bgmOn) return;
    while (nextTime < ctx.currentTime + 0.3) {
      var len = fast ? 0.16 : 0.21;
      var bar = bars[Math.floor(step / 8) % 4], i = step % 8;
      if (bar.mel[i]) tone(bar.mel[i], len * 1.6, "triangle", 0.5, 0, nextTime - ctx.currentTime, bgmBus);
      if (i === 0 || i === 4) tone(bar.bass, len * 3.2, "sine", 0.7, 0, nextTime - ctx.currentTime, bgmBus);
      if (i % 2 === 1) noise(0.04, 0.12, nextTime - ctx.currentTime, 7000, bgmBus);
      nextTime += len;
      step++;
    }
  }

  function startBgm() {
    if (!ctx || bgmOn) return;
    bgmOn = true; step = 0; nextTime = ctx.currentTime + 0.1;
    scheduleBgm();
    bgmTimer = setInterval(scheduleBgm, 100);
  }
  function stopBgm() {
    bgmOn = false;
    if (bgmTimer) clearInterval(bgmTimer);
    bgmTimer = null;
  }
  function setFast(v) { fast = !!v; }
  // 정산 화면에서는 배경음악을 작게
  function duck(on) {
    if (!bgmBus) return;
    bgmBus.gain.setTargetAtTime(on ? 0.05 : 0.16, ctx.currentTime, 0.2);
  }

  function setMuted(m) {
    muted = !!m;
    try { localStorage.setItem("mochi-muted", muted ? "1" : "0"); } catch (e) {}
    if (master) master.gain.value = muted ? 0 : 1;
  }
  function isMuted() { return muted; }

  return {
    init: init, play: play, startBgm: startBgm, stopBgm: stopBgm, duck: duck, setFast: setFast,
    wrapStart: wrapStart, wrapUpdate: wrapUpdate, wrapStop: wrapStop,
    setMuted: setMuted, isMuted: isMuted
  };
})();
