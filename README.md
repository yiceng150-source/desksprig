# DeskSprig (电脑百宝箱)

**Nine productivity and diagnostics utilities in your macOS menu bar, plus six standalone Mac companion tools — with an interactive bilingual web demo and local rule-based troubleshooting benchmark.**

- **Live Interactive Demo (English):** https://yiceng150-source.github.io/desksprig/?lang=en
- **在线交互演示（中文）:** https://yiceng150-source.github.io/desksprig/?lang=zh

---

## What DeskSprig Includes

DeskSprig brings nine daily macOS utilities into a single menu-bar launcher (macOS 14+, currently in private testing):

1. **System Load & Thermal Check** — inspect CPU spikes, memory pressure, and hot background processes.
2. **Network + AI Connectivity Dual Check** — separate local Wi-Fi/routing slowdowns from upstream AI timeouts.
3. **AI Proxy / Route Watch** — verify whether AI endpoints are reachable without disturbing local apps.
4. **One-Click Finder / Chat Window Tidy** — close or tuck away cluttered windows on demand.
5. **Bilingual Lecture Recorder**, **Exam Conflict Stopper**, and **Quick Daily Review Note**.

### Six Independent Companion Tools (Interactive Demos Included)

| Tool | What it does |
| --- | --- |
| **Voice Rescue (`语音防丢黑匣子`)** | Recover dropped dictation text and audio clips locally |
| **3-Pane AI Tiling (`AI 三窗分屏`)** | Arrange three overlapping AI workspace windows with one click |
| **Chat File Finder (`聊天文件快搜`)** | Search local chat attachments cleanly by filename and source |
| **AI Focus (`AI 专注`)** | Automatically tuck away distracting windows during focus blocks |
| **Quick Capture (`AI 秒拍热键`)** | Keyboard-driven local photo/video capture and instant playback |
| **LightLoad (`轻负荷`)** | Monitor sustained CPU/memory load trends with cooldown alerts |

---

## Planned Grok Integration & Evaluation Roadmap

The web demo ships a deterministic 27-case troubleshooting engine (`src/demo.js`) across three symptom dimensions: **Mac performance**, **general web browsing**, and **AI service reachability** (each supporting `Unknown` / untested states plus follow-up feedback).

Next milestone:
- Benchmark **Grok API** responses against the 27 local rule-based cases (`src/demo.js`) and LightLoad CPU timeline samples (`src/readings.json`).
- Verify whether Grok explains **what evidence is still missing** before guessing a cause and recommends one minimal disambiguation step.
- Build an opt-in diagnostic assistant in DeskSprig powered by Grok for real-world macOS/network/AI slowdown triage.

---

## Repository Structure

```text
src/
  pages/index.astro      # Bilingual landing page, FAQ, and troubleshooting UI
  components/            # Astro UI components (Hero, Toolbox, Projects, Pair)
  demo.js                # 27-combination local diagnostic decision logic
  projects.js            # Interactive simulations for the 6 standalone tools
  readings.json          # Sample CPU/load timeline data for LightLoad replay
  style.css              # Responsive stylesheet
docs/
  index.html             # Pre-built self-contained single-file site for GitHub Pages
```

## Local Development

```bash
npm install
npm run dev
npm run build
```

## Credits & Licenses

- Built with [Astro](https://astro.build/).
- Includes third-party attributions in `LICENSE-AstroWind.txt` and `src/assets/OFL-DM-Sans.txt`.
