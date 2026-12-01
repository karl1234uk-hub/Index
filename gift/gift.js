(function () {
  "use strict";

  var list = (typeof SAYINGS !== "undefined" && SAYINGS && SAYINGS.length) ? SAYINGS : [];
  var scene = document.getElementById("scene");
  var ball = document.getElementById("ball");
  var bubble = document.getElementById("bubble");
  var button = document.getElementById("throw");
  var windowEl = document.getElementById("window");
  var cat = document.getElementById("cat");
  var misses = ["past", "side", "window", "cat"];
  var last = -1;
  var busy = false;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function pick(except) {
    var i;
    var n = list.length;
    if (!n) return -1;
    if (n === 1) return 0;
    i = Math.floor(Math.random() * n);
    if (i === except) i = (i + 1 + Math.floor(Math.random() * (n - 1))) % n;
    return i;
  }

  function reply() {
    var index = pick(last);
    if (index < 0) return;
    last = index;
    bubble.textContent = list[index];
    bubble.hidden = false;
    button.textContent = "Throw again";
  }

  function throwBall() {
    var kind;
    if (busy || !list.length) return;
    busy = true;
    bubble.hidden = true;
    windowEl.classList.remove("is-hit");
    cat.classList.remove("is-hit");
    kind = misses[Math.floor(Math.random() * misses.length)];
    ball.hidden = false;
    ball.className = "snowball";
    void ball.offsetWidth;
    ball.classList.add("is-show");
    ball.classList.add("is-" + kind);
    if (kind === "window") windowEl.classList.add("is-hit");
    if (kind === "cat") cat.classList.add("is-hit");
    window.setTimeout(function () {
      ball.hidden = true;
      ball.className = "snowball";
      reply();
      busy = false;
    }, reduce ? 0 : 720);
  }

  scene.addEventListener("click", throwBall);

  if (!list.length) {
    button.textContent = "Nothing to say";
    button.disabled = true;
  }
})();
