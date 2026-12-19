# 🐾 Chibi Pet — QQ人桌面宠物

[![CI](https://github.com/zzz8881010/chibi-pet-app/actions/workflows/ci.yml/badge.svg)](https://github.com/zzz8881010/chibi-pet-app/actions/workflows/ci.yml)
[![Deploy web demo](https://github.com/zzz8881010/chibi-pet-app/actions/workflows/pages.yml/badge.svg)](https://github.com/zzz8881010/chibi-pet-app/actions/workflows/pages.yml)

[English](README.md) | 简体中文

一只可爱的 QQ 人桌面宠物，陪你办公：她会溜达、睡觉、被戳有反应、
能聊天、提醒你久坐喝水，专注时安静陪着你。还能导入你自己的
QQ 人图片，她就变成你的角色。

<p align="center">
  <a href="https://zzz8881010.github.io/chibi-pet-app/">
    <img src="assets/screenshot-mobile.png" alt="手机上的 Chibi Pet" width="320">
  </a>
</p>

**在线试玩：** [网页 Demo](https://zzz8881010.github.io/chibi-pet-app/) · [下载安卓 APK](https://github.com/zzz8881010/chibi-pet-app/releases/tag/v0.1.0-alpha) · [所有 Release](https://github.com/zzz8881010/chibi-pet-app/releases)

![表情](assets/contact-sheet.png)

> **项目状态：v0.1 alpha。** 网页核心是主实现，安卓是主要原生目标，
> 桌面端是 Tauri 打包骨架，iOS 目前是未完成的源码草稿。安卓只有一个 App，
> 打开后选择完整模式或悬浮模式；预编译 APK 放在 GitHub Releases，也可以自己从源码构建。
>
> 要交给其他 AI 或贡献者接手，先读 [AI_HANDOFF.md](AI_HANDOFF.md)。

## 各平台能力（实话版）

| 平台 | 能飘在其他应用上面吗 | 方式 |
|---|---|---|
| **安卓 — 一个 App 两种模式** | ✅ 悬浮模式下能 | 启动页选择：**完整模式**用 App 内 WebView 加载完整网页核心（聊天、小游戏、性格、导入）；**悬浮模式**用 `SYSTEM_ALERT_WINDOW` 飘在其他应用上（拖拽/戳/喂食/提醒）。 |
| **Windows / macOS / Linux** | ✅ 能 | Tauri 透明置顶窗口 + 托盘切换鼠标穿透（`desktop/`）；需在自己的系统上打包 |
| **iOS 苹果** | ❌ **不能，系统不允许悬浮窗** | 🚧 **当前不可构建。** `ios/` 只有 SwiftUI/WidgetKit 草稿：没有 Xcode 工程、小组件目标、资源目录，实时活动也未实现。画中画只能飘视频，不能飘可互动的宠物。 |
| **网页演示** | ❌ 只能在页面里 | 打开 `core/index.html` 就能玩 |

## 目录

- `core/` 共享网页核心：宠物舞台、陪伴办公、聊天、小游戏、导入角色。
  这里是唯一的功能来源，直接打开 `core/index.html` 就能试。
- `android/app/` 唯一的安卓 App：`MainActivity` 是模式选择页；`WebActivity`
  用 WebView 打开完整 `core/index.html`，`PetOverlayService` 实现悬浮宠物、
  提醒和通知。带 Gradle Wrapper 和应用图标资源。
- `desktop/` Tauri 2 电脑版外壳，直接加载 `core/`，不会出现网页和桌面功能不同步。
- `ios/` 未完成的 SwiftUI / WidgetKit 源码草稿，不含 Xcode 工程，详见下面的 iOS 说明。
- `assets/sprites/` 8 张表情图（平静待机/开心/害羞/生气/哭哭/打工疲惫/吃蛋糕/睡觉；
  平面 OC QQ 人，简洁波波头加一根侧麻花辫，猫耳奶油连体衣），AI 生成后切片抠图。
- `assets/icon.png` 由待机表情生成的应用图标。

## 怎么装

### 网页
打开 `core/index.html`；加 `?obs=1` 是透明 OBS 角落模式。
仓库自带 Pages 工作流：在 GitHub **Settings → Pages → Source** 选择
**GitHub Actions**，之后 push 到 `main` 就会自动发布在线演示。

### 安卓
需要 JDK 17 + Android SDK 34，手机需 Android 8.0+（minSdk 26），仓库已带
Gradle Wrapper（Gradle 8.7），只有一个可安装 APK：

```bash
cd android
chmod +x gradlew              # Linux/macOS；只有可执行位丢失时才需要
./gradlew assembleDebug        # Windows: gradlew.bat assembleDebug
# APK：app/build/outputs/apk/debug/app-debug.apk
```

打开 **Chibi Pet**，选择模式：

- **完整模式**：全屏 WebView 打开和网页演示相同的页面，聊天、小游戏、性格、
  导入、签到等都在 App 内。
- **悬浮宠物**：首次使用时授权「显示在其他应用上层」，然后启动悬浮宠物。
  可拖动、点戳、长按喂食；通知可以回到设置页，通知里的「让她休息」可直接停掉。
  Android 13 及以上如果希望通知正常显示，请在弹窗里允许通知权限。
- **关闭悬浮宠物**：停止悬浮宠物，不关闭 App。

> 说明：调试 APK 使用 debug 签名，适合测试；预编译 APK 放在 GitHub Releases，
> 不提交进源码仓库。发布 Release 会自动运行 `.github/workflows/release.yml`，编译并
> 上传 `chibi-pet-<tag>-debug.apk`。

### 电脑
需要 Rust + Node，以及 Tauri 在你系统上的依赖：
```bash
cd desktop
npm ci
npm run build
```
外壳直接加载 `../../core`（和网页演示是同一份页面），打开透明置顶窗口，
托盘菜单可以切换鼠标穿透和退出。需在自己的系统上打包，仓库不提供电脑版二进制。

### 苹果
**当前版本不可构建。** `ios/` 里的 Swift 文件只是应用内陪伴、小组件和专注
实时活动的草稿；还需要真正的 Xcode 工程（应用目标 + 小组件扩展 + 共享资源 +
Info.plist / 权限配置）。请不要把这个目录当成可直接安装的应用。iOS 没有悬浮窗。

## 功能（网页核心）

- **Shimeji 式行为**（受 Shimeji 桌宠启发）：平静待机（呼吸+眨眼）、溜达、
  坐下、坐舞台边、爬边挂着、掉下来弹跳压扁、被拖拽时挣扎、随机小动作
  （打哈欠伸懒腰、东张西望、偷吃一口）。
- 戳脸反应、摸头/喂食/陪玩、好感度、关键词特效（谢谢→💗）。
- **聊天**：默认离线规则聊天（记住你的名字）；可选**大模型聊天**，兼容
  OpenAI 接口，API 地址/密钥/模型在设置里填，只存在你浏览器本地
  （localStorage），不写进代码。回复带 `[expr:...]` 标签自动切表情；
  连不上自动退回规则聊天。
- **语音**：可选 TTS 朗读（选声音、语速、音调，系统语音）；麦克风语音
  输入（需浏览器支持）。桌面/安卓后续可接 edge-tts（服务端合成音）与
  Vosk（离线识别），已注明、未打包。
- **Live2D 导入（可选）**：用开源 pixi-live2d-display（MIT）+ PixiJS
  （CDN 加载）加载你自己的 Live2D 模型。Cubism Core 是 Live2D 官方专有
  库，**本项目不打包**：去 Live2D 官网下载 Cubism SDK for Web，在设置里
  选 `live2dcubismcore.min.js`，再选模型文件夹（含 .model3.json 和贴图）。
  不含任何版权模型；加载失败自动回到 QQ 人形象。
- **性格可选**：软萌撒娇 / 元气少女 / 毒舌傲娇 / 温柔姐姐 / 沙雕搞笑，
  影响对话、反应台词和 TTS 音调语速，菜单里随时切换并保存。
- **离线对话更聪明**：大词库、多话题识别（工作/学习/吃喝/代码/天气…）、
  记住最近话题和你的名字/心情/好感度/时间，多轮追问，不重复讲笑话。
- **陪玩小游戏**：追我呀（她满舞台跑、会躲，点中得分，30 秒）、
  躲猫猫（藏在假装的软件窗口后面探头，点窗口找她，冷热提示，5 轮）、
  猜拳、接星星。另有每日签到运势、换装小配件、晴雨雪夜场景、成就徽章。
- 陪伴办公：专注计时（她切打工疲惫图陪你）、久坐喝水提醒、待办小纸条、
  安静模式。导入自己的 QQ 人 · 一键演示 · `?obs=1` 透明模式。

## 安全与隐私

- 网页核心没有统计/埋点和后端。偏好设置、导入的图片、可选大模型配置都存在
  当前来源的 `localStorage` 里；导入图片可能较大，会受浏览器存储配额限制。
- **大模型 API 密钥以明文保存在 `localStorage`。** 请求从页面/WebView 直接发往
  你配置的服务商，因此服务商需要允许浏览器跨域；请使用低权限密钥，不要用
  绑定了大额账单的密钥。
- 你选择的 Cubism Core 文件会作为脚本在当前页面执行，因此它可以访问同一份
  本地存储；请只加载来自 Live2D 官方或你信任来源的文件。
- 桌面版配置了 CSP，允许加载页面本体、你配置的大模型接口和 Live2D CDN 脚本；
  但它仍然是本地 WebView 应用，加载不可信内容前请自行审查。
- 不要提交 `.env`、API 密钥、签名 keystore 或签名密码。

## 测试

```bash
node --test test/logic.test.mjs test/project.test.mjs
```

`logic.test.mjs` 测试网页核心里的聊天/行为纯逻辑；`project.test.mjs` 检查跨平台
打包约束（例如桌面外壳确实加载 `core/`、安卓通知有停止操作）。

## 路线图

- [ ] 预编译安卓 APK 和电脑版发布包
- [ ] 提交桌面端 `Cargo.lock`，并在各系统验证签名构建
- [ ] 角色包格式（表情图+名字+台词打包分享）
- [x] 网页核心：大模型聊天、语音（TTS+语音输入）、Live2D 导入
- [ ] 真正的 iOS Xcode 工程 + 小组件目标 + 实测实时活动
- [ ] 桌面/安卓接 edge-tts、Vosk；安卓原生壳支持 Live2D
- [ ] 安卓悬浮窗接入网页核心的小游戏和性格功能

## 局限

默认聊天是规则式的；大模型聊天需要你自己的 API 密钥，且服务商要允许
浏览器跨域。Live2D 需要联网加载 CDN 库、你自己的 Cubism Core 和模型，
是尽力而为的实现，未对所有模型实测。语音输入看浏览器支持。导入图片
抠图是简单去白底。安卓/电脑/苹果版需要各自工具链打包，预编译包不提交进
仓库，见 Releases。桌面外壳和安卓完整模式加载的是完整网页核心；安卓悬浮模式
目前只有表情宠物和本地互动；iOS 目录还在制作中。安卓完整模式是 WebView：
`SpeechRecognition`、Live2D 文件夹选择等浏览器 API 在手机上可能不可用或表现
不同。角色图为 AI 生成。

## 致谢

行为设计受 Shimeji 桌宠启发；AI 陪伴方向受 Project AIRI 启发。Live2D
渲染用 pixi-live2d-display（MIT）与 PixiJS（MIT），仅在你开启 Live2D
时从 CDN 加载。Live2D、Cubism 是 Live2D Inc. 的商标；本项目不分发
Cubism Core。

## 许可

MIT，见 [LICENSE](LICENSE)。

如果她能让你的一天轻松一点，欢迎送一个 ⭐ 支持一下。🐾
