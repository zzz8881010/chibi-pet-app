# 🐾 Chibi Pet — a chibi desktop pet

[![CI](https://github.com/zzz8881010/chibi-pet-app/actions/workflows/ci.yml/badge.svg)](https://github.com/zzz8881010/chibi-pet-app/actions/workflows/ci.yml)
[![Deploy web demo](https://github.com/zzz8881010/chibi-pet-app/actions/workflows/pages.yml/badge.svg)](https://github.com/zzz8881010/chibi-pet-app/actions/workflows/pages.yml)

English | [简体中文](README.zh-CN.md)

A cute chibi desktop pet that keeps you company while you work:
she wanders, sleeps, reacts to pokes, chats, reminds you to stretch and
drink water, and quietly accompanies your focus sessions. Import your own
chibi image and she becomes your character.

<p align="center">
  <a href="https://zzz8881010.github.io/chibi-pet-app/">
    <img src="assets/screenshot-mobile.png" alt="Chibi Pet running on a phone" width="320">
  </a>
</p>

**Try it now:** [Live web demo](https://zzz8881010.github.io/chibi-pet-app/) · [Download Android APK](https://github.com/zzz8881010/chibi-pet-app/releases/tag/v0.1.0-alpha) · [All releases](https://github.com/zzz8881010/chibi-pet-app/releases)

![expressions](assets/contact-sheet.png)

> **Status: v0.1 alpha.** The browser core is the reference implementation;
> Android is the main native target, desktop is a Tauri packaging skeleton,
> and iOS is currently an unfinished source sketch. Android is one app with
> two modes: full in-app companion and floating overlay. Prebuilt APKs live in
> GitHub Releases; otherwise build from source.
>
> Picking this up with another AI or contributor? Start with
> [AI_HANDOFF.md](AI_HANDOFF.md).

## Platform capability matrix (honest)

| Platform | Floats over other apps? | How |
|---|---|---|
| **Android — one app, two modes** | ✅ In floating mode | Start screen offers **full mode** (in-app WebView with the complete web core: chat, games, personalities, import) or **floating mode** (`SYSTEM_ALERT_WINDOW` sprite pet with drag/poke/feed/reminders). |
| **Windows / macOS / Linux** | ✅ Yes | Tauri transparent always-on-top window + tray click-through toggle (`desktop/`); build it on your OS |
| **iOS** | ❌ **No — iOS forbids overlays** | 🚧 **Not currently buildable.** The `ios/` folder contains SwiftUI/WidgetKit sketches only: there is no Xcode project, widget target, asset catalog, or working Live Activity yet. PiP can float a *video*, not an interactive pet. |
| **Web demo** | ❌ Page only | Open `core/index.html` in any browser; she lives inside the page. |

## Layout

- `core/` — shared web core (pet stage, work-companion mode, chat, games,
  import). This is the single source of truth; open `core/index.html` to try
  instantly.
- `android/app/` — the single Android app. `MainActivity` is a mode chooser:
  `WebActivity` opens the complete `core/index.html` in a WebView, while
  `PetOverlayService` implements the floating pet, reminders and notification.
  Includes a Gradle wrapper and launcher resources.
- `desktop/` — Tauri 2 wrapper. It loads `core/` directly, so the web and
  desktop builds cannot drift apart.
- `ios/` — unfinished SwiftUI and WidgetKit source sketches. No Xcode
  project is included; see the iOS note below.
- `assets/sprites/` — 8 expression sprites (idle/happy/shy/angry/crying/tired/eating/sleeping;
  flat OC chibi, simple bob + one side braid, cat-ear cream onesie), sliced
  from an AI-generated expression sheet with the white background removed.
- `assets/icon.png` — app icon derived from the idle sprite.

## Build & run

### Web demo
Open `core/index.html`. Add `?obs=1` for transparent OBS-corner mode.
The included Pages workflow publishes `core/` as a live demo when you enable
**Settings → Pages → Source: GitHub Actions** and push to `main`.

### Android
Requires JDK 17 + Android SDK 34 and Android 8.0+ (minSdk 26). The Gradle
wrapper (Gradle 8.7) is included, and there is one installable APK:

```bash
cd android
chmod +x gradlew              # Linux/macOS, only if the executable bit was lost
./gradlew assembleDebug        # Windows: gradlew.bat assembleDebug
# APK: app/build/outputs/apk/debug/app-debug.apk
```

Open **Chibi Pet**, then choose a mode:

- **完整模式** — opens the same page as the web demo in a full-screen WebView,
  so chat, mini-games, personalities, import, check-in and the rest are
  available in-app.
- **悬浮宠物** — requests *Display over other apps* on first use, then starts
  the floating sprite pet. Drag her, tap to poke, long-press to feed; the
  notification can bring settings back or stop the pet via “让她休息”.
  On Android 13+, allow notifications when prompted if you want that
  notification to stay visible.
- **关闭悬浮宠物** — stops the floating service without closing the app.

> Debug APKs are debug-signed for testing. Prebuilt APKs belong in GitHub
> Releases; they are not committed to the source tree. Publishing a Release
> runs `.github/workflows/release.yml`, which builds and attaches
> `chibi-pet-<tag>-debug.apk` automatically.

### Desktop (Windows/macOS/Linux)
Requires Rust + Node plus the platform dependencies for Tauri.
```bash
cd desktop
npm ci
npm run build
```
The wrapper serves `../../core` (the same page as the web demo), opens a
transparent always-on-top window, and adds a tray menu to toggle
click-through and quit. Build it on your OS; no desktop binary is shipped.

### iOS
**Not buildable in this revision.** The Swift files in `ios/` are design
sketches for an in-app companion, widget, and focus Live Activity. A real
Xcode project (app target + widget extension + shared assets + Info.plist /
entitlements) still needs to be created. Do not treat this folder as an
installable app yet. No overlay is possible on iOS.

## Features (web core)

- **Shimeji-style behavior** (inspired by Shimeji): calm idle with breathing
  and blink overlay, wander, sit, sit at stage edges, climb the edge and
  hang there, fall with squash-and-bounce, struggle while dragged, random
  idle actions (yawn/stretch, look around, sneak a snack).
- Poke reactions, head-pat/feed/play, affection meter, keyword effects.
- **5 selectable personalities** (soft/clingy, genki, tsundere, gentle
  big-sister, goofy) affecting dialogue, reaction lines and TTS pitch/rate.
- **Smarter offline chat**: large reply library, topic detection
  (work/study/food/code/weather…), memory of recent topics, your name,
  mood, affection tier and time of day, multi-turn follow-ups, no-repeat jokes.
- **Mini-games**: Chase Me (she dashes around and dodges; tap to catch,
  30s), Hide-and-Seek (she hides behind fake app windows and peeks out;
  tap windows to find her, hot/cold hints, 5 rounds), Rock-Paper-Scissors,
  Catch the Stars. Plus daily check-in fortune, dress-up accessories,
  sunny/rain/snow/night scenes and achievement badges.
- **Chat**: offline rule-based chat (remembers your name) by default;
  optional **LLM chat** via any OpenAI-compatible API — base URL / key /
  model are entered in settings and stored only in your browser
  (`localStorage`), never in code. Replies start with an `[expr:...]` tag
  that switches her expression. Falls back to rule chat on error.
- **Voice**: optional TTS with voice picker, rate and pitch
  (`speechSynthesis`); microphone speech input where the browser supports
  `SpeechRecognition`. Desktop/Android can later use edge-tts (server-side
  neural TTS) and Vosk (offline recognition) — documented, not bundled.
- **Live2D import (optional)**: load your own Live2D model with the
  open-source [pixi-live2d-display](https://github.com/guansss/pixi-live2d-display)
  (MIT) + PixiJS from CDN. Cubism Core is proprietary Live2D Inc. software
  and is **not bundled**: download the Cubism SDK for Web from Live2D's
  official site, select `live2dcubismcore.min.js` in settings, then pick
  your model folder (`.model3.json` + textures). No copyrighted models are
  included; on any failure it falls back to the chibi sprites.
- Work companion: focus timer (she switches to the tired/work sprite),
  stretch/water reminders, todo notes, quiet mode.
- Import your own chibi image (simple white-key) · one-click demo · `?obs=1`.

## Security & privacy

- The web core has no analytics and no backend. Preferences, imported images,
  and the optional LLM configuration live in the current origin's
  `localStorage`; importing an image can be large and is subject to the
  browser storage quota.
- **The LLM API key is stored unencrypted in `localStorage`.** Requests go
  directly from the page/WebView to the provider you configure, so the
  provider must allow browser CORS. Use a low-privilege key, not a key with
  billing-wide access.
- The user-selected Cubism Core file is executed as a script in the page and
  therefore has access to the same local storage. Only load files from
  Live2D or sources you trust.
- The desktop build sets a CSP that allows the bundled page, the configured
  LLM endpoints, and the Live2D CDN scripts. It is still a local WebView app:
  review changes before loading untrusted content.
- Do not commit `.env` files, API keys, keystores, or signing passwords.

## Tests

```bash
node --test test/logic.test.mjs test/project.test.mjs
```

`logic.test.mjs` exercises the pure chat/behavior logic embedded in the web
core. `project.test.mjs` checks cross-platform packaging invariants (for
example, that the desktop wrapper really loads `core/` and that the Android
notification exposes a stop action).

## Roadmap

- [ ] Prebuilt Android APK releases + signed desktop builds
- [ ] Commit the desktop `Cargo.lock` and verify signed builds on each OS
- [ ] Sprite-pack format (share characters as a zip: sprites + name + lines)
- [x] Optional LLM chat; voice (TTS + speech input) in web core
- [x] Live2D model import in web core (user-supplied Cubism Core + model)
- [ ] Real iOS Xcode project + widget target + tested Live Activity
- [ ] edge-tts / Vosk in desktop & Android builds; Live2D in native Android shell
- [ ] Expose the web games/personality features inside the Android overlay

## Limitations

Default chat is rule-based; LLM chat needs your own API key and a provider
that allows browser CORS. Live2D needs internet (CDN libs), your own Cubism
Core file and model, and is best-effort (untested against every model).
Speech input depends on browser support. Background removal for imported
images is a simple white key. Android/desktop/iOS builds need their
toolchains (above), and prebuilt packages are not committed to the repo (see
Releases). The desktop wrapper and the Android full mode load the full web
core; the Android floating mode currently implements the sprite pet and its
local interactions only, and the iOS folder is work in progress. The Android
full mode is a WebView: browser-only APIs such as `SpeechRecognition` and
directory picking for Live2D models may be unavailable or behave differently
on a phone. Character art is AI-generated for this project.

## Credits

Behavior design inspired by Shimeji desktop pets; AI-companion direction
inspired by Project AIRI. Live2D rendering via pixi-live2d-display (MIT)
and PixiJS (MIT), loaded from CDN only when you enable Live2D. Live2D and
Cubism are trademarks of Live2D Inc.; Cubism Core is not distributed here.

## License

MIT — see [LICENSE](LICENSE).

If she makes your day a little nicer, a ⭐ on GitHub is appreciated. 🐾
