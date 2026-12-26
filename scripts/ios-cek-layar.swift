// Gagalkan CI bila tangkapan layar masih di layar muat (app hidup tapi macet).
import Foundation
import Vision

let url = URL(fileURLWithPath: CommandLine.arguments[1])
let req = VNRecognizeTextRequest()
try VNImageRequestHandler(url: url).perform([req])
let teks = (req.results ?? []).compactMap { $0.topCandidates(1).first?.string }.joined(separator: " ")
print("Teks di layar: \(teks)")
if teks.isEmpty || teks.contains("Memuat") {
    print("::error::Aplikasi macet di layar muat atau layar kosong")
    exit(1)
}
