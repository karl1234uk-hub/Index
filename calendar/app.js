(function () {
  "use strict";

  var GATE_KEY = "sara-advent-gate-v1";
  var OPEN_KEY = "sara-advent-opened-v1";
  var CAL = window.CALENDAR;

  var head = document.querySelector(".home-head");
  var gate = document.getElementById("gate");
  var form = document.getElementById("gate-form");
  var pw = document.getElementById("pw");
  var err = document.getElementById("err");
  var grid = document.getElementById("grid");
  var letter = document.getElementById("letter");
  var statusEl = document.getElementById("status");
  var countEl = document.getElementById("count");
  var lockBtn = document.getElementById("lock");
  var fine = document.getElementById("fine");

  var state = {
    preview: false,
    year: 0,
    opened: {},
    day: 0,
    focus: null,
    storageOk: true
  };
  var memoryOpened = null;

  function clear(node) {
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  function previewOn() {
    try {
      return new URLSearchParams(window.location.search).get("preview") === "1";
    } catch (e) {
      return false;
    }
  }

  function findDoor(day) {
    var i;
    if (!CAL) return null;
    for (i = 0; i < CAL.doors.length; i++) {
      if (CAL.doors[i].day === day) return CAL.doors[i];
    }
    return null;
  }

  function whenLabel(day) {
    return day === 25 ? "Christmas Day" : day + " December";
  }

  function loadOpened(year) {
    var raw = memoryOpened;
    try {
      var stored = localStorage.getItem(OPEN_KEY);
      if (stored) raw = stored;
    } catch (e) {
      state.storageOk = false;
    }
    var map = {};
    if (!raw) return map;
    try {
      var data = JSON.parse(raw);
      if (!data || data.year !== year || !Array.isArray(data.days)) return map;
      data.days.forEach(function (day) {
        if (typeof day === "number" && day >= 1 && day <= 25) map[day] = true;
      });
    } catch (e) {}
    return map;
  }

  function remember(day) {
    if (state.opened[day]) return;
    state.opened[day] = true;
    var days = [];
    var d;
    for (d = 1; d <= 25; d++) if (state.opened[d]) days.push(d);
    var payload = JSON.stringify({ year: state.year, days: days });
    memoryOpened = payload;
    try {
      localStorage.setItem(OPEN_KEY, payload);
    } catch (e) {
      state.storageOk = false;
      fine.textContent = "This phone won\u2019t remember which doors you open.";
    }
  }

  function snow() {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var sky = document.getElementById("snow");
    var i;
    for (i = 0; i < 18; i++) {
      var flake = document.createElement("span");
      flake.className = "flake";
      flake.setAttribute("aria-hidden", "true");
      flake.textContent = i % 4 === 0 ? "\u2744" : "\u00b7";
      flake.style.left = (Math.random() * 100) + "%";
      flake.style.fontSize = (8 + Math.random() * 12) + "px";
      flake.style.animationDuration = (11 + Math.random() * 14) + "s";
      flake.style.animationDelay = (-Math.random() * 22) + "s";
      sky.appendChild(flake);
    }
  }

  function buildGrid() {
    clear(grid);
    CAL.doors.forEach(function (door) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "door";
      btn.setAttribute("data-day", String(door.day));
      btn.setAttribute("role", "listitem");
      var num = document.createElement("span");
      num.className = "door-num";
      num.textContent = String(door.day);
      btn.appendChild(num);
      if (door.day === 25) {
        btn.className = "door door-christmas";
        var caption = document.createElement("span");
        caption.className = "door-caption";
        caption.textContent = "Christmas Day";
        btn.appendChild(caption);
      }
      grid.appendChild(btn);
    });
  }

  function paintDoor(btn, now) {
    var day = Number(btn.getAttribute("data-day"));
    var unlocked = CAL.isUnlocked(day, now, state.preview);
    var opened = !!(state.opened[day] && unlocked);
    var cls = "door" + (day === 25 ? " door-christmas" : "");
    if (!unlocked) cls += " is-locked";
    else if (opened) cls += " is-open";
    else cls += " is-ready";
    btn.className = cls;
    var label = "Door " + day;
    if (day === 25) label += ", Christmas Day";
    if (!unlocked) label += ", not yet";
    else if (opened) label += ", opened";
    else label += ", ready to open";
    btn.setAttribute("aria-label", label);
  }

  function statusText(now) {
    if (state.preview) return "Every door is open for a look.";
    var day;
    for (day = 1; day <= 25; day++) {
      if (!CAL.isUnlocked(day, now, false)) {
        var left = CAL.formatCountdown(CAL.msUntil(day, now));
        if (day === 1) return "The first door opens in " + left + ".";
        if (day === 25) return "Christmas Day opens in " + left + ".";
        return "Door " + day + " opens in " + left + ".";
      }
    }
    return "Every door is open.";
  }

  function countOpened(now) {
    var n = 0;
    var day;
    for (day = 1; day <= 25; day++) {
      if (state.opened[day] && CAL.isUnlocked(day, now, state.preview)) n += 1;
    }
    return n;
  }

  function isPlaceholder(text) {
    return /^\[[^\]]*\]$/.test(String(text || "").trim());
  }

  function addMessage(parent, text) {
    var blocks = String(text).replace(/\r\n/g, "\n").split(/\n{2,}/);
    var b;
    for (b = 0; b < blocks.length; b++) {
      if (!blocks[b]) continue;
      var p = document.createElement("p");
      var lines = blocks[b].split("\n");
      var i;
      for (i = 0; i < lines.length; i++) {
        if (i) p.appendChild(document.createElement("br"));
        p.appendChild(document.createTextNode(lines[i]));
      }
      parent.appendChild(p);
    }
  }

  function renderLetter(now) {
    var day = state.day;
    var door = findDoor(day);
    if (!door) return;
    var unlocked = CAL.isUnlocked(day, now, state.preview);
    clear(letter);
    var back = document.createElement("button");
    back.type = "button";
    back.className = "ghost";
    back.id = "back";
    back.textContent = "Back to the doors";
    back.addEventListener("click", closeLetter);
    letter.appendChild(back);

    if (!unlocked) {
      letter.setAttribute("data-mode", "wait");
      var kicker = document.createElement("p");
      kicker.className = "kicker";
      kicker.textContent = "Door " + day;
      var note = document.createElement("p");
      note.className = "when";
      note.textContent = "Not yet. This door opens on " + whenLabel(day) + ".";
      var clock = document.createElement("p");
      clock.className = "clock";
      clock.id = "clock";
      clock.setAttribute("aria-hidden", "true");
      clock.textContent = CAL.formatCountdown(CAL.msUntil(day, now));
      letter.appendChild(kicker);
      letter.appendChild(note);
      letter.appendChild(clock);
      return;
    }

    letter.setAttribute("data-mode", "open");
    remember(day);
    var openKicker = document.createElement("p");
    openKicker.className = "kicker";
    openKicker.textContent = whenLabel(day);
    letter.appendChild(openKicker);
    var titleText = isPlaceholder(door.title) ? "" : door.title;
    if (titleText) {
      var title = document.createElement("h2");
      title.textContent = titleText;
      letter.appendChild(title);
    }
    if (String(door.message || "").trim()) {
      var body = document.createElement("div");
      body.className = "body";
      if (isPlaceholder(door.message)) {
        var surprise = document.createElement("p");
        surprise.className = "surprise";
        surprise.textContent = "A surprise is on its way.";
        body.appendChild(surprise);
      } else {
        addMessage(body, door.message);
      }
      letter.appendChild(body);
    }
    var clip = CAL.localVideo(door.video);
    var vid = clip ? "" : CAL.videoId(door.video);
    var src = CAL.cleanImage(door.image);
    if (vid) {
      var frameWrap = document.createElement("div");
      var frame = document.createElement("iframe");
      frameWrap.className = "video";
      frame.src = "https://www.youtube-nocookie.com/embed/" + vid;
      frame.title = titleText || whenLabel(day);
      frame.setAttribute("allow", "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share");
      frame.setAttribute("allowfullscreen", "");
      frame.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
      frameWrap.appendChild(frame);
      letter.appendChild(frameWrap);
    }
    if (clip) {
      var film = document.createElement("video");
      var source = document.createElement("source");
      film.muted = true;
      film.defaultMuted = true;
      film.autoplay = true;
      film.loop = true;
      film.playsInline = true;
      film.controls = false;
      film.setAttribute("muted", "");
      film.setAttribute("autoplay", "");
      film.setAttribute("loop", "");
      film.setAttribute("playsinline", "");
      film.setAttribute("webkit-playsinline", "");
      film.setAttribute("aria-label", titleText || whenLabel(day));
      if (src) film.poster = src;
      source.src = clip;
      source.type = "video/mp4";
      film.appendChild(source);
      if (src) {
        var still = document.createElement("img");
        still.alt = titleText || whenLabel(day);
        still.src = src;
        film.appendChild(still);
      }
      film.addEventListener("error", function () {
        if (!src || !film.parentNode) return;
        var fallback = document.createElement("img");
        fallback.alt = titleText || whenLabel(day);
        fallback.src = src;
        film.parentNode.replaceChild(fallback, film);
      });
      letter.appendChild(film);
      var started = film.play();
      if (started && started.catch) started.catch(function () {});
    } else if (src) {
      var img = document.createElement("img");
      img.alt = titleText || whenLabel(day);
      img.addEventListener("error", function () { img.remove(); });
      img.src = src;
      letter.appendChild(img);
    }
  }

  function refreshLetter(now) {
    if (letter.hidden || !state.day) return;
    var unlocked = CAL.isUnlocked(state.day, now, state.preview);
    var mode = letter.getAttribute("data-mode");
    if (unlocked && mode !== "open") {
      renderLetter(now);
      return;
    }
    if (!unlocked) {
      var clock = document.getElementById("clock");
      if (clock) clock.textContent = CAL.formatCountdown(CAL.msUntil(state.day, now));
    }
  }

  function paint(now) {
    var year = CAL.londonParts(now).year;
    if (year !== state.year) {
      state.year = year;
      state.opened = loadOpened(year);
    }
    refreshLetter(now);
    var buttons = grid.querySelectorAll("button");
    var i;
    for (i = 0; i < buttons.length; i++) paintDoor(buttons[i], now);
    statusEl.textContent = statusText(now);
    var n = countOpened(now);
    countEl.textContent = n ? (n + " of 25 opened") : "";
    if (letter.hidden) countEl.hidden = !n;
  }

  function openDoor(day, btn) {
    if (!findDoor(day)) return;
    state.day = day;
    state.focus = btn || null;
    document.documentElement.classList.add("is-letter");
    head.hidden = true;
    grid.hidden = true;
    statusEl.hidden = true;
    countEl.hidden = true;
    lockBtn.hidden = true;
    letter.hidden = false;
    renderLetter(new Date());
    var back = document.getElementById("back");
    if (back) back.focus();
    window.scrollTo(0, 0);
  }

  function closeLetter() {
    state.day = 0;
    clear(letter);
    letter.hidden = true;
    letter.setAttribute("data-mode", "");
    document.documentElement.classList.remove("is-letter");
    head.hidden = false;
    grid.hidden = false;
    statusEl.hidden = false;
    lockBtn.hidden = false;
    paint(new Date());
    if (state.focus && state.focus.focus) state.focus.focus();
    state.focus = null;
  }

  function showHome() {
    state.preview = previewOn();
    document.documentElement.classList.add("is-open");
    if (!grid.querySelector("button")) buildGrid();
    var now = new Date();
    state.year = CAL.londonParts(now).year;
    state.opened = loadOpened(state.year);
    paint(now);
    pw.value = "";
    err.textContent = "";
  }

  function unlock() {
    if (!CAL || !CAL.passwordOk(pw.value)) {
      err.textContent = "That isn\u2019t the one. Try again.";
      gate.classList.remove("is-shaking");
      void gate.offsetWidth;
      gate.classList.add("is-shaking");
      pw.focus();
      pw.select();
      return;
    }
    try { localStorage.setItem(GATE_KEY, "1"); } catch (e) { state.storageOk = false; }
    showHome();
  }

  function lock() {
    try { localStorage.removeItem(GATE_KEY); } catch (e) {}
    closeLetter();
    document.documentElement.classList.remove("is-open");
    pw.value = "";
    err.textContent = "";
  }

  snow();

  if (!CAL) {
    err.textContent = "The calendar didn\u2019t load. Try the page again.";
    return;
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    unlock();
  });

  grid.addEventListener("click", function (event) {
    var node = event.target;
    while (node && node !== grid) {
      if (node.getAttribute && node.getAttribute("data-day")) {
        openDoor(Number(node.getAttribute("data-day")), node);
        return;
      }
      node = node.parentNode;
    }
  });

  lockBtn.addEventListener("click", lock);

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !letter.hidden) closeLetter();
  });

  var gateOpen = false;
  try { gateOpen = localStorage.getItem(GATE_KEY) === "1"; } catch (e) { gateOpen = false; }
  if (gateOpen) showHome();
  else document.documentElement.classList.remove("is-open");

  setInterval(function () {
    if (!document.documentElement.classList.contains("is-open")) return;
    paint(new Date());
  }, 1000);
})();
