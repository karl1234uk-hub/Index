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
  if (!door || typeof door.message !== "string" || !door.message.trim()) fail("door " + n + " needs a message");
  if (!door || typeof door.image !== "string") fail("door " + n + " image should be a string");
  else if (calendar.cleanImage(door.image) !== door.image.trim()) {
    fail("door " + n + " image should be \"\" or img/file.jpg");
  }
});

if (calendar.cleanImage("img/day-01.jpg") !== "img/day-01.jpg") fail("a normal photo path was rejected");
if (calendar.cleanImage("img/my photo.jpg") !== "img/my photo.jpg") fail("a spaced photo name was rejected");
if (calendar.cleanImage("") !== "") fail("an empty image should stay empty");
if (calendar.cleanImage("img/../doors.js")) fail("a path was allowed to leave img/");
if (calendar.cleanImage("/img/a.jpg")) fail("a root path was allowed");
if (calendar.cleanImage("https://example.com/a.jpg")) fail("a remote image was allowed");
if (calendar.cleanImage("IMG/a.jpg")) fail("image folder name should be img/");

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
var januaryAfternoon = calendar.londonTime(2026, 1, 10, 15, 0, 0);
if (!januaryAfternoon || januaryAfternoon.getTime() !== utc(2026, 1, 10, 15, 0, 0)) {
  fail("a January afternoon in London should match UTC");
}

[2024, 2025, 2026, 2027, 2028, 2029, 2030].forEach(function (year) {
  var first = utc(year, 12, 1);
  var christmas = utc(year, 12, 25);
  var opensFirst = calendar.opensAt(1, year);
  var opensChristmas = calendar.opensAt(25, year);
  if (!opensFirst || opensFirst.getTime() !== first) fail(year + " door 1 does not open at London midnight on 1 Dec");
  if (!opensChristmas || opensChristmas.getTime() !== christmas) fail(year + " door 25 does not open at London midnight on 25 Dec");

  if (calendar.isUnlocked(1, new Date(first - 1), false)) fail(year + " door 1 opened before 1 Dec");
  if (!calendar.isUnlocked(1, new Date(first), false)) fail(year + " door 1 stayed shut at 1 Dec midnight");
  if (calendar.isUnlocked(2, new Date(first), false)) fail(year + " door 2 opened on 1 Dec");
  if (calendar.msUntil(1, new Date(first - 1)) !== 1) fail(year + " countdown to door 1 was not 1ms before midnight");
  if (calendar.msUntil(1, new Date(first)) !== 0) fail(year + " countdown to door 1 was not zero at midnight");

  var eve = christmas - 1;
  if (!calendar.isUnlocked(24, new Date(eve), false)) fail(year + " door 24 was shut at the end of 24 Dec");
  if (calendar.isUnlocked(25, new Date(eve), false)) fail(year + " door 25 opened before Christmas");
  if (!calendar.isUnlocked(25, new Date(christmas), false)) fail(year + " door 25 stayed shut at Christmas midnight");
  if (calendar.msUntil(25, new Date(eve)) !== 1) fail(year + " countdown to Christmas was not 1ms on the boundary");
  if (calendar.msUntil(25, new Date(christmas)) !== 0) fail(year + " countdown to Christmas was not zero at midnight");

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
  if (calendar.isUnlocked(3, secondMorning, false)) fail(year + " door 3 opened on 2 Dec");
});

if (calendar.isUnlocked(0, new Date(utc(2026, 12, 25)), true)) fail("preview unlocked day 0");
if (calendar.isUnlocked(26, new Date(utc(2026, 12, 25)), true)) fail("preview unlocked day 26");
if (calendar.isUnlocked(1, new Date(utc(2026, 12, 1)), false) !== true) fail("door 1 should open without a preview flag");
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
if (calendar.msUntil(25, new Date(utc(2026, 12, 24, 23, 0, 0))) !== 3600000) {
  fail("Christmas Eve 23:00 should be one hour from door 25");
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
console.log("1 Dec and 25 Dec boundaries hold for 2024–2030, Europe/London");
console.log("June is BST, December is GMT, preview is not on the page");
