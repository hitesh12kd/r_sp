# Her Photographs

Drop 3–5 real photographs of her into this folder, for example:
- `photo-1.jpg`
- `photo-2.jpg`
- `photo-3.jpg`
- `photo-4.jpg`

Then open `src/config/website.ts` and update `aboutHer.photos[].src` from `null` to:
```ts
src: "/images/her/photo-1.jpg",
```

Tip: Landscape or 4:5 portrait photos at ~1200px wide look crispest inside the Polaroid frames.
