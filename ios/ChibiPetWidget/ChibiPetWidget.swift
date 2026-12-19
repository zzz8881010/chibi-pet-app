import WidgetKit
import SwiftUI
import ActivityKit

// Home Screen widget: pet + a time-aware line. Refreshes hourly.
struct PetEntry: TimelineEntry { let date: Date; let line: String; let expr: String }

struct PetProvider: TimelineProvider {
    func placeholder(in context: Context) -> PetEntry { entry() }
    func getSnapshot(in context: Context, completion: @escaping (PetEntry) -> Void) { completion(entry()) }
    func getTimeline(in context: Context, completion: @escaping (Timeline<PetEntry>) -> Void) {
        let next = Calendar.current.date(byAdding: .hour, value: 1, to: Date())!
        completion(Timeline(entries: [entry()], policy: .after(next)))
    }
    private func entry() -> PetEntry {
        let h = Calendar.current.component(.hour, from: Date())
        switch h {
        case 6..<9: return PetEntry(date: Date(), line: "早上好！新的一天加油", expr: "happy")
        case 9..<18: return PetEntry(date: Date(), line: "我陪你干活，记得喝水", expr: "tired")
        case 18..<22: return PetEntry(date: Date(), line: "晚上好，今天辛苦啦", expr: "shy")
        default: return PetEntry(date: Date(), line: "夜深了，早点休息哦", expr: "sleeping")
        }
    }
}

struct PetWidgetView: View {
    var entry: PetEntry
    var body: some View {
        VStack { Image(entry.expr).resizable().scaledToFit()
            Text(entry.line).font(.caption).multilineTextAlignment(.center) }
    }
}

struct ChibiPetWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: "ChibiPetWidget", provider: PetProvider()) { PetWidgetView(entry: $0) }
            .configurationDisplayName("Chibi Pet")
            .description("她在主屏幕陪你")
            .supportedFamilies([.systemSmall, .systemMedium])
    }
}

// Live Activity / Dynamic Island: focus-companion status (not an overlay).
struct FocusAttributes: ActivityAttributes {
    public struct ContentState: Codable, Hashable { var minutesLeft: Int; var line: String }
    var petName: String
}
