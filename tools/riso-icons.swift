import AppKit

// Risograph app icons for the site and the apps: flat inks on cream paper, each ink slightly off register,
// grain and halftone, a navy outline and a pink shadow. Simple enough to draw from memory.
// Build: swiftc -O -o /tmp/riso-icons tools/riso-icons.swift -framework AppKit
// Usage: /tmp/riso-icons <txtmaker|ninjaalarm|phonemouse> <out.png>
let N = 1024
typealias RGB = (Float, Float, Float)
func ink(_ h: UInt32) -> RGB { (Float((h >> 16) & 255) / 255, Float((h >> 8) & 255) / 255, Float(h & 255) / 255) }
let paper = ink(0xF4ECD8), navy = ink(0x27306B), pink = ink(0xFF5FA8), yellow = ink(0xFFC42E), red = ink(0xE8413F)

let fontURL = URL(fileURLWithPath: NSString(string: "~/Developer/PocketPoker/PocketPoker/PocketPoker/Font/Anton-Regular.ttf").expandingTildeInPath)
CTFontManagerRegisterFontsForURL(fontURL as CFURL, .process, nil)

/// Coverage 0…1, row 0 at the top. Drawing is y-up, optionally turned by `tilt` radians about the middle.
func mask(tilt: CGFloat = 0, _ draw: (CGContext) -> Void) -> [Float] {
    let ctx = CGContext(data: nil, width: N, height: N, bitsPerComponent: 8, bytesPerRow: N, space: CGColorSpaceCreateDeviceGray(),
                        bitmapInfo: CGImageAlphaInfo.none.rawValue)!
    ctx.setFillColor(gray: 1, alpha: 1); ctx.setStrokeColor(gray: 1, alpha: 1)
    ctx.setLineCap(.round); ctx.setLineJoin(.round)
    if tilt != 0 { ctx.translateBy(x: 512, y: 512); ctx.rotate(by: tilt); ctx.translateBy(x: -512, y: -512) }
    NSGraphicsContext.saveGraphicsState()
    NSGraphicsContext.current = NSGraphicsContext(cgContext: ctx, flipped: false)
    draw(ctx)
    NSGraphicsContext.restoreGraphicsState()
    let p = ctx.data!.bindMemory(to: UInt8.self, capacity: N * N)
    return (0..<N * N).map { Float(p[$0]) / 255 }
}
func halftone(_ i: Int, coverage: Float, cell: Float = 12) -> Float {
    let x = Float(i % N), y = Float(i / N)
    let u = (x + y) * 0.7071 / cell, v = (x - y) * 0.7071 / cell
    let fu = u - u.rounded(), fv = v - v.rounded()
    let r = (coverage / .pi).squareRoot(), d = (fu * fu + fv * fv).squareRoot()
    return max(0, min(1, (r - d) * cell * 0.9 + 0.5))
}
var rng = SystemRandomNumberGenerator()
func grain() -> [Float] {
    let n = 8
    let g = (0..<(n + 1) * (n + 1)).map { _ in Float.random(in: 0.84...1, using: &rng) }
    return (0..<N * N).map { i in
        let fx = Float(i % N) / Float(N) * Float(n), fy = Float(i / N) / Float(N) * Float(n)
        let ix = min(Int(fx), n - 1), iy = min(Int(fy), n - 1), tx = fx - Float(ix), ty = fy - Float(iy)
        let a = g[iy * (n + 1) + ix], b = g[iy * (n + 1) + ix + 1], c = g[(iy + 1) * (n + 1) + ix], d = g[(iy + 1) * (n + 1) + ix + 1]
        return ((a * (1 - tx) + b * tx) * (1 - ty) + (c * (1 - tx) + d * tx) * ty) * (Float.random(in: 0...1, using: &rng) < 0.02 ? 0.3 : 1)
    }
}
func shift(_ m: [Float], _ dx: Int, _ dy: Int) -> [Float] {
    var o = [Float](repeating: 0, count: N * N)
    for y in 0..<N { for x in 0..<N { let sx = x - dx, sy = y - dy
        if sx >= 0, sx < N, sy >= 0, sy < N { o[y * N + x] = m[sy * N + sx] } } }
    return o
}
func minus(_ a: [Float], _ b: [Float]) -> [Float] { zip(a, b).map { $0 * (1 - $1) } }
func union(_ ms: [Float]...) -> [Float] { (0..<N * N).map { i in ms.map { $0[i] }.max()! } }

/// Prints the layers (ink, mask, offset) onto paper, multiplying like real ink, and saves an opaque PNG.
func printIcon(_ layers: [(RGB, [Float], Int, Int)], to path: String) {
    var r = [Float](repeating: paper.0, count: N * N), g = [Float](repeating: paper.1, count: N * N), b = [Float](repeating: paper.2, count: N * N)
    for (c, m, dx, dy) in layers {
        let sm = shift(m, dx, dy), gr = grain()
        for i in 0..<N * N { let a = sm[i] * gr[i] * 0.97
            r[i] *= 1 - a * (1 - c.0); g[i] *= 1 - a * (1 - c.1); b[i] *= 1 - a * (1 - c.2) }
    }
    var px = [UInt8](repeating: 255, count: N * N * 4)
    for i in 0..<N * N { let t = Float.random(in: 0.965...1, using: &rng)
        px[i * 4] = UInt8(r[i] * t * 255); px[i * 4 + 1] = UInt8(g[i] * t * 255); px[i * 4 + 2] = UInt8(b[i] * t * 255) }
    let out = CGContext(data: &px, width: N, height: N, bitsPerComponent: 8, bytesPerRow: N * 4, space: CGColorSpace(name: CGColorSpace.sRGB)!,
                        bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue)!
    try! NSBitmapImageRep(cgImage: out.makeImage()!).representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: path))
}

func rounded(_ r: CGRect, _ radius: CGFloat) -> CGPath { CGPath(roundedRect: r, cornerWidth: radius, cornerHeight: radius, transform: nil) }
func text(_ s: String, size: CGFloat, center: CGPoint) {
    let a = NSAttributedString(string: s, attributes: [.font: NSFont(name: "Anton-Regular", size: size)!, .foregroundColor: NSColor.white])
    let line = CTLineCreateWithAttributedString(a)
    let b = CTLineGetBoundsWithOptions(line, .useGlyphPathBounds)
    let ctx = NSGraphicsContext.current!.cgContext
    ctx.textMatrix = .identity; ctx.textPosition = CGPoint(x: center.x - b.midX, y: center.y - b.midY)
    CTLineDraw(line, ctx)
}
func star(center c: CGPoint, outer: CGFloat, inner: CGFloat, points: Int, rotation: CGFloat = 0) -> CGPath {
    let p = CGMutablePath()
    for k in 0..<(points * 2) {
        let r = k % 2 == 0 ? outer : inner, a = CGFloat(k) * .pi / CGFloat(points) + rotation + .pi / 2
        let pt = CGPoint(x: c.x + cos(a) * r, y: c.y + sin(a) * r)
        if k == 0 { p.move(to: pt) } else { p.addLine(to: pt) }
    }
    p.closeSubpath()
    return p
}
/// A stroked outline of a filled mask: the shape minus itself shrunk, by drawing the path stroked.
func outline(tilt: CGFloat = 0, width: CGFloat = 22, _ path: CGPath) -> [Float] {
    mask(tilt: tilt) { $0.addPath(path); $0.setLineWidth(width); $0.strokePath() }
}

// MARK: - TxtMaker: a page with a folded corner and a big T, a sparkle for the magic paste

func txtmaker(_ out: String) {
    let green = ink(0x1F8A55)
    let tilt: CGFloat = -0.12
    let page = CGMutablePath()
    page.move(to: CGPoint(x: 290, y: 170)); page.addLine(to: CGPoint(x: 290, y: 830)); page.addLine(to: CGPoint(x: 620, y: 830))
    page.addLine(to: CGPoint(x: 740, y: 710)); page.addLine(to: CGPoint(x: 740, y: 170)); page.closeSubpath()
    let fold = CGMutablePath()
    fold.move(to: CGPoint(x: 620, y: 830)); fold.addLine(to: CGPoint(x: 620, y: 710)); fold.addLine(to: CGPoint(x: 740, y: 710)); fold.closeSubpath()
    let pageM = mask(tilt: tilt) { $0.addPath(page); $0.fillPath() }
    let shadow = shift(pageM, 30, 34)
    let foldM = mask(tilt: tilt) { $0.addPath(fold); $0.fillPath() }
    let T = mask(tilt: tilt) { _ in text("T", size: 380, center: CGPoint(x: 515, y: 560)) }
    let lines = mask(tilt: tilt) { ctx in
        ctx.setLineWidth(30)
        for (y, w) in [(330.0, 300.0), (255.0, 230.0)] { ctx.move(to: CGPoint(x: 365, y: y)); ctx.addLine(to: CGPoint(x: 365 + w, y: y)); ctx.strokePath() }
    }
    let edge = outline(tilt: tilt, page)
    let foldEdge = outline(tilt: tilt, width: 18, fold)
    let spark = mask { $0.addPath(star(center: CGPoint(x: 790, y: 830), outer: 120, inner: 34, points: 4)); $0.fillPath() }
    let spark2 = mask { $0.addPath(star(center: CGPoint(x: 905, y: 690), outer: 58, inner: 17, points: 4)); $0.fillPath() }
    let bg = (0..<N * N).map { i in halftone(i, coverage: 0.85, cell: 14) }
    let navyInk = union(T, lines, edge, foldEdge)
    printIcon([
        (green, minus(minus(bg, pageM), union(spark, spark2)), 0, 0),
        (pink, minus(minus(union(shadow, shift(spark, 12, 12), shift(spark2, 8, 8)), pageM), union(spark, spark2)), 0, 0),
        (yellow, union(foldM, spark, spark2), -5, 4),
        (navy, navyInk, -6, -5),
    ], to: out)
}

// MARK: - Ninja Alarm: a sleeping ninja face with a red headband and z z

func ninja(_ out: String) {
    let violet = ink(0x5B3BC4)
    let head = mask { $0.fillEllipse(in: CGRect(x: 192, y: 150, width: 640, height: 640)) }
    let headShadow = shift(head, 30, 34)
    let band = mask { ctx in
        ctx.addPath(rounded(CGRect(x: 210, y: 560, width: 604, height: 96), 40)); ctx.fillPath()
        // the knot's tails, out to the right
        let t = CGMutablePath()
        t.move(to: CGPoint(x: 780, y: 620)); t.addLine(to: CGPoint(x: 900, y: 700)); t.addLine(to: CGPoint(x: 880, y: 610)); t.closeSubpath()
        t.move(to: CGPoint(x: 780, y: 600)); t.addLine(to: CGPoint(x: 930, y: 560)); t.addLine(to: CGPoint(x: 860, y: 520)); t.closeSubpath()
        ctx.addPath(t); ctx.fillPath()
    }
    let eyes = mask { $0.addPath(rounded(CGRect(x: 250, y: 360, width: 524, height: 150), 75)); $0.fillPath() }
    let lids = mask { ctx in
        ctx.setLineWidth(26)
        for cx in [400.0, 624.0] {
            ctx.addArc(center: CGPoint(x: cx, y: 450), radius: 50, startAngle: .pi * 1.15, endAngle: .pi * 1.85, clockwise: false)
            ctx.strokePath()
        }
    }
    let zs = mask { _ in
        // inside the circle watchOS crops the icon to
        text("Z", size: 150, center: CGPoint(x: 765, y: 815))
        text("Z", size: 96, center: CGPoint(x: 648, y: 900))
    }
    let headEdge = mask { $0.setLineWidth(22); $0.strokeEllipse(in: CGRect(x: 192, y: 150, width: 640, height: 640)) }
    let bg = (0..<N * N).map { i in halftone(i, coverage: 0.85, cell: 14) }
    printIcon([
        (violet, minus(minus(minus(bg, head), zs), band), 0, 0),
        (pink, minus(headShadow, head), 0, 0),
        (navy, minus(minus(head, eyes), band), 0, 0),
        (red, band, 6, -5),
        (yellow, zs, -4, 4),
        (navy, union(lids, headEdge), -6, -5),
    ], to: out)
}

// MARK: - PhoneMouse: a mouse that is a phone at the bottom, with one cartoon burst where they meet

func phonemouse(_ out: String) {
    let orange = ink(0xFF7A2F)
    let tilt: CGFloat = 0.22
    let L: CGFloat = 342, R: CGFloat = 682, bottom: CGFloat = 130, shoulder: CGFloat = 560, top: CGFloat = 860
    let body = CGMutablePath()
    body.move(to: CGPoint(x: L, y: shoulder)); body.addLine(to: CGPoint(x: L, y: bottom + 90))
    body.addArc(tangent1End: CGPoint(x: L, y: bottom), tangent2End: CGPoint(x: L + 90, y: bottom), radius: 90)
    body.addLine(to: CGPoint(x: R - 90, y: bottom))
    body.addArc(tangent1End: CGPoint(x: R, y: bottom), tangent2End: CGPoint(x: R, y: bottom + 90), radius: 90)
    body.addLine(to: CGPoint(x: R, y: shoulder))
    body.addCurve(to: CGPoint(x: 512, y: top), control1: CGPoint(x: R, y: 760), control2: CGPoint(x: 620, y: top))
    body.addCurve(to: CGPoint(x: L, y: shoulder), control1: CGPoint(x: 404, y: top), control2: CGPoint(x: L, y: 760))
    body.closeSubpath()
    let bodyM = mask(tilt: tilt) { $0.addPath(body); $0.fillPath() }
    let shadow = shift(bodyM, 32, 36)
    let screen = mask(tilt: tilt) { $0.addPath(rounded(CGRect(x: L + 34, y: bottom + 34, width: R - L - 68, height: 330), 60)); $0.fillPath() }
    let split = mask(tilt: tilt) { ctx in ctx.setLineWidth(18); ctx.move(to: CGPoint(x: 512, y: top - 6)); ctx.addLine(to: CGPoint(x: 512, y: 640)); ctx.strokePath() }
    let wheel = mask(tilt: tilt) { $0.addPath(rounded(CGRect(x: 512 - 28, y: 690, width: 56, height: 104), 28)); $0.fillPath() }
    let cord = mask(tilt: tilt) { ctx in
        ctx.setLineWidth(40)
        ctx.move(to: CGPoint(x: 512, y: top - 10))
        ctx.addCurve(to: CGPoint(x: 600, y: 990), control1: CGPoint(x: 512, y: 960), control2: CGPoint(x: 450, y: 990))
        ctx.addCurve(to: CGPoint(x: 760, y: 1060), control1: CGPoint(x: 720, y: 990), control2: CGPoint(x: 700, y: 1060))
        ctx.strokePath()
    }
    let homeBar = mask(tilt: tilt) { ctx in ctx.setLineWidth(22); ctx.move(to: CGPoint(x: 452, y: bottom + 70)); ctx.addLine(to: CGPoint(x: 572, y: bottom + 70)); ctx.strokePath() }
    // the burst where mouse becomes phone: a spiky cartoon star across the seam
    let burstPath = star(center: CGPoint(x: 512, y: 515), outer: 175, inner: 100, points: 9, rotation: 0.1)
    let burst = mask(tilt: tilt) { $0.addPath(burstPath); $0.fillPath() }
    let burstEdge = outline(tilt: tilt, width: 20, burstPath)
    let edge = outline(tilt: tilt, body)
    let bg = (0..<N * N).map { i in halftone(i, coverage: 0.85, cell: 14) }
    let navyBody = minus(minus(minus(bodyM, screen), split), burst)
    printIcon([
        (orange, minus(minus(bg, bodyM), union(cord, burst)), 0, 0),
        (pink, union(minus(shadow, union(bodyM, burst)), minus(wheel, burst), minus(shift(burst, 14, 16), burst)), 0, 0),
        (yellow, burst, -5, 4),
        (navy, union(navyBody, minus(cord, bodyM), minus(homeBar, burst), minus(edge, burst), burstEdge), -6, -5),
    ], to: out)
}

let args = CommandLine.arguments
switch args[1] {
case "txtmaker": txtmaker(args[2])
case "ninjaalarm": ninja(args[2])
case "phonemouse": phonemouse(args[2])
default: print("usage: riso-icons txtmaker|ninjaalarm|phonemouse out.png")
}
