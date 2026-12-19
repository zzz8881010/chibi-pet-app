import SwiftUI

// Chibi Pet for iOS — honest platform note:
// iOS does NOT allow floating overlays over other apps (no SYSTEM_ALERT_WINDOW
// equivalent). So the iOS version is: in-app companion + Home Screen widget +
// Live Activity / Dynamic Island status. A PiP video window can float, but it
// can only show video playback, not an interactive pet — see README.
@main
struct ChibiPetApp: App {
    var body: some Scene { WindowGroup { ContentView() } }
}

struct ContentView: View {
    @State private var expr = "idle"
    @State private var bubble = "你好呀，我来陪你啦～"
    @State private var pokes = 0
    @State private var offset = CGSize.zero
    @State private var focusMinutes = 25
    @State private var focusing = false

    var body: some View {
        ZStack {
            LinearGradient(colors: [.pink.opacity(0.15), .blue.opacity(0.15)],
                           startPoint: .top, endPoint: .bottom).ignoresSafeArea()
            VStack(spacing: 16) {
                Text(bubble).padding(10)
                    .background(.white.opacity(0.9)).cornerRadius(16)
                Image(expr).resizable().scaledToFit().frame(height: 320)
                    .offset(offset)
                    .gesture(DragGesture().onChanged { offset = $0.translation }
                        .onEnded { _ in withAnimation(.spring()) { offset = .zero } })
                    .onTapGesture {
                        pokes += 1
                        if pokes >= 4 { expr = "angry"; bubble = "别戳啦！"; pokes = 0 }
                        else { expr = "shy"; bubble = ["呀！", "嘿嘿，好痒", "被你发现啦"][pokes % 3] }
                    }
                HStack {
                    Button("摸头") { expr = "shy"; bubble = "摸摸头最舒服啦～" }
                    Button("喂食") { expr = "eating"; bubble = "啊呜，好吃！" }
                    Button("睡觉") { expr = "sleeping"; bubble = "晚安，我眯一会儿…" }
                }
                HStack {
                    Text("专注陪伴 \(focusMinutes) 分钟")
                    Button(focusing ? "暂停" : "开始专注") {
                        focusing.toggle()
                        bubble = focusing ? "好，我安静陪你专注 💪" : "休息一下吧～"
                        expr = focusing ? "tired" : "idle"
                        // Live Activity start/update would go here (ActivityKit).
                    }
                }
                Text("小组件和灵动岛会显示她的状态；想让她飘在其他应用上面，iOS 系统不允许，请用安卓/电脑版。")
                    .font(.footnote).foregroundStyle(.secondary)
                    .multilineTextAlignment(.center).padding(.horizontal)
            }
        }
    }
}
