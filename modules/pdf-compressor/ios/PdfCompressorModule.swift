import ExpoModulesCore
import PDFKit
import UIKit

public class PDFCompressorModule: Module {

  public func definition() -> ModuleDefinition {
    Name("PDFCompressor")

    AsyncFunction("compress") { (inputPath: String, quality: Double) -> String in
      let inputURL = URL(fileURLWithPath: inputPath)

      guard let pdf = PDFDocument(url: inputURL) else {
        throw NSError(domain: "PDF", code: 0, userInfo: [
          NSLocalizedDescriptionKey: "Failed to open PDF"
        ])
      }

      let outputPDF = PDFDocument()

      for pageIndex in 0..<pdf.pageCount {
        autoreleasepool {
          guard let page = pdf.page(at: pageIndex) else { return }

          // ✅ Detect text-only pages
          if let text = page.string, text.count > 50 {
            outputPDF.insert(page, at: pageIndex)
            return
          }

          let pageRect = page.bounds(for: .mediaBox)
          let scale: CGFloat = 2.0   // keeps text readable
          let targetSize = CGSize(
            width: pageRect.width * scale,
            height: pageRect.height * scale
          )

          let renderer = UIGraphicsImageRenderer(size: targetSize)

          let image = renderer.image { ctx in
            UIColor.white.set()
            ctx.fill(CGRect(origin: .zero, size: targetSize))

            ctx.cgContext.scaleBy(x: scale, y: scale)
            page.draw(with: .mediaBox, to: ctx.cgContext)
          }

          guard
            let data = image.jpegData(
              compressionQuality: CGFloat(quality)
            ),
            let compressedImage = UIImage(data: data),
            let newPage = PDFPage(image: compressedImage)
          else { return }

          outputPDF.insert(newPage, at: pageIndex)
        }
      }

      let fileName = "compressed-\(UUID().uuidString).pdf"
      let outputURL = FileManager.default
        .temporaryDirectory
        .appendingPathComponent(fileName)

      outputPDF.write(to: outputURL)
      return outputURL.path
    }
  }
}