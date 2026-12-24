import AppKit
let logo = NSImage(contentsOfFile: "watchfloor/web/logo_mark.svg")!
for base in [16,32,128,256,512] {
    for scale in [1,2] {
        let n = base * scale
        let image = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: n, pixelsHigh: n, bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
        NSGraphicsContext.saveGraphicsState()
        NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: image)
        logo.draw(in: NSRect(x: 0,y: 0,width: n,height: n))
        NSGraphicsContext.restoreGraphicsState()
        let name = "work/Watchfloor.iconset/icon_\(base)x\(base)" + (scale == 2 ? "@2x" : "") + ".png"
        try image.representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: name))
    }
}
