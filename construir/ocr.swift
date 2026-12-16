import Foundation
import Vision
import ImageIO

let args = CommandLine.arguments
let inDir = args[1], outDir = args[2]
let fm = FileManager.default
let files = try fm.contentsOfDirectory(atPath: inDir).filter { $0.hasSuffix(".jpg") }.sorted()
for f in files {
    let url = URL(fileURLWithPath: inDir).appendingPathComponent(f)
    guard let src = CGImageSourceCreateWithURL(url as CFURL, nil),
          let cg = CGImageSourceCreateImageAtIndex(src, 0, nil) else { print("no se lee", f); continue }
    let req = VNRecognizeTextRequest()
    req.recognitionLevel = .accurate
    req.recognitionLanguages = ["es-ES"]
    req.usesLanguageCorrection = true
    let handler = VNImageRequestHandler(cgImage: cg, options: [:])
    try handler.perform([req])
    var out: [[String: Any]] = []
    for o in req.results ?? [] {
        guard let c = o.topCandidates(1).first else { continue }
        let b = o.boundingBox
        out.append(["t": c.string, "c": Double(c.confidence), "x": Double(b.minX), "y": Double(1 - b.maxY), "w": Double(b.width), "h": Double(b.height)])
    }
    let data = try JSONSerialization.data(withJSONObject: out, options: [])
    try data.write(to: URL(fileURLWithPath: outDir).appendingPathComponent(f.replacingOccurrences(of: ".jpg", with: ".json")))
    print(f, out.count)
}
