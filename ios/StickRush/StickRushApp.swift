import AVFoundation
import SwiftUI
import UIKit
import WebKit

@main
struct StickRushApp: App {
    var body: some Scene {
        WindowGroup {
            GameScreen()
                .ignoresSafeArea()
                .background(Color("Ink"))
                .statusBarHidden()
                .persistentSystemOverlays(.hidden)
        }
    }
}

struct GameScreen: UIViewControllerRepresentable {
    func makeUIViewController(context: Context) -> GameController { GameController() }
    func updateUIViewController(_ controller: GameController, context: Context) {}
}

/// Shows the game that ships inside the app. Nothing is downloaded: the files are copied into `www` at build time.
final class GameController: UIViewController, WKScriptMessageHandler, WKNavigationDelegate {
    private static let scheme = "stickrush"
    private static let saveKey = "save"
    private var web: WKWebView!

    override var prefersHomeIndicatorAutoHidden: Bool { true }
    override var preferredScreenEdgesDeferringSystemGestures: UIRectEdge { .all }

    override func viewDidLoad() {
        super.viewDidLoad()
        // Ambient: the game respects the silent switch and the player's own music.
        try? AVAudioSession.sharedInstance().setCategory(.ambient)

        let setup = WKWebViewConfiguration()
        setup.setURLSchemeHandler(BundledFiles(), forURLScheme: Self.scheme)
        setup.mediaTypesRequiringUserActionForPlayback = []
        setup.allowsInlineMediaPlayback = true
        setup.userContentController.addUserScript(
            WKUserScript(source: bridge(), injectionTime: .atDocumentStart, forMainFrameOnly: true))
        for name in ["keep", "buzz", "share", "film"] {
            setup.userContentController.add(self, name: name)
        }

        web = WKWebView(frame: view.bounds, configuration: setup)
        web.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        web.navigationDelegate = self
        web.isOpaque = false
        web.backgroundColor = UIColor(named: "Ink")
        web.scrollView.backgroundColor = UIColor(named: "Ink")
        web.scrollView.contentInsetAdjustmentBehavior = .never
        web.scrollView.bounces = false
        web.allowsLinkPreview = false
        web.allowsBackForwardNavigationGestures = false
        view.addSubview(web)
        openGame()
        #if DEBUG
        probe()
        #endif
    }

    override func viewDidAppear(_ animated: Bool) {
        super.viewDidAppear(animated)
        UIApplication.shared.isIdleTimerDisabled = true
    }

    private func openGame() {
        var address = "\(Self.scheme)://game/index.html"
        #if DEBUG
        address += UserDefaults.standard.string(forKey: "start") ?? ""
        #endif
        web.load(URLRequest(url: URL(string: address)!))
    }

    /// The system may reclaim the page's memory in the background. Saves are kept, so start again from the menu.
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { openGame() }

    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
                 decisionHandler: @escaping @MainActor (WKNavigationActionPolicy) -> Void) {
        decisionHandler(action.request.url?.scheme == Self.scheme ? .allow : .cancel)
    }

    /// What a browser on iOS does not offer: a second copy of the save, haptics and the share sheet.
    private func bridge() -> String {
        let saved = UserDefaults.standard.string(forKey: Self.saveKey) ?? "{}"
        return """
        (() => {
          const tell = (name, value) => webkit.messageHandlers[name].postMessage(value)
          const saved = \(saved)
          if (!localStorage.length) for (const key in saved) localStorage.setItem(key, saved[key])
          const keep = () => tell('keep', JSON.stringify({...localStorage}))
          document.addEventListener('visibilitychange', keep)
          setInterval(keep, 15000)
          navigator.vibrate = time => { tell('buzz', Math.max(...[time].flat())); return true }
          navigator.canShare = () => true
          navigator.share = data => new Promise(done => {
            const film = data.files?.[0]
            if (!film) { tell('share', data.url); return done() }
            const reader = new FileReader()
            reader.onload = () => { tell('film', [film.name, reader.result.split(',')[1]]); done() }
            reader.readAsDataURL(film)
          })
          window.stickHome = 'https://mkubiszewski.github.io/stick-rush/'
        })()
        """
    }

    private func offer(_ item: URL) {
        let sheet = UIActivityViewController(activityItems: [item], applicationActivities: nil)
        sheet.popoverPresentationController?.sourceView = view
        sheet.popoverPresentationController?.sourceRect = CGRect(x: view.bounds.midX, y: view.bounds.midY, width: 1, height: 1)
        present(sheet, animated: true)
    }

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        switch message.name {
        case "keep":
            if let text = message.body as? String { UserDefaults.standard.set(text, forKey: Self.saveKey) }
        case "buzz":
            let time = (message.body as? NSNumber)?.doubleValue ?? 0
            guard time > 0 else { return }
            UIImpactFeedbackGenerator(style: time > 40 ? .heavy : time > 18 ? .medium : .light).impactOccurred()
        case "share":
            guard let text = message.body as? String, let url = URL(string: text) else { return }
            offer(url)
        case "film":
            guard let pair = message.body as? [String], pair.count == 2, let data = Data(base64Encoded: pair[1]) else { return }
            let file = FileManager.default.temporaryDirectory.appendingPathComponent((pair[0] as NSString).lastPathComponent)
            guard (try? data.write(to: file)) != nil else { return }
            offer(file)
        default: break
        }
    }

    #if DEBUG
    /// `-probe YES` reports what is on screen, for the automatic check on the simulator.
    private func probe() {
        guard UserDefaults.standard.bool(forKey: "probe") else { return }
        let question = """
        // A busy machine may need much longer than a phone. What went wrong meanwhile is part of the answer.
        const wrong = [], asked = performance.now(), up = () => document.body?.dataset.ready || typeof s !== 'undefined'
        addEventListener('error', e => wrong.push(e.message || e.target?.src || e.target?.href || 'error'), true)
        addEventListener('unhandledrejection', e => wrong.push(String(e.reason)))
        while (!up() && performance.now() - asked < 60000) await new Promise(done => setTimeout(done, 250))
        const waited = Math.round(performance.now())
        if (!up()) return JSON.stringify({stuck: document.readyState, game: !!window.game, load: document.querySelector('.load')?.outerHTML, wrong, waited})
        if (window.game?.peek) {
          const tick = () => window.game.peek().state?.tick ?? 0, first = tick()
          let drawn = 0
          const frame = () => { drawn++; requestAnimationFrame(frame) }
          frame()
          await new Promise(done => setTimeout(done, 4000))
          return JSON.stringify({game: 2, waited, wrong, ready: document.body.dataset.ready, scene: window.game.peek().scene, ticks: tick() - first, frames: drawn, size: [innerWidth, innerHeight], peer: typeof RTCPeerConnection})
        }
        const from = s ? s.tick : 0, begun = performance.now()
        let frames = 0
        const count = () => { frames++; requestAnimationFrame(count) }
        count()
        await new Promise(done => setTimeout(done, 4000))
        return JSON.stringify({screen, phase: s && s.phase, ticks: s ? s.tick - from : 0, frames,
          ms: Math.round(performance.now() - begun), saved: Object.keys({...localStorage}).length, lang: Lang.now,
          size: [innerWidth, innerHeight], peer: typeof RTCPeerConnection, sound: BrawlSound.isOn()})
        """
        DispatchQueue.main.asyncAfter(deadline: .now() + 9) { [weak self] in
            self?.web.callAsyncJavaScript(question, arguments: [:], in: nil, in: .page) { result in
                let text = switch result {
                case .success(let answer): "PROBE \(answer)"
                case .failure(let error): "PROBE FAILED \(error)"
                }
                try? text.write(to: URL.documentsDirectory.appendingPathComponent("probe.txt"), atomically: true, encoding: .utf8)
            }
        }
    }
    #endif
}

/// Serves the game's own files from the app bundle under a stable origin, so saves survive updates.
final class BundledFiles: NSObject, WKURLSchemeHandler {
    private let root = Bundle.main.resourceURL!.appendingPathComponent("www").standardizedFileURL
    private let types = ["html": "text/html", "js": "text/javascript", "css": "text/css", "png": "image/png", "mp3": "audio/mpeg",
                         "wav": "audio/wav", "webp": "image/webp", "json": "application/json", "woff2": "font/woff2", "txt": "text/plain", "webmanifest": "application/manifest+json"]

    func webView(_ webView: WKWebView, start task: WKURLSchemeTask) {
        guard let url = task.request.url else { return }
        let path = url.path.isEmpty || url.path == "/" ? "index.html" : String(url.path.dropFirst())
        let file = root.appendingPathComponent(path).standardizedFileURL
        guard file.path.hasPrefix(root.path + "/"), let data = try? Data(contentsOf: file) else {
            task.didReceive(HTTPURLResponse(url: url, statusCode: 404, httpVersion: "HTTP/1.1", headerFields: nil)!)
            return task.didFinish()
        }
        let headers = ["Content-Type": types[file.pathExtension] ?? "application/octet-stream", "Content-Length": "\(data.count)"]
        task.didReceive(HTTPURLResponse(url: url, statusCode: 200, httpVersion: "HTTP/1.1", headerFields: headers)!)
        task.didReceive(data)
        task.didFinish()
    }

    func webView(_ webView: WKWebView, stop task: WKURLSchemeTask) {}
}
