import Foundation

/// A dated, opt-in copy of the card. The widget never accesses HealthKit.
struct TrailSnapshot: Codable {
    static let kind = "ElyraTrail"
    let day: String
    let steps, goal: Int
    let detected: Bool
    let place, next: String
    let remaining: Int

    private static var file: URL? {
        let group = FileManager.default.containerURL(forSecurityApplicationGroupIdentifier: "group.fr.elyra.grandpas")
        return group?.appendingPathComponent("elyra-trail.json")
    }

    static func publish(_ body: [String: Any]) -> Bool {
        guard let file else { return false }
        do {
            if body["clear"] as? Bool == true {
                guard FileManager.default.fileExists(atPath: file.path) else { return false }
                try FileManager.default.removeItem(at: file)
            } else {
                guard body.count == 7 else { return false }
                let data = try JSONSerialization.data(withJSONObject: body)
                guard data.count <= 1024 else { return false }
                let snapshot = try JSONDecoder().decode(Self.self, from: data)
                guard snapshot.steps >= 0, snapshot.remaining >= 0, (100...50000).contains(snapshot.goal),
                      snapshot.day.range(of: "^[0-9]{4}-[0-9]{2}-[0-9]{2}$", options: .regularExpression) != nil
                else { return false }
                try JSONEncoder().encode(snapshot).write(to: file, options: [
                    .atomic, .completeFileProtectionUntilFirstUserAuthentication
                ])
                var location = file
                var attributes = URLResourceValues()
                attributes.isExcludedFromBackup = true
                try? location.setResourceValues(attributes)
            }
            return true
        } catch { return false }
    }

    static func current() -> Self? {
        guard let file, let data = try? Data(contentsOf: file) else { return nil }
        return try? JSONDecoder().decode(Self.self, from: data)
    }
}
