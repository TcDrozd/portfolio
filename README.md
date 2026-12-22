## Quick Start

```bash
# Clone the repo
git clone https://github.com/TcDrozd/portfolio.git
cd portfolio

# Local dev (simple HTTP server)
make serve
# → visit http://localhost:8080
```

## Files

- `index.html`: the opening scene, homelab section and contact details.
- `data/projects.json`: the text of every project.
- `app.js`: draws the projects and runs the small demos.
- `styles.css`: colors, type and layout.
- `public/`: font, icon and resume.

## Update a project

Edit `data/projects.json` and reload. Projects appear in file order.

| Field | What it does |
|---|---|
| `id` | The section's address, such as `/#frame` |
| `placement` | `featured` gets a full story and a place in "If you only have a minute". `small` gets one line near the end. |
| `title`, `summary` | The one-minute version |
| `question`, `story`, `more` | The full story (featured only; `more` is optional) |
| `findings` | Optional results shown side by side, each with a `status`, `title`, `text` and `link` |
| `ask` | The "Ask me" link: its `text`, and the `subject` of the email it opens |
| `tags`, `links` | Tools used, and a list of `{ "label", "url" }` |
| `visual` | Optional. The drawing beside the story: `clock`, `gateways`, `gates` or `dreams`. To add one, add a function to `VISUALS` in `app.js`. |
| `layout` | `split` puts the visual beside the text, `stack` puts it below |
| `tone` | Background: `peach`, `deep`, `white` or `night` |

## Change the styles or scripts

The live server tells browsers to keep `styles.css` and `app.js` for a week. When you change either one, change the `?v=` date on its link in `index.html` so visitors get the new file with the new page.

## Update the resume

Replace `public/resume.pdf`, keeping the same name. The two Resume links in `index.html` point to it.

## Deployment

This is a static site. You can host it anywhere that serves files.

### Option A — Static hosting (recommended)
- GitHub Pages
- Cloudflare Pages
- Any CDN / object storage static hosting

### Option B — Self-host
Serve the repository root (or the built artifact) with your web server of choice.

Important: ensure `data/projects.json` is served as a static file (no SPA rewrite rules should intercept `/data/*`).

License

MIT — Use, modify, and deploy freely.

The Schibsted Grotesk font is under the SIL Open Font License (`public/fonts/OFL.txt`).
