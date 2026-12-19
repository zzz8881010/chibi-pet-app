# AI / Contributor Handoff

Last updated: 2026-12-19

This file is the fastest way for another AI or developer to continue the
project without re-discovering the current state.

## Current state in one sentence

Chibi Pet is a **web-first** companion project with a self-contained
`core/index.html`, a **single Android app with two modes**, a desktop Tauri
wrapper, and an unfinished iOS source sketch. The unified Android APK has been
built locally and is debug-signed; it has **not** been launched on a real
device in the current environment.

## What is already done

- `core/index.html` is the single source of truth for the web features:
  stage, chat, personalities, mini-games, check-in, dress-up, focus timer,
  reminders, import, LLM/TTS and optional Live2D.
- Android is **one module, one APK**:
  - `MainActivity` is a mode chooser: “进入完整模式” / “开启悬浮宠物” / “关闭悬浮宠物”.
  - `WebActivity` opens the bundled `core/index.html` in a WebView using
    `WebViewAssetLoader` and a local HTTPS origin.
  - `PetOverlayService` provides the floating sprite pet.
- The desktop wrapper points at `core/`; there is no duplicated desktop
  frontend.
- GitHub Pages workflow publishes `core/` from `main`.
- GitHub Release workflow builds and attaches a debug APK.
- 21 tests pass (12 logic tests + 9 packaging/README tests).
- The current unified APK was verified for signature, package metadata, and
  bundled web-core bytes.

## Android test artifact

The current local test build (not committed; `.gitignore` excludes `*.apk`) is
`chibi-pet-debug.apk`, version `0.1.0`, debug-signed, 4.5 MB,
SHA-256 `c32b7e62445ca93aa906cd29f553161fc1ef758972b58e5785893e2c80e0275d`.
If this file came inside the AI handoff bundle, the APK is at the bundle root.
If you only received the GitHub source zip, rebuild it with the Android
commands below.

## Files that matter

| Path | Purpose |
|---|---|
| `core/index.html` | All web features. Sprites are embedded as data URIs. |
| `android/app/src/main/java/com/chibipet/MainActivity.kt` | Mode chooser. |
| `android/app/src/main/java/com/chibipet/WebActivity.kt` | Full-mode WebView. |
| `android/app/src/main/java/com/chibipet/PetOverlayService.kt` | Floating pet. |
| `android/app/build.gradle` | Adds `../core` as Android assets; WebKit dependency. |
| `desktop/src-tauri/tauri.conf.json` | Tauri loads `../../core`; CSP and icons live here. |
| `test/logic.test.mjs` | Pure logic tests extracted from the HTML. |
| `test/project.test.mjs` | Packaging/documentation invariants. |
| `.github/workflows/ci.yml` | Runs tests on push/PR. |
| `.github/workflows/pages.yml` | Deploys the web demo to Pages. |
| `.github/workflows/release.yml` | Builds debug APK on published releases. |

## Build commands

```bash
# Node tests (Node 18+)
node --test test/logic.test.mjs test/project.test.mjs

# Android — JDK 17 + Android SDK 34, Android 8.0+ phone
cd android
./gradlew assembleDebug        # Windows: gradlew.bat assembleDebug
# output: app/build/outputs/apk/debug/app-debug.apk

# Desktop — Rust + Node
cd desktop
npm ci
npm run build

# Web
open core/index.html          # ?obs=1 for transparent OBS-corner mode
```

## Hard constraints / do not regress

- **Keep one installable Android APK.** The user explicitly asked for one app
  with a mode chooser. Do not reintroduce a separate `android/webapp` module or
  two APKs.
- **Do not copy `core/index.html` into the Android tree.** Android assets point
  at `core/`; the Tauri config points at `core/` too.
- Top-level `assets/sprites/` is the canonical sprite set. Android and iOS
  copies must match it (the tests compare bytes). Do not reintroduce
  `core/assets`.
- `logic.test.mjs` extracts the pure JS from the HTML by splitting on
  `<script>` and `/* ---- stage ---- */`; keep those markers unless you update
  the test.
- Keep the platform matrix honest: iOS is WIP and not buildable; Android
  floating mode is sprite-only while full mode contains the complete web core.
- Secrets/API keys must never be committed. The LLM key is stored locally in
  `localStorage`; CORS still applies.
- `README.md` and `README.zh-CN.md` should stay in sync.

## Known gaps / recommended next work

1. **Cargo.lock is missing.** Generate it on a Rust machine and commit
   `desktop/src-tauri/Cargo.lock`; this was not possible in the build
   environment.
2. **Release signing.** The APK and release workflow currently use debug
   signing. A stable release keystore is needed if future APKs should
   overwrite-install cleanly. Keep the keystore and passwords out of the repo.
3. **Real-device test.** The unified APK was statically verified, not launched
   on an Android device. Test both modes, especially WebView file import,
   TTS/speech, and Live2D behavior.
4. **iOS is still unfinished.** No Xcode project, widget target, asset catalog,
   Info.plist, entitlements, or working Live Activity. See `ios/README.md`.
5. **GitHub presentation for stars.** Add a real phone screenshot/GIF and put
   the Pages demo link near the top of README once Pages is enabled.
6. **Optional:** move the Android release workflow to signed release builds,
   add a dependency/update story, and wire edge-tts/Vosk.

## GitHub publish checklist

1. Push the repository to GitHub on `main`.
2. Enable **Settings → Pages → Source: GitHub Actions**.
3. Create a Release (for example `v0.1.0-alpha`). The release workflow builds
   and attaches `chibi-pet-<tag>-debug.apk`; a local APK can also be attached
   manually.
4. For a local build/update, bump `versionCode` in
   `android/app/build.gradle` before building.

## Environment-specific note

On Windows the current build required redirecting both Gradle and Android
preferences into a writable workspace because `C:\Users\lenovo\.android` was
not writable in the build sandbox. That is an environment issue, not a repo
design requirement. A normal machine with Android Studio or a CI runner should
not need those overrides.

## Suggested prompt for the next AI

> Read `AI_HANDOFF.md`, `README.zh-CN.md`, and `test/project.test.mjs` first.
> This is the Chibi Pet project. It must remain one Android APK with a mode
> chooser (full WebView mode + floating overlay mode). `core/index.html` is the
> only frontend source; Android and Tauri load it directly. Run the tests after
> changes. Do not overclaim iOS support. Continue from the known gaps above,
> and ask before changing the product scope or architecture.
