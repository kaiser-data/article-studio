// Face rectangles for the collage, as percentages of the source with the origin at the
// top left — the convention the rest of the collage uses for `crop` and `pins`. Vision
// reports normalised coordinates from the bottom left, so the flip happens here and
// nowhere else.
import Foundation
import Vision
import AppKit

guard CommandLine.arguments.count > 1 else {
    FileHandle.standardError.write("usage: faces <image>\n".data(using: .utf8)!)
    exit(2)
}
let path = CommandLine.arguments[1]

guard let img = NSImage(contentsOfFile: path),
      let cg = img.cgImage(forProposedRect: nil, context: nil, hints: nil) else {
    FileHandle.standardError.write("cannot read image: \(path)\n".data(using: .utf8)!)
    exit(1)
}

let request = VNDetectFaceRectanglesRequest()
let handler = VNImageRequestHandler(cgImage: cg, options: [:])
try handler.perform([request])

// Left to right, so the nth face pairs with the nth name the author listed.
let faces = (request.results ?? []).map { face -> [String: Double] in
    let b = face.boundingBox
    return ["x": b.origin.x * 100,
            "y": (1 - b.origin.y - b.size.height) * 100,
            "w": b.size.width * 100,
            "h": b.size.height * 100]
}.sorted { $0["x"]! < $1["x"]! }

let out: [String: Any] = ["w": cg.width, "h": cg.height, "faces": faces]
let data = try JSONSerialization.data(withJSONObject: out)
print(String(data: data, encoding: .utf8)!)
