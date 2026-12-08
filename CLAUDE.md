<!-- faf:start -->
<!-- faf: faf-foundation-site | HTML | html | Official website for the FAF Foundation at [foundation.faf.one](https://foundation.faf.one) -->
<!-- faf: claim=project.faf | family=FAF -->

# CLAUDE.md — faf-foundation-site

## What This Is

Official website for the FAF Foundation at [foundation.faf.one](https://foundation.faf.one)

## Stack

- **Language:** HTML
- **Hosting:** Cloudflare Pages

## Context

- **Who:** Developers, contributors, and the public learning about the FAF Foundation and the .faf standard
- **What:** The FAF Foundation serves as stewards of the Foundational AI-context Format (FAF) - an open, vendor-neutral standard for AI project context.
- **Why:** A public home for the FAF Foundation, institutional steward of the IANA-registered .faf context formats
- **Where:** foundation.faf.one
- **When:** Production - live
- **How:** Static HTML site deployed to Cloudflare Pages

---

*STATUS: BI-SYNC ACTIVE — 2026-06-20T01:41:09.596Z*
<!-- faf:end -->

# CLAUDE.md - FAF Foundation Site

## Project DNA

Static website for the FAF Foundation at foundation.faf.one - stewards of the Foundational AI-context Format open standard.

## Quick Context

- **Type**: Static HTML site (no build system)
- **Stack**: HTML, CSS, vanilla JavaScript
- **Deployment**: Cloudflare Pages at foundation.faf.one, by the GitHub Action on every merge to main and every Monday 06:00 UTC. It ships only index.html + dot-faf-logo.png; `.github/scripts/fill.mjs` fills the `<!--auto:key-->` spans (downloads, IETF revisions, latest posts, updated date) at build time, and keeps the committed value if a source fails
- **Design System**: canonical FAF-Green (--accent: #00aa55)

## Key Files

- `index.html` - Single-page site with all content
- `project.faf` - AI context file

## Commands

```bash
# Development
open index.html          # Preview locally

# No build required - static site
```

## Design Tokens

```css
--accent: #00aa55        /* canonical FAF-Green */
--accent-hover: #008040  /* canonical FAF-Green dark */
--accent-bright: #00ff88
--bg-primary: #fefcf8
--bg-secondary: #f9f6f1
--dark: #1a1a1a
```

## Content Sections

1. Hero - tagline, IANA + Anthropic MCP badges
2. Latest - newest Release/Milestone posts from faf.one (auto, weekly)
3. Standards Record - IANA x3, IETF drafts, Anthropic #2759, Zenodo papers
4. Who It's For - Developers, AI Agents, Teams
5. Mission
6. Governance - foundation in formation; legal entity when needed
7. Roadmap
8. Milestones - Day N from 8/8/2025, live counter; dots in FAF colours, FAFb rust
9. Where to Go - spec.faf.one, docs.faf.one, context.faf.one, faf.one, faf.one/links
10. Founding Sponsors, Join (Formspree f/xnngaegg)

Anything that changes on its own goes in an auto span, never typed in by hand.

## Related Sites

- faf.one - Main FAF site
- spec.faf.one - Specification
- docs.faf.one - Manual
- context.faf.one - Try it on a repo
- github.com/Wolfe-Jam/faf - Specification repo

## Editing Guidelines

- FAF colours only (orange, cyan, FAF green, black; app key colours such as FAFb rust)
- Keep single-file architecture (no external CSS/JS)
- WIP modal for incomplete links
- Logo hover: green checkmark → orange smiley 🧡
