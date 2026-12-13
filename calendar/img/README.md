# Photos

Each door can show one picture. The words for the doors live in `calendar/doors.js`.

1. Put the picture in this folder. Names like `day-01.jpg` through `day-25.jpg` are easy to match to a date. JPG, PNG, WEBP, and GIF all work. A smaller photo (about 1 MB or under) is kinder on a phone than a full camera original.
2. On that door in `doors.js`, set `image` to the file name with `img/` in front:

```js
image: "img/day-01.jpg"
```

Leave `image` as `""` when a door has no picture.

A short silent MP4 from this folder can play in that same place. Set `video` to `img/your-file.mp4` and `image` to the still, which is the poster if the film cannot play. A YouTube id in `video` stays an embed and is separate from these files.

The path is from the calendar page into this folder. Keep it as `img/your-file.jpg`.
