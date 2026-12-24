// CHANGE ME
// The password is the assignment below. Change the word, and only that word.
(function (root, factory) {
  var PASSWORD = "2712Ljubav2808@!";
  var api = factory(PASSWORD);
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.CALENDAR = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (PASSWORD) {
  "use strict";

  // Edit the doors here. Each one needs a title, a message, and an image.
  // Leave image as "" when there is no photo, or use "img/your-file.jpg".
  // Optional video is a YouTube id, or a silent file in img/ such as "img/day-15.mp4".
  // A YouTube id is embedded from youtube-nocookie.com. A file plays where the
  // photo would, and image is the still poster.
  //   video: "xxxxxxxxxxx",
  //   video: "img/day-15.mp4",
  // See img/README.md. A blank line in the message starts a new paragraph:
  //   message: "First paragraph.\n\nSecond paragraph.",
  //
  // A door opens at 01:00 Europe/London on its day of December
  // (door 1 on 1 Dec, door 2 on 2 Dec, through door 25 on Christmas Day).
  // It stays open for the rest of December. Before 01:00 on 1 Dec, every door is shut.
  //
  // To look at every door before its day, add ?preview=1 to the address
  // and enter the password. Nothing on the page mentions that.
  //
  // Check the dates: node calendar/check-calendar.js

  var doors = [
    { day: 1, title: "Tis the season of giving", message: "Well tis the season of giving so...\n\nBelieve it or not this was my first attempt of an image of us. Terrible I know right.\n\nHope the season is kind to you.", image: "img/day-01.jpg" },
    { day: 2, title: "My dearest Sara", message: "I'm not going to try to woo you, as I have already done that.\n\nBut I will tell you what a beautiful person you are to me,\nhow gorgeous your eyes are,\nand how much I love speaking with you every day.\n\nI am so happy you became a part of my life. I will be forever grateful, and in this season of giving, thank you.", image: "" },
    { day: 3, title: "The trees light up for you", message: "Thank you for putting some colour in my life.\nI hope this puts some in yours today.\n\nLove, Hubs", image: "img/day-03.jpg" },
    { day: 4, title: "Pasko sa Pilipinas", message: "Iba talaga ang Pasko sa Pilipinas", image: "img/day-04.jpg" },
    { day: 5, title: "Monito Monita", message: "(I know now it's not really Monito Monita, but you're the only one I'd want to gift this to.)", image: "img/day-05.jpg" },
    { day: 6, title: "Isang Awit para sa Iyo", message: "The first Filipino song you introduced me to. A little gift of thank you from me. Love, Hubs", image: "", video: "2qwq8y-0HtA" },
    { day: 7, title: "Caught under the mistletoe", message: "It's one Christmas kiss for you, but you have to stop running hahaha", image: "img/day-07.jpg" },
    { day: 8, title: "A kiss in the rain", message: "You asked if we'd share a kiss in the rain. I said of course. Here's me keeping my word. Love, Hubs", image: "img/day-08.jpg" },
    { day: 9, title: "A candle for you", message: "Let a candle lead your path, provide you with light when you need it, and warmth when you don't. Love, Hubs", image: "img/day-09.jpg" },
    { day: 10, title: "The same moon", message: "When the nights feel lonely and you feel alone, the moon shines bright for us two. Love, Hubs", image: "img/day-10.jpg" },
    { day: 11, title: "Beware the snowman", message: "Watch out for snowmen, they have a habit of sneaking up on you. Love, Hubs", image: "img/day-11.jpg" },
    { day: 12, title: "Loki's snow zoomies", message: "Loki wanted to say Merry Christmas too. Santa hat on, zoomies in the snow, no regrets. Love, Hubs", image: "img/day-12.jpg" },
    { day: 13, title: "Lucky 13", message: "Unlucky for some—never when your demon is hiding behind it. Love, Hubs", image: "img/day-13.jpg" },
    { day: 14, title: "Can You Find It?", message: "I found a big beautiful parol somewhere in the world… can you find it too? 😉 Love, Hubs", image: "img/day-14.jpg" },
    { day: 15, title: "5, 6, 7, 8!", message: "Five, six, seven, eight… your demon's got moves. Save me a dance? 💃 Love, Hubs", image: "img/day-15.jpg", video: "img/day-15.mp4" },
    { day: 16, title: "Shake It Whenever You Miss Me", message: "Our little world, snowing just for us. Shake it whenever you miss me. Love, Hubs", image: "img/day-16.jpg", video: "img/day-16.mp4" },
    { day: 17, title: "Under the Parol Stars", message: "Every dawn I'd walk beside you, hand in hand, under a sky full of parol stars. Nine mornings of Simbang Gabi, and every wish I make is you. Love, Hubs", image: "img/day-17.jpg", video: "img/day-17.mp4" },
    { day: 18, title: "Twin Flames", message: "If we shine bright, you and I, let's shine bright together in the night sky. Love, Hubs", image: "img/day-18.jpg", video: "img/day-18.mp4" },
    { day: 19, title: "Working Into the Night", message: "They can enjoy this time while you and I shall work into the night.\n\nA smile we shall still carry, knowing full well that working gives someone else this season's joy.\n\nLove, Hubs", image: "img/day-19.jpg", video: "img/day-19.mp4" },
    { day: 20, title: "A Simple Glance", message: "A simple glance is all I need for you to keep inspiring me.\n\nLove, Hubs", image: "img/day-20.jpg", video: "img/day-20.mp4" },
    { day: 21, title: "Invading My Dreams", message: "Even when I drift away there is where you begin to stay.\n\nLove, Hubs", image: "img/day-21.jpg", video: "img/day-21.mp4" },
    { day: 22, title: "An Ice Rose", message: "If the roses die before the winter cold, then ones of ice I shall unfold.\nCold to the touch, warmed by your soul.\nA simple rose you shall not be denied.\n\nLove, Hubs", image: "img/day-22.jpg", video: "img/day-22.mp4" },
    { day: 23, title: "A Sleigh Ride with Santa", message: "I pulled some strings and, well, the jolly fat man agreed that I have been rather good this year, so he agreed on a sleigh ride for us.\n\nI think he thinks I'm someone else.\nBut let us not tell him yet.\n\nAnyway, enjoy.", image: "img/day-23.jpg", video: "img/day-23.mp4" },
    { day: 24, title: "A Christmas Serpent", message: "They say never trust a serpent, darling... but even this one seems rather taken with you.\n\nThough I must confess, he's not the only one who's found himself wrapped around you this Christmas. ❤️🐍🎄", image: "img/day-24.jpg" },
    { day: 25, title: "The One I Forgot to Lock", message: "24 doors have come and gone, so today is the 25th, right?\n\nYou'd be wrong. It would be 26.\n\nThe first door, the first lock, was the one guarding an open heart.\n\nI couldn't tell you exactly when it happened, or even how. I suppose my defences must have been out to lunch, leaving the door unlocked.\n\nOr perhaps it wasn't anything quite so dramatic. Maybe just a few little words, a moment of confusion, a conversation or something said without a second thought.\n\nWhatever it was, somewhere along the way, someone found a way past the locks.\n\nA safecracker with a killer smile and a heart of gold to match.\n\nAnd I keep telling myself... where's the catch? Where's the trap?\n\nSurely nobody gets past all those locks without a little mischief in mind.\n\nThen again, perhaps, just perhaps, this time there isn't a trap.\n\nPerhaps I simply forgot to lock the door.", image: "img/day-25.jpg", video: "img/day-25.mp4" }
  ];

  var ZONE = "Europe/London";

  function validDay(day) {
    return typeof day === "number" && day >= 1 && day <= 25 && Math.floor(day) === day;
  }

  function londonParts(date) {
    var fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: ZONE,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23"
    });
    var parts = fmt.formatToParts(date);
    var out = { year: 0, month: 0, day: 0, hour: 0, minute: 0, second: 0 };
    var i;
    for (i = 0; i < parts.length; i++) {
      if (Object.prototype.hasOwnProperty.call(out, parts[i].type)) {
        out[parts[i].type] = Number(parts[i].value);
      }
    }
    if (out.hour === 24) out.hour = 0;
    return out;
  }

  function zoneOffset(date) {
    var p = londonParts(date);
    var asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
    var wholeSecond = Math.floor(date.getTime() / 1000) * 1000;
    return asUtc - wholeSecond;
  }

  function londonTime(year, month, day, hour, minute, second) {
    if (!isFinite(year) || month < 1 || month > 12 || day < 1 || day > 31) return null;
    hour = hour || 0;
    minute = minute || 0;
    second = second || 0;
    var guess = Date.UTC(year, month - 1, day, hour, minute, second);
    if (isNaN(guess)) return null;
    var offset = zoneOffset(new Date(guess));
    var adjusted = guess - offset;
    var again = zoneOffset(new Date(adjusted));
    if (again !== offset) adjusted = guess - again;
    return new Date(adjusted);
  }

  function opensAt(day, year) {
    if (!validDay(day) || !isFinite(year)) return null;
    return londonTime(year, 12, day, 1, 0, 0);
  }

  function isRealDate(value) {
    return value instanceof Date && !isNaN(value.getTime());
  }

  function isUnlocked(day, now, preview) {
    if (!validDay(day)) return false;
    if (preview === true) return true;
    if (!isRealDate(now)) return false;
    var at = opensAt(day, londonParts(now).year);
    if (!at) return false;
    return now.getTime() >= at.getTime();
  }

  function msUntil(day, now) {
    if (!validDay(day) || !isRealDate(now)) return null;
    var at = opensAt(day, londonParts(now).year);
    if (!at) return null;
    return at.getTime() - now.getTime();
  }

  function pad(n) {
    return (n < 10 ? "0" : "") + n;
  }

  function formatCountdown(ms) {
    if (typeof ms !== "number" || !isFinite(ms)) return "";
    if (ms < 0) ms = 0;
    var total = Math.floor(ms / 1000);
    var days = Math.floor(total / 86400);
    var hours = Math.floor((total % 86400) / 3600);
    var minutes = Math.floor((total % 3600) / 60);
    var seconds = total % 60;
    var clock = pad(hours) + ":" + pad(minutes) + ":" + pad(seconds);
    if (!days) return clock;
    return days + (days === 1 ? " day · " : " days · ") + clock;
  }

  function passwordOk(input) {
    if (typeof PASSWORD !== "string" || !PASSWORD) return false;
    var word = input == null ? "" : String(input);
    return word.trim() === PASSWORD;
  }

  function videoId(value) {
    if (!value || typeof value !== "string") return "";
    var trimmed = value.trim();
    var bare = trimmed.match(/^[A-Za-z0-9_-]{11}$/);
    if (bare) return trimmed;
    var embed = trimmed.match(/^(?:https?:\/\/)?(?:www\.)?youtube-nocookie\.com\/embed\/([A-Za-z0-9_-]{11})\/?$/);
    if (embed) return embed[1];
    var short = trimmed.match(/^(?:https?:\/\/)?(?:www\.)?youtu\.be\/([A-Za-z0-9_-]{11})(?:\?[^#]*)?$/);
    if (short) return short[1];
    var watch = trimmed.match(/^(?:https?:\/\/)?(?:www\.)?youtube\.com\/watch\?(?:[^#]*&)?v=([A-Za-z0-9_-]{11})(?:&[^#]*)?$/);
    if (watch) return watch[1];
    return "";
  }

  function localVideo(path) {
    var trimmed = cleanImage(path);
    if (!trimmed || !/\.mp4$/i.test(trimmed)) return "";
    return trimmed;
  }

  function cleanImage(path) {
    if (!path || typeof path !== "string") return "";
    var trimmed = path.trim();
    if (!trimmed) return "";
    if (trimmed.slice(0, 4) !== "img/") return "";
    if (trimmed.indexOf("..") !== -1) return "";
    if (trimmed.indexOf("\\") !== -1) return "";
    if (trimmed.indexOf("//") !== -1) return "";
    if (/[\u0000-\u001f]/.test(trimmed)) return "";
    return trimmed;
  }

  return {
    zone: ZONE,
    password: PASSWORD,
    doors: doors,
    passwordOk: passwordOk,
    londonParts: londonParts,
    londonTime: londonTime,
    opensAt: opensAt,
    isUnlocked: isUnlocked,
    msUntil: msUntil,
    formatCountdown: formatCountdown,
    cleanImage: cleanImage,
    localVideo: localVideo,
    videoId: videoId
  };
});
