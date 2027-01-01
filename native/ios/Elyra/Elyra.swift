import UIKit
import SwiftUI
import HealthKit
import WebKit
import WidgetKit

@main
struct ElyraApp: App {
    var body: some Scene {
        WindowGroup {
            GameView().ignoresSafeArea().preferredColorScheme(.dark)
        }
    }
}

private struct GameView: UIViewRepresentable {
    func makeCoordinator() -> Coordinator { Coordinator() }

    func makeUIView(context: Context) -> WKWebView {
        let config = WKWebViewConfiguration()
        let bridge = context.coordinator
        config.userContentController.add(bridge, name: "elyraHealth")
        config.userContentController.add(bridge, name: "elyraExport")
        config.userContentController.add(bridge, name: "elyraHaptics")
        config.userContentController.add(bridge, name: "elyraWidget")
        let view = WKWebView(frame: .zero, configuration: config)
        view.isOpaque = false
        view.backgroundColor = UIColor(red: 0.03, green: 0.06, blue: 0.12, alpha: 1)
        view.scrollView.contentInsetAdjustmentBehavior = .never
        view.scrollView.bounces = false
        view.navigationDelegate = bridge
        view.uiDelegate = bridge
        bridge.view = view
        NotificationCenter.default.addObserver(
            bridge, selector: #selector(Coordinator.resume),
            name: UIApplication.didBecomeActiveNotification, object: nil
        )
        view.loadFileURL(bridge.page, allowingReadAccessTo: bridge.page)
        return view
    }

    func updateUIView(_ view: WKWebView, context: Context) {}

    static func dismantleUIView(_ view: WKWebView, coordinator: Coordinator) {
        NotificationCenter.default.removeObserver(coordinator)
        view.configuration.userContentController.removeAllScriptMessageHandlers()
        view.stopLoading()
    }

    final class Coordinator: NSObject, WKScriptMessageHandler, WKNavigationDelegate, WKUIDelegate {
        let page = Bundle.main.url(forResource: "elyra", withExtension: "html")!
        weak var view: WKWebView?
        private let health = HKHealthStore()

        @objc func resume() {
            view?.evaluateJavaScript("window.dispatchEvent(new Event('elyra-resume'))")
        }

        func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
                     decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
            decisionHandler(action.targetFrame?.isMainFrame == true && action.request.url == page ? .allow : .cancel)
        }

        func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
            webView.loadFileURL(page, allowingReadAccessTo: page)
        }

        func webView(_ webView: WKWebView,
                     requestDeviceOrientationAndMotionPermissionFor origin: WKSecurityOrigin,
                     initiatedByFrame frame: WKFrameInfo,
                     decisionHandler: @escaping (WKPermissionDecision) -> Void) {
            decisionHandler(frame.isMainFrame && webView.url == page ? .prompt : .deny)
        }

        func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
            guard message.frameInfo.isMainFrame, message.webView?.url == page,
                  let body = message.body as? [String: Any] else { return }
            if message.name == "elyraWidget" {
                if TrailSnapshot.publish(body) {
                    WidgetCenter.shared.reloadTimelines(ofKind: TrailSnapshot.kind)
                }
                return
            }
            if message.name == "elyraHaptics" {
                guard UIApplication.shared.applicationState == .active else { return }
                switch body["kind"] as? String {
                case "discovery": UISelectionFeedbackGenerator().selectionChanged()
                case "success": UIImpactFeedbackGenerator(style: .medium).impactOccurred()
                case "gate": UINotificationFeedbackGenerator().notificationOccurred(.success)
                default: break
                }
                return
            }
            if message.name == "elyraExport" { share(body); return }
            guard message.name == "elyraHealth", let id = body["id"] as? Int,
                  let authorize = body["authorize"] as? Bool, let since = body["since"] as? String else { return }
            guard HKHealthStore.isHealthDataAvailable(),
                  let steps = HKObjectType.quantityType(forIdentifier: .stepCount) else {
                reply(id, error: "unavailable")
                return
            }
            if authorize {
                health.requestAuthorization(toShare: [], read: [steps]) { [weak self] success, error in
                    guard success, error == nil else {
                        self?.reply(id, error: "permission")
                        return
                    }
                    // iOS intentionally does not distinguish an empty result from a denied read.
                    self?.read(steps, since: since, id: id)
                }
            } else {
                read(steps, since: since, id: id)
            }
        }

        private func read(_ steps: HKQuantityType, since: String, id: Int) {
            let now = Date()
            var calendar = Calendar(identifier: .gregorian)
            calendar.timeZone = .current
            let today = calendar.startOfDay(for: now)
            let formatter = DateFormatter()
            formatter.locale = Locale(identifier: "en_US_POSIX")
            formatter.calendar = calendar
            formatter.timeZone = calendar.timeZone
            formatter.dateFormat = "yyyy-MM-dd"
            guard let start = formatter.date(from: since),
                  let earliest = calendar.date(byAdding: .day, value: -6, to: today),
                  earliest <= start, start <= today else {
                reply(id, error: "date")
                return
            }
            let predicate = HKQuery.predicateForSamples(withStart: start, end: now, options: .strictStartDate)
            let query = HKStatisticsCollectionQuery(
                quantityType: steps, quantitySamplePredicate: predicate, options: .cumulativeSum,
                anchorDate: today, intervalComponents: DateComponents(day: 1)
            )
            query.initialResultsHandler = { [weak self] _, collection, error in
                guard error == nil, let collection = collection else {
                    self?.reply(id, error: "read")
                    return
                }
                var totals: [String: Int] = [:]
                collection.enumerateStatistics(from: start, to: now) { bucket, _ in
                    let count = bucket.sumQuantity()?.doubleValue(for: .count()) ?? 0
                    totals[formatter.string(from: bucket.startDate)] = Int(count.rounded(.down))
                }
                self?.reply(id, days: totals)
            }
            health.execute(query)
        }

        private func reply(_ id: Int, days: [String: Int] = [:], error: String? = nil) {
            DispatchQueue.main.async { [weak self] in
                var detail: [String: Any] = ["id": id, "days": days]
                if let error = error { detail["error"] = error }
                self?.view?.callAsyncJavaScript(
                    "window.dispatchEvent(new CustomEvent('elyra-step-result',{detail}))",
                    arguments: ["detail": detail], in: nil, in: .page, completionHandler: nil
                )
            }
        }

        private func share(_ body: [String: Any]) {
            guard let kind = body["kind"] as? String, ["json","png"].contains(kind),
                  let text = body["base64"] as? String, text.utf8.count < 11_000_000,
                  let data = Data(base64Encoded: text),
                  let presenter = view?.window?.rootViewController else { return }
            let file = FileManager.default.temporaryDirectory
                .appendingPathComponent("elyra-" + UUID().uuidString).appendingPathExtension(kind)
            do { try data.write(to: file, options: [.atomic, .completeFileProtection]) } catch { return }
            let share = UIActivityViewController(activityItems: [file], applicationActivities: nil)
            share.completionWithItemsHandler = { _,_,_,_ in try? FileManager.default.removeItem(at: file) }
            share.popoverPresentationController?.sourceView = presenter.view
            share.popoverPresentationController?.sourceRect = CGRect(x: presenter.view.bounds.midX,
                y: presenter.view.bounds.midY, width: 1, height: 1)
            presenter.present(share, animated: true)
        }
    }
}
