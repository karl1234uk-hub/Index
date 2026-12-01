(function () {
  "use strict";

  var list = (typeof SAYINGS !== "undefined" && SAYINGS && SAYINGS.length) ? SAYINGS : [];
  var gift = document.getElementById("gift");
  var hint = document.getElementById("hint");
  var note = document.getElementById("note");
  var saying = document.getElementById("saying");
  var again = document.getElementById("again");
  var burstHost = document.getElementById("burst");
  var last = -1;
  var opened = false;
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

  function show(index) {
    last = index;
    saying.textContent = list[index];
  }

  function burst() {
    var i;
    var count = 14;
    while (burstHost.firstChild) burstHost.removeChild(burstHost.firstChild);
    if (reduce) return;
    for (i = 0; i < count; i++) {
      var bit = document.createElement("span");
      var angle = (Math.PI * 2 * i) / count;
      var dist = 64 + (i % 3) * 18;
      bit.className = "bit" + (i % 3 === 0 ? " is-flake" : "");
      if (i % 3 === 0) bit.textContent = "\u2744";
      bit.style.setProperty("--dx", Math.round(Math.cos(angle) * dist) + "px");
      bit.style.setProperty("--dy", Math.round(Math.sin(angle) * dist) + "px");
      burstHost.appendChild(bit);
    }
  }

  function openGift() {
    var index;
    if (opened || !list.length) return;
    opened = true;
    index = pick(-1);
    gift.classList.add("is-opening");
    gift.disabled = true;
    burst();
    window.setTimeout(function () {
      gift.hidden = true;
      hint.hidden = true;
      show(index);
      note.hidden = false;
      again.focus();
    }, reduce ? 0 : 420);
  }

  function another() {
    var index = pick(last);
    if (index < 0) return;
    burst();
    show(index);
  }

  gift.addEventListener("click", openGift);
  again.addEventListener("click", another);

  if (!list.length) {
    hint.textContent = "The gift is empty.";
    gift.disabled = true;
  }
})();
