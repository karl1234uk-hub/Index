/**
 * Date check for the advent calendar.
 * Instants are absolute, so the machine's timezone does not matter.
 *
 *   node calendar/check-calendar.js
 */
"use strict";

var fs = require("fs");
var path = require("path");
var calendar = require("./doors.js");

var errors = [];

function fail(msg) {
  errors.push(msg);
}

function utc(year, month, day, hour, minute, second) {
  return Date.UTC(year, month - 1, day, hour || 0, minute || 0, second || 0);
}

if (calendar.zone !== "Europe/London") fail("zone is not Europe/London");
if (typeof calendar.password !== "string" || !calendar.password) fail("password is missing");
if (!calendar.passwordOk(calendar.password)) fail("the password does not unlock");
if (!calendar.passwordOk("  " + calendar.password + "\n")) fail("spaces around the password should be ignored");
if (calendar.passwordOk("")) fail("an empty word was accepted");
if (calendar.passwordOk(calendar.password + "x")) fail("a longer word was accepted");
if (calendar.password.length > 1 && calendar.passwordOk(calendar.password.slice(0, -1))) {
  fail("a shorter word was accepted");
}
if (calendar.password !== calendar.password.toUpperCase() && calendar.passwordOk(calendar.password.toUpperCase())) {
  fail("password ignored capitals");
}

if (!calendar.doors || calendar.doors.length !== 25) {
  fail("expected 25 doors, got " + (calendar.doors && calendar.doors.length));
}

(calendar.doors || []).forEach(function (door, i) {
  var n = i + 1;
  if (!door || door.day !== n) fail("door " + n + " is missing or out of order");
  if (!door || typeof door.title !== "string" || !door.title.trim()) fail("door " + n + " needs a title");
  if (!door || typeof door.message !== "string") fail("door " + n + " message should be a string");
  if (!door || typeof door.image !== "string") fail("door " + n + " image should be a string");
  else if (calendar.cleanImage(door.image) !== door.image.trim()) {
    fail("door " + n + " image should be \"\" or img/file.jpg");
  }
  if (door.video != null && door.video !== "") {
    var rawVideo = String(door.video).trim();
    var youtube = calendar.videoId(door.video) === rawVideo;
    var file = calendar.localVideo(door.video) === rawVideo;
    if (!youtube && !file) fail("door " + n + " video should be a YouTube id or an img mp4");
  }
});

if (calendar.cleanImage("img/day-01.jpg") !== "img/day-01.jpg") fail("a normal photo path was rejected");
if (calendar.cleanImage("img/my photo.jpg") !== "img/my photo.jpg") fail("a spaced photo name was rejected");
if (calendar.cleanImage("") !== "") fail("an empty image should stay empty");
if (calendar.cleanImage("img/../doors.js")) fail("a path was allowed to leave img/");
if (calendar.cleanImage("/img/a.jpg")) fail("a root path was allowed");
if (calendar.cleanImage("https://example.com/a.jpg")) fail("a remote image was allowed");
if (calendar.cleanImage("IMG/a.jpg")) fail("image folder name should be img/");
if (calendar.videoId("2qwq8y-0HtA") !== "2qwq8y-0HtA") fail("a YouTube id was rejected");
if (calendar.videoId("https://www.youtube-nocookie.com/embed/2qwq8y-0HtA") !== "2qwq8y-0HtA") fail("a nocookie embed was rejected");
if (calendar.videoId("https://youtu.be/2qwq8y-0HtA?si=tracking") !== "2qwq8y-0HtA") fail("a short link kept its tracking");
if (calendar.videoId("https://www.youtube.com/watch?v=2qwq8y-0HtA&si=tracking") !== "2qwq8y-0HtA") fail("a watch link was rejected");
if (calendar.videoId("https://evil.example/embed/2qwq8y-0HtA")) fail("a foreign video host was allowed");
if (calendar.videoId("")) fail("an empty video should stay empty");
if (!calendar.doors[5] || calendar.videoId(calendar.doors[5].video) !== "2qwq8y-0HtA") fail("door 6 lost its song");
if (calendar.localVideo("img/day-15.mp4") !== "img/day-15.mp4") fail("a local clip was rejected");
if (calendar.localVideo("img/my clip.mp4") !== "img/my clip.mp4") fail("a spaced clip name was rejected");
if (calendar.localVideo("img/../secret.mp4")) fail("a clip path was allowed to leave img/");
if (calendar.localVideo("https://example.com/a.mp4")) fail("a remote clip was allowed");
if (calendar.localVideo("/img/a.mp4")) fail("a root clip path was allowed");
if (calendar.localVideo("img/day-15.jpg")) fail("a still was treated as a clip");
if (calendar.localVideo("2qwq8y-0HtA")) fail("a YouTube id was treated as a file");
if (calendar.localVideo("")) fail("an empty clip should stay empty");
if (!calendar.doors[14] || calendar.localVideo(calendar.doors[14].video) !== "img/day-15.mp4") fail("door 15 lost its clip");
if (!calendar.doors[14] || calendar.doors[14].image !== "img/day-15.jpg") fail("door 15 lost its poster");
if (calendar.videoId(calendar.doors[14].video)) fail("door 15 was treated as a YouTube film");
if (calendar.localVideo(calendar.doors[5].video)) fail("door 6 was treated as a local clip");
if (calendar.isUnlocked(15, new Date(Date.UTC(2026, 11, 15, 0, 59, 0)), false)) fail("door 15 opened at 00:59 on 15 Dec");
if (!calendar.isUnlocked(15, new Date(Date.UTC(2026, 11, 15, 1, 0, 0)), false)) fail("door 15 stayed shut at 01:00 on 15 Dec");
if (calendar.isUnlocked(6, new Date(Date.UTC(2026, 11, 6, 0, 59, 0)), false)) fail("door 6 opened at 00:59 on 6 Dec");
if (!calendar.isUnlocked(6, new Date(Date.UTC(2026, 11, 6, 1, 0, 0)), false)) fail("door 6 stayed shut at 01:00 on 6 Dec");

var summer = calendar.londonParts(new Date("2026-06-15T23:30:00.000Z"));
if (!summer || summer.year !== 2026 || summer.month !== 6 || summer.day !== 16 || summer.hour !== 0 || summer.minute !== 30) {
  fail("15 Jun 23:30 UTC should be 16 Jun 00:30 in London, got " + JSON.stringify(summer));
}
var winter = calendar.londonParts(new Date("2026-12-15T23:30:00.000Z"));
if (!winter || winter.year !== 2026 || winter.month !== 12 || winter.day !== 15 || winter.hour !== 23 || winter.minute !== 30) {
  fail("15 Dec 23:30 UTC should stay 15 Dec 23:30 in London, got " + JSON.stringify(winter));
}

var juneMidnight = calendar.londonTime(2026, 6, 15, 0, 0, 0);
if (!juneMidnight || juneMidnight.getTime() !== utc(2026, 6, 14, 23, 0, 0)) {
  fail("15 Jun midnight London should be 14 Jun 23:00 UTC");
}
var juneOne = calendar.londonTime(2026, 6, 15, 1, 0, 0);
if (!juneOne || juneOne.getTime() !== utc(2026, 6, 15, 0, 0, 0)) {
  fail("15 Jun 01:00 London should be 15 Jun 00:00 UTC, not a fixed offset");
}
var januaryAfternoon = calendar.londonTime(2026, 1, 10, 15, 0, 0);
if (!januaryAfternoon || januaryAfternoon.getTime() !== utc(2026, 1, 10, 15, 0, 0)) {
  fail("a January afternoon in London should match UTC");
}

function londonHour(year, day, hour, minute) {
  var when = calendar.londonTime(year, 12, day, hour, minute, 0);
  var expect = utc(year, 12, day, hour, minute, 0);
  if (!when || when.getTime() !== expect) {
    fail(year + " Dec " + day + " " + hour + ":" + (minute < 10 ? "0" : "") + minute + " London was not that UTC time");
  }
  return when;
}

[2024, 2025, 2026, 2027, 2028, 2029, 2030].forEach(function (year) {
  [1, 2, 25].forEach(function (day) {
    var before = londonHour(year, day, 0, 59);
    var opens = londonHour(year, day, 1, 0);
    var at = calendar.opensAt(day, year);
    if (!before || !opens || !at || at.getTime() !== opens.getTime()) {
      fail(year + " door " + day + " does not open at 01:00 London");
      return;
    }
    if (calendar.isUnlocked(day, before, false)) fail(year + " door " + day + " opened at 00:59");
    if (calendar.isUnlocked(day, new Date(opens.getTime() - 1), false)) fail(year + " door " + day + " opened 1ms early");
    if (!calendar.isUnlocked(day, opens, false)) fail(year + " door " + day + " stayed shut at 01:00");
    if (calendar.msUntil(day, new Date(opens.getTime() - 1)) !== 1) fail(year + " countdown to door " + day + " was not 1ms before 01:00");
    if (calendar.msUntil(day, opens) !== 0) fail(year + " countdown to door " + day + " was not zero at 01:00");
    if (day > 1 && !calendar.isUnlocked(day - 1, before, false)) {
      fail(year + " door " + (day - 1) + " was not already open at 00:59 on " + day + " Dec");
    }
    if (day < 25 && calendar.isUnlocked(day + 1, opens, false)) {
      fail(year + " door " + (day + 1) + " opened when door " + day + " did");
    }
  });

  var firstOpen = calendar.opensAt(1, year);
  if (calendar.isUnlocked(1, new Date(firstOpen.getTime() - 1), false)) fail(year + " door 1 opened before 01:00 on 1 Dec");
  if (calendar.isUnlocked(2, firstOpen, false)) fail(year + " door 2 opened on 1 Dec");

  var day;
  var beforeDecember = new Date(utc(year, 11, 30, 12, 0, 0));
  var christmasAfternoon = new Date(utc(year, 12, 25, 15, 0, 0));
  var newYear = new Date(utc(year + 1, 1, 1, 12, 0, 0));
  for (day = 1; day <= 25; day++) {
    if (calendar.isUnlocked(day, beforeDecember, false)) fail(year + " door " + day + " opened in November");
    if (!calendar.isUnlocked(day, christmasAfternoon, false)) fail(year + " door " + day + " was shut on Christmas afternoon");
    if (calendar.isUnlocked(day, newYear, false)) fail(year + " door " + day + " stayed open into the next January");
    if (!calendar.isUnlocked(day, beforeDecember, true)) fail("preview did not unlock door " + day);
  }

  var secondMorning = new Date(utc(year, 12, 2, 8, 0, 0));
  if (!calendar.isUnlocked(1, secondMorning, false)) fail(year + " door 1 did not stay open on 2 Dec");
  if (!calendar.isUnlocked(2, secondMorning, false)) fail(year + " door 2 was shut after 01:00 on 2 Dec");
  if (calendar.isUnlocked(3, secondMorning, false)) fail(year + " door 3 opened on 2 Dec");
  var christmasOpen = calendar.opensAt(25, year);
  var stillShut = 0;
  for (day = 1; day <= 25; day++) {
    if (!calendar.isUnlocked(day, christmasOpen, false)) stillShut += 1;
  }
  if (stillShut) fail(year + " a door was shut at 01:00 on Christmas Day");
});

if (calendar.isUnlocked(0, new Date(utc(2026, 12, 25)), true)) fail("preview unlocked day 0");
if (calendar.isUnlocked(26, new Date(utc(2026, 12, 25)), true)) fail("preview unlocked day 26");
if (calendar.isUnlocked(1, new Date(utc(2026, 12, 1, 0, 0, 0)), false)) fail("door 1 opened at midnight London");
if (!calendar.isUnlocked(1, new Date(utc(2026, 12, 1, 1, 0, 0)), false)) fail("door 1 stayed shut at 01:00 London");
if (calendar.isUnlocked("1", new Date(utc(2026, 12, 1)), false)) fail("a string day was accepted");
if (calendar.isUnlocked(1, new Date("nope"), false)) fail("an invalid date unlocked a door");
if (calendar.isUnlocked(1, null, false)) fail("a missing date unlocked a door");
if (calendar.opensAt(0, 2026) !== null) fail("day 0 has an opening instant");
if (calendar.msUntil(1, new Date("nope")) !== null) fail("countdown accepted a bad date");

if (calendar.formatCountdown(1000) !== "00:00:01") fail("1 second countdown");
if (calendar.formatCountdown(0) !== "00:00:00") fail("zero countdown");
if (calendar.formatCountdown(-50) !== "00:00:00") fail("negative countdown should sit at zero");
if (calendar.formatCountdown(86399999) !== "23:59:59") fail("just under a day");
if (calendar.formatCountdown(86400000) !== "1 day · 00:00:00") fail("one day countdown");
if (calendar.formatCountdown(2 * 86400000) !== "2 days · 00:00:00") fail("two day countdown");
if (calendar.formatCountdown(86400000 + 3600000 + 60000 + 1000) !== "1 day · 01:01:01") fail("mixed countdown");
if (calendar.msUntil(25, new Date(utc(2026, 12, 24, 23, 0, 0))) !== 2 * 3600000) {
  fail("Christmas Eve 23:00 should be two hours from door 25");
}

var page = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
var app = fs.readFileSync(path.join(__dirname, "app.js"), "utf8");
var src = fs.readFileSync(path.join(__dirname, "doors.js"), "utf8");
var readme = fs.readFileSync(path.join(__dirname, "img", "README.md"), "utf8");

if (page.indexOf('src="doors.js"') === -1 || page.indexOf('src="app.js"') === -1) fail("page does not load the calendar");
if (page.indexOf("viewport") === -1 || page.indexOf("width=device-width") === -1) fail("page is missing a mobile viewport");
if (page.indexOf('type="password"') === -1) fail("password field is missing");
if (page.indexOf("max-width:480px") === -1 && page.indexOf("max-width: 480px") === -1) {
  fail("layout is not a phone column");
}
if (/preview/i.test(page)) fail("the page markup mentions preview");
if (page.indexOf("sara-advent-gate-v1") === -1) fail("the page does not remember the gate");
if (calendar.password.length >= 4 && page.indexOf(calendar.password) !== -1) fail("password is written into the page");
if (calendar.password.length >= 4 && app.indexOf(calendar.password) !== -1) fail("password is written into the app script");

var changeAt = src.indexOf("CHANGE ME");
var passAt = src.indexOf("var PASSWORD =");
if (changeAt === -1 || passAt === -1 || changeAt > passAt) fail("CHANGE ME should sit above the password");
if (src.indexOf("var PASSWORD =") !== src.lastIndexOf("var PASSWORD =")) fail("password is set in more than one place");
if (src.indexOf("Europe/London") === -1) fail("doors.js does not name Europe/London");

if (app.indexOf('get("preview") === "1"') === -1 && app.indexOf("get('preview') === '1'") === -1) {
  fail("preview is not the ?preview=1 query");
}
if (app.indexOf("passwordOk") === -1) fail("the gate does not check the password");
if (app.indexOf("localStorage") === -1 || app.indexOf("sara-advent-opened-v1") === -1) {
  fail("opened doors are not remembered");
}
if (app.indexOf("Not yet. This door opens on ") === -1) fail("locked doors are missing the not-yet line");
if (app.indexOf("localVideo") === -1 || app.indexOf("playsinline") === -1) fail("a local clip is missing muted inline playback");
if (app.indexOf("Not yet. This door opens on ") > app.indexOf("localVideo")) fail("a locked door can reach the clip");
if (app.indexOf("Christmas Day") === -1) fail("the 25th door lost Christmas Day");
if (app.indexOf("innerHTML") !== -1) fail("the app builds with innerHTML");
if (/\.get(?:UTC)?(?:FullYear|Month|Date|Hours)\s*\(/.test(app)) fail("the app should ask doors.js for London dates");

if (readme.indexOf("doors.js") === -1 || readme.indexOf("img/") === -1) {
  fail("the photo readme does not explain where to put a picture");
}

if (errors.length) {
  console.error("CALENDAR CHECK FAILED (" + errors.length + ")");
  errors.forEach(function (err) { console.error(" - " + err); });
  process.exit(1);
}

console.log("password set in one place, 25 doors");
console.log("01:00 London boundaries hold for 1 Dec, 2 Dec and 25 Dec, 2024–2030");
console.log("June is BST, December is GMT, preview is not on the page");
