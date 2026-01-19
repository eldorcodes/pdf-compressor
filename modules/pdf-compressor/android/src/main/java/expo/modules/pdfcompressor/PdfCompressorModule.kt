package expo.modules.pdfcompressor

import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import android.graphics.*
import android.graphics.pdf.PdfDocument
import android.graphics.pdf.PdfRenderer
import android.os.ParcelFileDescriptor
import java.io.*
import java.util.UUID

class PDFCompressorModule : Module() {

  override fun definition() = ModuleDefinition {
    Name("PDFCompressor")

    AsyncFunction("compress") { inputPath: String, quality: Double ->

      val inputFile = File(inputPath)
      val renderer = PdfRenderer(
        ParcelFileDescriptor.open(inputFile, ParcelFileDescriptor.MODE_READ_ONLY)
      )

      val output = PdfDocument()
      val outputFile = File(
        appContext.cacheDirectory,
        "compressed-${UUID.randomUUID()}.pdf"
      )

      val jpegQuality = (quality * 100).toInt().coerceIn(40, 95)

      for (i in 0 until renderer.pageCount) {
        val page = renderer.openPage(i)

        // ✅ Scale down for memory + size
        val scale = 2.0f
        val width = (page.width * scale).toInt()
        val height = (page.height * scale).toInt()

        val bitmap = Bitmap.createBitmap(
          width,
          height,
          Bitmap.Config.ARGB_8888
        )

        val canvas = Canvas(bitmap)
        canvas.drawColor(Color.WHITE)

        canvas.scale(scale, scale)
        page.render(
          bitmap,
          null,
          null,
          PdfRenderer.Page.RENDER_MODE_FOR_DISPLAY
        )

        // ✅ JPEG recompression
        val imageStream = ByteArrayOutputStream()
        bitmap.compress(Bitmap.CompressFormat.JPEG, jpegQuality, imageStream)

        val imageBitmap = BitmapFactory.decodeByteArray(
          imageStream.toByteArray(),
          0,
          imageStream.size()
        )

        val pageInfo = PdfDocument.PageInfo.Builder(
          imageBitmap.width,
          imageBitmap.height,
          i + 1
        ).create()

        val pdfPage = output.startPage(pageInfo)
        pdfPage.canvas.drawBitmap(imageBitmap, 0f, 0f, null)
        output.finishPage(pdfPage)

        // ✅ Cleanup (important)
        bitmap.recycle()
        imageBitmap.recycle()
        page.close()
      }

      output.writeTo(FileOutputStream(outputFile))
      output.close()
      renderer.close()

      outputFile.absolutePath
    }
  }
}