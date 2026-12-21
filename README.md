# Digital-Identity — Personal Portfolio

Editorial **Carbon & Amber** engineering portfolio for **Bora Vamsi Reddy** — showcasing bare-metal ARM7 firmware, Artix-7 FPGA RTL cores, Linux SocketCAN vehicle simulations, and offline-first Kotlin Android apps.

Zero build step required (ready for GitHub Pages).

## Features
- **Interactive 3D Wireframe Hero (`js/hero-3d.js`)**: Pure zero-dependency Canvas 3D icosahedron with pointer inertia, DPR capped at `1.5`, `IntersectionObserver` offscreen pause, and `prefers-reduced-motion` fallback.
- **Bento System Blueprint**: Animated dual-bus SVG topology (`ARM7/FPGA → Linux SocketCAN → Android Edge`), interactive mini-CLI (`whoami`, `projects`, `stack`, `edu`, `contact`, `cv`, `clear`), and interactive stack filter pills.
- **10 Curated Systems + Slide-Over Detail Drawer (`js/projects-data.js`)**: Public open-source repos (with direct GitHub & APK links) plus safe, high-level architectural summaries for private projects (`Kevin Control`, `Kevin Orb`, `Kevin Alert`).
- **60 fps Performance Guardrails**: Zero full-screen CSS blur, zero stacked card `backdrop-filter` repaints, `rAF`-coalesced cursor spotlight glow, lazy-loaded thumbnails, and native touch scroll preserved on mobile.
- **1-Click Copy Email + Toast**: Plus `mailto:` quick message composer and `Vamsi_CV.pdf` download.

## Structure
```text
Digital-Identity/
├── index.html          # Semantic layout, meta/OG tags, CDN motion scripts
├── css/style.css       # Carbon & Amber design system & responsive grid
├── js/
│   ├── hero-3d.js      # Lightweight 3D wireframe hero canvas
│   ├── projects-data.js# Public-safe project catalog (10 systems)
│   └── main.js         # Grid filter, drawer, mini-CLI, spotlight, toast
├── assets/images/      # Portrait sketch & project thumbnails
└── Vamsi_CV.pdf        # Resume PDF
```

## Local Preview
```bash
python3 -m http.server 8788
```
Then open `http://127.0.0.1:8788/`.
