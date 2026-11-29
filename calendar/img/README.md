# Photos

Each door can show one picture. The words for the doors live in `calendar/doors.js`.

1. Put the picture in this folder. Names like `day-01.jpg` through `day-25.jpg` are easy to match to a date. JPG, PNG, WEBP, and GIF all work. A smaller photo (about 1 MB or under) is kinder on a phone than a full camera original.
2. On that door in `doors.js`, set `image` to the file name with `img/` in front:

```js
image: "img/day-01.jpg"
```

Leave `image` as `""` when a door has no picture.

The path is from the calendar page into this folder. Keep it as `img/your-file.jpg`.
