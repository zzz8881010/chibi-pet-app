import {test} from "node:test";
import assert from "node:assert/strict";
import {existsSync, readFileSync, readdirSync, statSync} from "node:fs";
import {fileURLToPath} from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = rel => readFileSync(path.join(root, rel), "utf8");

test("desktop wrapper loads the shared web core, not a stale copy", () => {
  const conf = JSON.parse(read("desktop/src-tauri/tauri.conf.json"));
  const dist = path.resolve(root, "desktop/src-tauri", conf.build.frontendDist);
  assert.equal(dist, path.resolve(root, "core"));
  assert.ok(existsSync(path.join(dist, "index.html")));
  assert.equal(existsSync(path.join(root, "desktop/src/index.html")), false,
    "desktop/src/index.html must not come back as a second, divergent frontend");
  assert.notEqual(conf.app.security.csp, null, "desktop should not ship with CSP disabled");
  assert.ok(Array.isArray(conf.bundle.icon) && conf.bundle.icon.length > 0);
  for (const icon of conf.bundle.icon) {
    assert.ok(existsSync(path.join(root, "desktop/src-tauri", icon)), icon);
  }
  const mainRs = read("desktop/src-tauri/src/main.rs");
  assert.match(mainRs, /TrayIconBuilder::new\(\)[\s\S]*?\.icon\(app\.default_window_icon\(\)\.unwrap\(\)\.clone\(\)\)/,
    "the tray must ask for the bundled app icon explicitly");
});

test("Android and iOS sprite copies match the canonical source sprites", () => {
  const names = readdirSync(path.join(root, "assets/sprites")).filter(n => n.endsWith(".png")).sort();
  assert.equal(names.length, 8);
  for (const name of names) {
    const canonical = readFileSync(path.join(root, "assets/sprites", name));
    assert.deepEqual(readFileSync(path.join(root, "android/app/src/main/assets/sprites", name)), canonical);
    assert.deepEqual(readFileSync(path.join(root, "ios/ChibiPet", name)), canonical);
  }
  assert.equal(existsSync(path.join(root, "core/assets")), false,
    "unused core/assets copy should stay removed");
});

test("Android build is reproducible and has a launcher icon", () => {
  const manifest = read("android/app/src/main/AndroidManifest.xml");
  assert.match(manifest, /android:icon="@mipmap\/ic_launcher"/);
  assert.match(manifest, /android:roundIcon="@mipmap\/ic_launcher_round"/);
  for (const rel of [
    "android/gradlew",
    "android/gradlew.bat",
    "android/gradle/wrapper/gradle-wrapper.jar",
    "android/gradle/wrapper/gradle-wrapper.properties"
  ]) {
    assert.ok(existsSync(path.join(root, rel)), rel);
  }
  assert.ok(statSync(path.join(root, "android/gradle/wrapper/gradle-wrapper.jar")).size > 10000);
  const props = read("android/gradle/wrapper/gradle-wrapper.properties");
  assert.match(props, /distributionSha256Sum=[0-9a-f]{64}/);
  assert.match(props, /gradle-8\.7-bin\.zip/);
  for (const density of ["mdpi", "hdpi", "xhdpi", "xxhdpi", "xxxhdpi"]) {
    assert.ok(existsSync(path.join(root, `android/app/src/main/res/mipmap-${density}/ic_launcher.png`)));
    assert.ok(existsSync(path.join(root, `android/app/src/main/res/mipmap-${density}/ic_launcher_foreground.png`)));
  }
  assert.ok(existsSync(path.join(root, "android/app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml")));
});

test("single Android app contains both full and floating modes", () => {
  const settings = read("android/settings.gradle");
  assert.match(settings, /include ":app"/);
  assert.doesNotMatch(settings, /:webapp/);
  assert.equal(existsSync(path.join(root, "android/webapp")), false,
    "there should be only one installable Android app");

  const appGradle = read("android/app/build.gradle");
  assert.match(appGradle, /assets\.srcDirs \+= \[rootProject\.file\("\.\.\/core"\)\]/);
  assert.match(appGradle, /androidx\.webkit:webkit/);

  const manifest = read("android/app/src/main/AndroidManifest.xml");
  assert.match(manifest, /android\.permission\.INTERNET/);
  assert.match(manifest, /android:name="\.MainActivity"/);
  assert.match(manifest, /android:name="\.WebActivity"/);
  assert.match(manifest, /PetOverlayService/);
  assert.match(manifest, /android:label="Chibi Pet"/);

  const main = read("android/app/src/main/java/com/chibipet/MainActivity.kt");
  assert.match(main, /进入完整模式/);
  assert.match(main, /开启悬浮宠物/);
  assert.match(main, /关闭悬浮宠物/);
  assert.match(main, /WebActivity::class\.java/);
  assert.match(main, /PetOverlayService::class\.java/);

  const web = read("android/app/src/main/java/com/chibipet/WebActivity.kt");
  assert.match(web, /WebViewAssetLoader/);
  assert.match(web, /appassets\.androidplatform\.net\/assets\/index\.html/);
  assert.match(web, /domStorageEnabled = true/);
  assert.match(web, /onShowFileChooser/);
  assert.ok(existsSync(path.join(root, "core/index.html")));
});

test("GitHub Pages workflow publishes the self-contained web demo", () => {
  const workflow = read(".github/workflows/pages.yml");
  assert.match(workflow, /actions\/deploy-pages@v4/);
  assert.match(workflow, /path: core/);
});

test("release workflow and AI handoff are present", () => {
  const release = read(".github/workflows/release.yml");
  assert.match(release, /release:/);
  assert.match(release, /workflow_dispatch/);
  assert.match(release, /:app:assembleDebug/);
  assert.match(release, /softprops\/action-gh-release@v2/);
  assert.ok(existsSync(path.join(root, "AI_HANDOFF.md")));
  assert.match(read("README.md"), /AI_HANDOFF\.md/);
  assert.match(read("README.zh-CN.md"), /AI_HANDOFF\.md/);
  assert.match(read("AI_HANDOFF.md"), /one installable Android APK/i);
  assert.match(read("AI_HANDOFF.md"), /Cargo\.lock is missing/i);
});

test("Android notification has a content intent, a stop action and a permission request", () => {
  const service = read("android/app/src/main/java/com/chibipet/PetOverlayService.kt");
  const activity = read("android/app/src/main/java/com/chibipet/MainActivity.kt");
  assert.match(service, /ACTION_STOP/);
  assert.match(service, /onStartCommand/);
  assert.match(service, /setContentIntent\(openApp\)/);
  assert.match(service, /addAction\(/);
  assert.match(service, /setOngoing\(true\)/);
  assert.match(service, /R\.drawable\.ic_stat_paw/);
  assert.match(service, /PendingIntent\.getService/);
  assert.match(activity, /POST_NOTIFICATIONS/);
  assert.match(activity, /requestPermissions\(arrayOf\(Manifest\.permission\.POST_NOTIFICATIONS\)/);
  assert.ok(existsSync(path.join(root, "android/app/src/main/res/drawable/ic_stat_paw.xml")));
});

test("README capability claims stay honest about unfinished platforms", () => {
  const en = read("README.md");
  const zh = read("README.zh-CN.md");
  assert.match(en, /Not currently buildable/i);
  assert.match(en, /iOS.*unfinished source sketch|unfinished SwiftUI and WidgetKit source sketches/is);
  assert.match(en, /no Xcode project/i);
  assert.match(zh, /当前不可构建/);
  assert.match(zh, /没有 Xcode 工程/);
  assert.match(en, /npm ci/);
  assert.match(zh, /npm ci/);
  assert.match(en, /gradlew assembleDebug/);
  assert.match(zh, /gradlew assembleDebug/);
});

test("desktop lockfile is committed for npm ci", () => {
  const lock = JSON.parse(read("desktop/package-lock.json"));
  assert.equal(lock.lockfileVersion, 3);
  assert.ok(lock.packages["node_modules/@tauri-apps/cli"]);
});
