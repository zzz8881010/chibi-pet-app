# iOS (work in progress)

This folder is **not buildable yet**. It contains SwiftUI/WidgetKit design
sketches only. The repository does not include an Xcode project, an app
target, a widget extension target, asset catalogs for the sprites, an
`Info.plist`, entitlements, or a working ActivityKit Live Activity.

> 这个目录目前**不能构建**：只有 SwiftUI/WidgetKit 设计草稿，没有 Xcode
> 工程、应用目标、小组件扩展目标、资源目录、Info.plist 或可用的实时活动。

To make it real:

1. Create an Xcode project with a `ChibiPet` app target and a
   `ChibiPetWidget` extension target.
2. Add all sprites to a shared asset catalog (or a shared resource bundle).
3. Add `@main` to a `WidgetBundle`, define the widget entry, and add an
   `ActivityConfiguration` for the Live Activity.
4. Add the required `Info.plist` keys and ActivityKit entitlements, then
   build and test on a device.

iOS cannot float an interactive window over other apps; this project does
not try to fake that with Picture in Picture.
