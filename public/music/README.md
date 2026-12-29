# Background Music

To use your own romantic instrumental track (legally licensed or personal):
1. Copy the MP3 file here, e.g. `our-song.mp3`.
2. Open `src/config/website.ts` and set:
   ```ts
   music: {
     src: "/music/our-song.mp3",
     title: "Your Song Title",
     targetVolume: 0.35,
   }
   ```

When `src` is `null`, the site uses a gentle built-in ambient piano/pad synthesized via the Web Audio API that respects browser autoplay rules and fades smoothly in/out.
