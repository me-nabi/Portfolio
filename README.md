# Md Ehtasham Nabi — portfolio

Personal site: AI, computer vision and physical AI.
Live at <https://me-nabi.vercel.app>.

React 19 + Vite, no UI framework, CSS modules. Deployed on Vercel (`vercel.json`).

```sh
npm install
npm run dev      # http://localhost:5173
npm run build    # → dist/
npm run lint     # oxlint
```

## Where things live

| What | File |
|---|---|
| Projects (order, metrics, links, media) | `src/data/projects.js` |
| Experience (the AMR route timeline lives in `src/components/Experience/`) | `src/data/experience.js` |
| Skills (with where each was used) | `src/data/skills.js` |
| Competition wins (photos in `public/images/wins/`) | `src/data/achievements.js` |
| Email, social links, résumé path, contact form endpoint | `src/data/site.js` |
| Colours, fonts, spacing (light + dark themes) | `src/index.css` (`:root` tokens) |
| Hero 3D arm (puts the dot back on the "i" and follows the mouse; every 15 s idle the dot falls off and it repeats; three.js) | `src/components/Hero/heroArm.js` |
| About text | `src/components/About/About.jsx` |

Most content edits are data-only: change the file in `src/data/` and the page updates.

## Adding a demo video or GIF to a project

A project with `media` gets a wide row (media beside the text). Projects without media go in the compact grid below.

1. Put the file in `public/images/projects/`. An H.264 `.mp4` is much smaller than the same GIF; aim for ≤ 15 s and ≤ 3 MB. To cut one from a longer recording:

   ```bash
   ffmpeg -ss 00:30 -t 12 -i input.mp4 -vf "scale=960:-2,fps=30" -an -c:v libx264 -crf 27 -movflags +faststart demo.mp4
   ffmpeg -ss 3 -i demo.mp4 -frames:v 1 -q:v 3 demo-poster.jpg
   ```

2. In `src/data/projects.js`, add to that project:

```js
media: { type: 'video', src: '/images/projects/demo.mp4', poster: '/images/projects/demo-poster.jpg', alt: 'What the clip shows', caption: 'One line under it', aspect: '16 / 9' },
// a GIF / still:
media: { type: 'image', src: '/images/projects/demo.gif', alt: 'What it shows', aspect: '16 / 9' },
// a YouTube video (loads only when scrolled to, plays muted from `start` seconds):
media: { type: 'youtube', id: 'Esk3T1T9ukM', start: 34, poster: '/images/projects/krishi-cobot-poster.jpg', alt: '…' },
```

Videos play muted, on loop, only while on screen, and not at all for visitors who prefer reduced motion. KrishiCobot and ARIA use YouTube embeds; to switch them to local clips, cut an mp4 as above and change `type` to `'video'`.

## Notes

- **Theme**: follows the visitor's OS setting until they press the toggle; the choice is saved in `localStorage`.
- **Images**: `public/images/wins/` and `public/images/projects/` hold web-sized copies (≤ 1100 px). The original photos are still in `public/images/`.
- **Contact form** posts to FormSubmit. The first submission sends an activation email to the inbox in `site.js`; click it once.
- **Certifications** data is parked in `achievements.js` and not rendered until the links are real.
- **Reduced motion**: with `prefers-reduced-motion`, the hero canvas renders one still frame and scroll reveals are off.
