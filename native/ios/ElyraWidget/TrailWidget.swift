import SwiftUI
import WidgetKit

private struct TrailEntry: TimelineEntry {
    let date: Date
    let snapshot: TrailSnapshot?

    static let sample = TrailEntry(date: Date(), snapshot: TrailSnapshot(
        day: TrailEntry.key(Date()), steps: 0, goal: 5000, detected: false,
        place: "Vallée d’Élyra", next: "Lièvre de rosée", remaining: 90
    ))

    static func key(_ date: Date) -> String {
        let c = Calendar(identifier: .gregorian).dateComponents([.year, .month, .day], from: date)
        return String(format: "%04d-%02d-%02d", c.year ?? 0, c.month ?? 0, c.day ?? 0)
    }
}

private struct TrailProvider: TimelineProvider {
    func placeholder(in context: Context) -> TrailEntry { .sample }

    func getSnapshot(in context: Context, completion: @escaping (TrailEntry) -> Void) {
        completion(context.isPreview ? .sample : TrailEntry(date: Date(), snapshot: TrailSnapshot.current()))
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<TrailEntry>) -> Void) {
        let now = Date()
        let current = TrailEntry(date: now, snapshot: TrailSnapshot.current())
        let tomorrow = Calendar.current.dateInterval(of: .day, for: now)?.end ?? now.addingTimeInterval(86400)
        completion(Timeline(entries: [current], policy: .after(tomorrow)))
    }
}

private struct Dawn: View {
    var body: some View {
        LinearGradient(colors: [Color(red: 0.045, green: 0.11, blue: 0.23),
                                Color(red: 0.14, green: 0.32, blue: 0.46)],
                       startPoint: .bottomLeading, endPoint: .topTrailing)
        .overlay {
            Canvas { context, size in
                let w = size.width, h = size.height
                let gold = Color(red: 1, green: 0.83, blue: 0.52)
                let sun = CGRect(x: w - 61, y: 20, width: 40, height: 40)
                context.fill(Path(ellipseIn: sun.insetBy(dx: -8, dy: -8)), with: .color(gold.opacity(0.14)))
                context.fill(Path(ellipseIn: sun), with: .color(gold))
                func ridge(_ points: [CGPoint], _ color: Color) {
                    var path = Path()
                    path.move(to: CGPoint(x: 0, y: h))
                    path.addLines(points)
                    path.addLine(to: CGPoint(x: w, y: h))
                    path.closeSubpath()
                    context.fill(path, with: .color(color))
                }
                ridge([CGPoint(x: 0, y: h * 0.67), CGPoint(x: w - 67, y: 38),
                       CGPoint(x: w - 40, y: 53), CGPoint(x: w - 17, y: 32), CGPoint(x: w, y: 52)],
                      Color(red: 0.31, green: 0.42, blue: 0.61))
                ridge([CGPoint(x: 0, y: h * 0.7), CGPoint(x: w - 55, y: 58),
                       CGPoint(x: w - 27, y: 74), CGPoint(x: w, y: 50)],
                      Color(red: 0.12, green: 0.36, blue: 0.43))
                ridge([CGPoint(x: 0, y: h * 0.4), CGPoint(x: w * 0.55, y: h * 0.53),
                       CGPoint(x: w, y: h * 0.45)], Color(red: 0.045, green: 0.16, blue: 0.25))
            }
        }
        .overlay {
            LinearGradient(colors: [.black.opacity(0.54), .clear], startPoint: .leading, endPoint: .trailing)
        }
    }
}

private struct TrailView: View {
    let entry: TrailEntry
    @Environment(\.widgetFamily) private var size

    private var face: some View {
        VStack(alignment: .leading, spacing: 3) {
            if let value = entry.snapshot {
                let fresh = value.day == TrailEntry.key(entry.date)
                let date = value.day.dropFirst(5).split(separator: "-").reversed().joined(separator: "/")
                let mode = value.detected ? "Pas détectés" : "Pas en jeu"
                Text("\(date) · \(mode)").font(.caption2.weight(.medium))
                HStack(alignment: .lastTextBaseline, spacing: 4) {
                    Text(value.steps.formatted()).font(.system(.title, design: .rounded).bold())
                    Text("/ \(value.goal.formatted())").font(.caption.weight(.medium))
                }.monospacedDigit()
                Spacer(minLength: 0)
                ProgressView(value: min(Double(value.steps) / Double(value.goal), 1))
                    .tint(Color(red: 0.55, green: 0.95, blue: 0.87))
                Spacer(minLength: 0)
                if size == .systemMedium {
                    Text(value.place).font(.caption2).foregroundStyle(.secondary)
                }
                Text(value.next).font(.subheadline.bold()).lineLimit(2)
                let distance = value.remaining == 0 ? "Disponible" : "Dans \(value.remaining.formatted()) pas"
                Text(fresh ? distance : "Ouvrir pour actualiser").font(.caption)
                    .foregroundStyle(Color(red: 1, green: 0.85, blue: 0.59))
            } else {
                Text("Élyra").font(.title2.bold())
                Spacer()
                Text("Widget de marche").font(.headline)
                Text("Activer dans Aventures").font(.caption).lineLimit(2)
            }
        }
        .lineLimit(1).minimumScaleFactor(0.7)
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
        .privacySensitive()
        .environment(\.locale, Locale(identifier: "fr_FR"))
        .environment(\.colorScheme, .dark)
    }

    @ViewBuilder var body: some View {
        if #available(iOSApplicationExtension 17.0, *) {
            face.containerBackground(for: .widget) { Dawn() }
        } else {
            face.padding().background(Dawn())
        }
    }
}

@main
struct TrailWidget: Widget {
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: TrailSnapshot.kind, provider: TrailProvider()) { entry in
            TrailView(entry: entry)
        }
        .configurationDisplayName("Élyra · Widget de marche")
        .description("Suivez vos pas et la prochaine découverte sur le sentier.")
        .supportedFamilies([.systemSmall, .systemMedium])
    }
}
