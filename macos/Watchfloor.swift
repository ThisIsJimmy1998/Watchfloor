import AppKit
import WebKit

// The game remains the original application. The window owns both local
// processes, and the server owns the offscreen renderer for its lifetime.
@MainActor
final class Player: NSObject, NSApplicationDelegate, WKNavigationDelegate, WKUIDelegate, WKDownloadDelegate {
    let fm = FileManager.default
    let check = CommandLine.arguments.contains("--smoke-test")
    let service = Process()
    let lifetime = Pipe()
    let session = FileManager.default.temporaryDirectory.appendingPathComponent("Watchfloor-" + UUID().uuidString)
    var window: NSWindow!
    var browser: WKWebView!
    var timer: Timer?
    var started = Date()
    var port = 0
    var stopping = false
    var smokePassed = false
    var checkingFrame = false
    var smokeStarted = Date()
    var logURL: URL!
    var status = NSTextField(labelWithString: "Starting Unreal…")

    func applicationDidFinishLaunching(_ notification: Notification) {
        let menu = NSMenu()
        for (name, actions) in [
            ("Watchfloor", [("About Watchfloor","orderFrontStandardAboutPanel:",""), ("Hide Watchfloor","hide:","h"), ("Quit Watchfloor","terminate:","q")]),
            ("Edit", [("Undo","undo:","z"), ("Cut","cut:","x"), ("Copy","copy:","c"), ("Paste","paste:","v"), ("Select All","selectAll:","a")]),
            ("Window", [("Minimize","performMiniaturize:","m"), ("Enter Full Screen","toggleFullScreen:","f"), ("Close","performClose:","w")])
        ] {
            let sub = NSMenu(title: name)
            menu.addItem(withTitle: name, action: nil, keyEquivalent: "").submenu = sub
            for (text, action, key) in actions {
                let item = sub.addItem(withTitle: text, action: NSSelectorFromString(action), keyEquivalent: key)
                if key == "f" { item.keyEquivalentModifierMask = [.control, .command] }
            }
        }
        NSApp.mainMenu = menu
        let frame = NSScreen.main?.visibleFrame.size ?? NSSize(width: 1366, height: 850)
        let area = NSRect(x: 0, y: 0, width: min(1500, frame.width * 0.94), height: min(960, frame.height * 0.90))
        window = NSWindow(contentRect: area, styleMask: [.titled, .closable, .resizable, .miniaturizable],
                          backing: .buffered, defer: false)
        window.isReleasedWhenClosed = false
        window.minSize = NSSize(width: 880, height: 600)
        window.title = "Watchfloor"
        window.backgroundColor = NSColor(srgbRed: 0.036, green: 0.072, blue: 0.109, alpha: 1)
        window.appearance = NSAppearance(named: .darkAqua)
        window.center()
        if !check { window.setFrameAutosaveName("Watchfloor") }
        let icon = NSImageView(image: NSApp.applicationIconImage)
        icon.imageScaling = .scaleProportionallyUpOrDown
        icon.widthAnchor.constraint(equalToConstant: 108).isActive = true
        icon.heightAnchor.constraint(equalToConstant: 108).isActive = true
        let title = NSTextField(labelWithString: "Watchfloor")
        title.font = .systemFont(ofSize: 33, weight: .semibold)
        status.font = .monospacedSystemFont(ofSize: 13, weight: .medium)
        status.textColor = NSColor(srgbRed: 0.58, green: 0.92, blue: 0.89, alpha: 1)
        let spinner = NSProgressIndicator()
        spinner.style = .spinning
        spinner.controlSize = .small
        spinner.startAnimation(nil)
        let stack = NSStackView(views: [icon, title, status, spinner])
        stack.orientation = .vertical
        stack.alignment = .centerX
        stack.spacing = 14
        stack.translatesAutoresizingMaskIntoConstraints = false
        let base = window.contentView!
        base.addSubview(stack)
        stack.centerXAnchor.constraint(equalTo: base.centerXAnchor).isActive = true
        stack.centerYAnchor.constraint(equalTo: base.centerYAnchor).isActive = true
        window.makeKeyAndOrderFront(nil)
        NSApp.activate(ignoringOtherApps: true)
        do { try start() } catch { fail(error.localizedDescription) }
    }

    func start() throws {
        try fm.createDirectory(at: session, withIntermediateDirectories: false, attributes: [.posixPermissions: 0o700])
        let library = try fm.url(for: .applicationSupportDirectory, in: .userDomainMask, appropriateFor: nil, create: true)
        let support = check ? session : library.appendingPathComponent("Watchfloor")
        try fm.createDirectory(at: support, withIntermediateDirectories: true, attributes: [.posixPermissions: 0o700])
        logURL = support.appendingPathComponent("Launch.log")
        try Data().write(to: logURL, options: .atomic)
        let log = try FileHandle(forWritingTo: logURL)
        let resources = Bundle.main.resourceURL!
        service.executableURL = resources.appendingPathComponent("Server/WatchfloorService")
        service.currentDirectoryURL = resources
        service.standardInput = lifetime
        service.standardOutput = log
        service.standardError = log
        service.arguments = ["--session", session.path, "--saves", support.appendingPathComponent("Saves").path,
                             "--port", check ? "0" : "8876"]
        let keys = ["HOME", "LANG", "TMPDIR", "USER", "LOGNAME", "APP_PASSCODE", "__CF_USER_TEXT_ENCODING"]
        var env = ProcessInfo.processInfo.environment.filter { keys.contains($0.key) }
        env["PATH"] = "/usr/bin:/bin:/usr/sbin:/sbin"
        env["OPENBLAS_NUM_THREADS"] = "1"
        service.environment = env
        try service.run()
        try log.close()
        timer = Timer.scheduledTimer(timeInterval: 0.25, target: self, selector: #selector(poll), userInfo: nil, repeats: true)
    }

    @objc func poll() {
        if stopping { return }
        if !service.isRunning {
            fail("The local game service stopped. Quit any other Watchfloor player, including the older Terminal launcher, then reopen the game.")
            return
        }
        if port == 0 {
            guard let line = try? String(contentsOf: session.appendingPathComponent("port"), encoding: .utf8),
                  let value = Int(line), value > 0, value <= 65535 else {
                if Date().timeIntervalSince(started) > 195 { fail("The camera took too long to start.") }
                return
            }
            port = value
            status.stringValue = "Opening Operation Coral Sentry…"
            let options = WKWebViewConfiguration()
            if check {
                options.websiteDataStore = .nonPersistent()
                guard let url = Bundle.main.url(forResource: "smoke", withExtension: "js"),
                      let source = try? String(contentsOf: url, encoding: .utf8) else {
                    fail("Missing smoke test script.")
                    return
                }
                options.userContentController.addUserScript(WKUserScript(source: source,
                    injectionTime: .atDocumentStart, forMainFrameOnly: true))
                smokeStarted = Date()
            }
            options.mediaTypesRequiringUserActionForPlayback = []
            browser = WKWebView(frame: window.contentView!.bounds, configuration: options)
            browser.navigationDelegate = self
            browser.uiDelegate = self
            browser.autoresizingMask = [.width, .height]
            browser.underPageBackgroundColor = window.backgroundColor
            browser.load(URLRequest(url: URL(string: "http://127.0.0.1:\(port)/")!))
        } else if check {
            if Date().timeIntervalSince(smokeStarted) > 120 {
                fail("Timed out checking the packaged renderer. " + status.stringValue)
                return
            }
            guard !checkingFrame, !browser.isLoading else { return }
            checkingFrame = true
            browser.evaluateJavaScript("window.watchfloorSmoke?.()") { [weak self] value, error in
                guard let self, !self.stopping else { return }
                self.checkingFrame = false
                if let error { self.fail(error.localizedDescription); return }
                guard let report = value as? String else { return }
                self.status.stringValue = report
                if report.hasPrefix("PASS ") {
                    self.smokePassed = true
                    print(report)
                    NSApp.terminate(nil)
                } else if report.hasPrefix("FAIL ") { self.fail(report) }
            }
        }
    }

    func fail(_ message: String) {
        guard !stopping else { return }
        timer?.invalidate()
        if check {
            FileHandle.standardError.write(Data((message + "\n").utf8))
            if let url = logURL, let log = try? Data(contentsOf: url) { FileHandle.standardError.write(log.suffix(2000)) }
        } else {
            let alert = NSAlert()
            alert.messageText = "Watchfloor could not start"
            alert.informativeText = message
            alert.addButton(withTitle: "Quit")
            if logURL != nil { alert.addButton(withTitle: "Show Log") }
            if alert.runModal() == .alertSecondButtonReturn { NSWorkspace.shared.activateFileViewerSelecting([logURL]) }
        }
        NSApp.terminate(nil)
    }

    func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool { true }
    func applicationShouldHandleReopen(_ sender: NSApplication, hasVisibleWindows: Bool) -> Bool {
        window.makeKeyAndOrderFront(nil)
        return true
    }
    func applicationWillTerminate(_ notification: Notification) {
        stopping = true
        timer?.invalidate()
        browser?.stopLoading()
        try? lifetime.fileHandleForWriting.close()
        if service.isRunning { service.waitUntilExit() }
        // Only this process's random temporary exchange, never the user's saves.
        try? fm.removeItem(at: session)
        if check && !smokePassed { exit(EXIT_FAILURE) }
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        window.contentView = webView
        window.makeFirstResponder(webView)
        window.makeKeyAndOrderFront(nil)
        NSApp.activate(ignoringOtherApps: true)
    }
    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
        if (error as NSError).code != NSURLErrorCancelled { fail(error.localizedDescription) }
    }
    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) { webView.reload() }
    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let url = action.request.url else { decisionHandler(.cancel); return }
        let local = url.scheme == "http" && url.host == "127.0.0.1" && url.port == port
        if action.shouldPerformDownload && (local || url.scheme == "blob" || url.scheme == "data") {
            decisionHandler(.download)
        } else if local { decisionHandler(.allow) }
        else {
            if action.navigationType == .linkActivated && url.scheme == "https" { NSWorkspace.shared.open(url) }
            decisionHandler(.cancel)
        }
    }
    func webView(_ webView: WKWebView, navigationAction: WKNavigationAction, didBecome download: WKDownload) {
        download.delegate = self
    }
    func download(_ download: WKDownload, decideDestinationUsing response: URLResponse, suggestedFilename: String, completionHandler: @escaping (URL?) -> Void) {
        let panel = NSSavePanel()
        panel.nameFieldStringValue = suggestedFilename
        panel.beginSheetModal(for: window) { code in completionHandler(code == .OK ? panel.url : nil) }
    }
    func webView(_ webView: WKWebView, runOpenPanelWith parameters: WKOpenPanelParameters, initiatedByFrame frame: WKFrameInfo, completionHandler: @escaping ([URL]?) -> Void) {
        let panel = NSOpenPanel()
        panel.allowsMultipleSelection = parameters.allowsMultipleSelection
        panel.beginSheetModal(for: window) { code in completionHandler(code == .OK ? panel.urls : nil) }
    }
}

@main
struct Watchfloor {
    @MainActor static func main() {
        let app = NSApplication.shared
        let player = Player()
        app.setActivationPolicy(.regular)
        app.delegate = player
        withExtendedLifetime(player) { app.run() }
    }
}
