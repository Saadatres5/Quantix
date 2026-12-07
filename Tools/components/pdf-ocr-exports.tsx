"use client";

import { Document, HeadingLevel, Packer, Paragraph, TextRun } from "docx";
import { useEffect, useState } from "react";
import { groupItemsIntoRows, isPdfTextItem, type PositionedText } from "@/lib/pdf-text";

const MAX_FILE_SIZE = 25 * 1024 * 1024;
const MAX_PAGES = 100;
const OCR_TEXT_SLUGS = new Set(["scanned-pdf-to-word", "pdf-image-to-text"]);

const toolNames: Record<string, string> = {
  "scanned-pdf-to-word": "Scanned PDF to Word",
  "pdf-image-to-text": "Scanned PDF to text",
};

function getBaseName(fileName: string) {
  return fileName.replace(/\.pdf$/i, "").replace(/[^a-z0-9._-]+/gi, "_") || "document";
}

export function PdfOcrExports({ slug }: { slug: string }) {
  const [file, setFile] = useState<File | null>(null);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState("");
  const [error, setError] = useState("");
  const [downloadUrl, setDownloadUrl] = useState("");
  const [outputName, setOutputName] = useState("");
  const [missingTextPages, setMissingTextPages] = useState<number[]>([]);

  useEffect(() => {
    return () => {
      if (downloadUrl) {
        URL.revokeObjectURL(downloadUrl);
      }
    };
  }, [downloadUrl]);

  function chooseFile(event: React.ChangeEvent<HTMLInputElement>) {
    const nextFile = event.currentTarget.files?.[0] ?? null;
    setError("");
    setProgress("");
    setDownloadUrl("");
    setMissingTextPages([]);

    if (!nextFile) {
      setFile(null);
      return;
    }
    if (!nextFile.name.toLowerCase().endsWith(".pdf") && nextFile.type !== "application/pdf") {
      setFile(null);
      setError("Choose a PDF file to continue.");
      event.currentTarget.value = "";
      return;
    }
    if (nextFile.size > MAX_FILE_SIZE) {
      setFile(null);
      setError("This file is larger than 25 MB. Choose a smaller PDF.");
      event.currentTarget.value = "";
      return;
    }

    setFile(nextFile);
    event.currentTarget.value = "";
  }

  async function exportPdf() {
    if (!file || processing || !OCR_TEXT_SLUGS.has(slug)) {
      return;
    }

    setProcessing(true);
    setError("");
    setProgress("Opening your PDF in this browser...");
    setDownloadUrl("");
    setMissingTextPages([]);

    let ocrWorker: Awaited<ReturnType<typeof import("tesseract.js").createWorker>> | undefined;
    let pdfDocument: Awaited<ReturnType<typeof import("pdfjs-dist").getDocument>["promise"]> | undefined;
    let pdfLoadingTask: ReturnType<typeof import("pdfjs-dist").getDocument> | undefined;
    let activeOcrPage = 0;

    try {
      const pdfjs = await import("pdfjs-dist");
      pdfjs.GlobalWorkerOptions.workerSrc = new URL(
        "pdfjs-dist/build/pdf.worker.min.mjs",
        import.meta.url,
      ).toString();
      pdfLoadingTask = pdfjs.getDocument({ data: await file.arrayBuffer() });
      pdfDocument = await pdfLoadingTask.promise;

      if (pdfDocument.numPages === 0) {
        throw new Error("This PDF doesn't contain any pages.");
      }
      if (pdfDocument.numPages > MAX_PAGES) {
        throw new Error(`This PDF has ${pdfDocument.numPages} pages. The current limit is ${MAX_PAGES} pages.`);
      }

      const pageTexts: string[] = [];
      const pagesWithoutText: number[] = [];
      for (let pageNumber = 1; pageNumber <= pdfDocument.numPages; pageNumber += 1) {
        setProgress(`Reading page ${pageNumber} of ${pdfDocument.numPages}...`);
        const page = await pdfDocument.getPage(pageNumber);
        const content = await page.getTextContent();
        const positionedText: PositionedText[] = content.items.flatMap((item) => {
          if (!isPdfTextItem(item)) {
            return [];
          }
          return [{
            text: item.str,
            x: item.transform[4] ?? 0,
            y: item.transform[5] ?? 0,
            width: item.width,
            height: item.height,
          }];
        });

        const textLength = positionedText.reduce((length, item) => length + item.text.trim().length, 0);
        let extractedText = groupItemsIntoRows(positionedText, "descending")
          .map((row) => row.join(" "))
          .join("\n");

        if (textLength < 12) {
          if (!ocrWorker) {
            setProgress("Loading the English OCR engine...");
            const { createWorker } = await import("tesseract.js");
            ocrWorker = await createWorker("eng", 1, {
              logger: ({ status, progress: engineProgress }) => {
                if (status === "recognizing text") {
                  setProgress(
                    `Recognizing scanned page ${activeOcrPage} of ${pdfDocument?.numPages ?? 0}... ${Math.round(engineProgress * 100)}%`,
                  );
                }
              },
            });
          }

          activeOcrPage = pageNumber;
          const baseViewport = page.getViewport({ scale: 1 });
          const scale = Math.min(1.7, 1800 / Math.max(baseViewport.width, baseViewport.height));
          const viewport = page.getViewport({ scale });
          const canvas = document.createElement("canvas");
          canvas.width = Math.ceil(viewport.width);
          canvas.height = Math.ceil(viewport.height);
          const context = canvas.getContext("2d");
          if (!context) {
            throw new Error("Your browser couldn't prepare the page for OCR.");
          }

          try {
            await page.render({ canvas, canvasContext: context, viewport }).promise;
            const recognition = await ocrWorker.recognize(canvas, {}, { blocks: true });
            const recognizedItems: PositionedText[] = recognition.data.blocks?.flatMap((block) =>
              block.paragraphs.flatMap((paragraph) =>
                paragraph.lines.flatMap((line) =>
                  line.words.map((word) => ({
                    text: word.text,
                    x: word.bbox.x0,
                    y: word.bbox.y0,
                    width: word.bbox.x1 - word.bbox.x0,
                    height: word.bbox.y1 - word.bbox.y0,
                  })),
                ),
              ),
            ) ?? [];
            extractedText = groupItemsIntoRows(recognizedItems, "ascending")
              .map((row) => row.join(" "))
              .join("\n");
          } finally {
            canvas.width = 0;
            canvas.height = 0;
          }
        }

        if (!extractedText.trim()) {
          pagesWithoutText.push(pageNumber);
          extractedText = `[No readable text detected on page ${pageNumber}; review the scan or try OCR again.]`;
        }
        pageTexts.push(extractedText);
        page.cleanup();
      }

      if (pagesWithoutText.length === pdfDocument.numPages) {
        throw new Error("No readable text was found. The scan may be too faint, rotated or written in a language other than English.");
      }

      setProgress(slug === "scanned-pdf-to-word" ? "Building your Word document..." : "Preparing the text download...");
      let output: Blob;
      const baseName = getBaseName(file.name);
      if (slug === "scanned-pdf-to-word") {
        const paragraphs = pageTexts.flatMap((text, index) => [
          new Paragraph({ text: `Page ${index + 1}`, heading: HeadingLevel.HEADING_1 }),
          ...text.split("\n").filter(Boolean).map((line) =>
            new Paragraph({ children: [new TextRun(line)] }),
          ),
        ]);
        output = await Packer.toBlob(new Document({ sections: [{ children: paragraphs }] }));
        setOutputName(`${baseName}-ocr.docx`);
      } else {
        const text = pageTexts.map((pageText, index) => `Page ${index + 1}\n${pageText}`).join("\n\n");
        output = new Blob([text], { type: "text/plain;charset=utf-8" });
        setOutputName(`${baseName}-ocr.txt`);
      }

      setMissingTextPages(pagesWithoutText);
      setDownloadUrl(URL.createObjectURL(output));
      setProgress("Done. Your document was processed in this browser and is ready to download.");
    } catch (exportError) {
      const message = exportError instanceof Error ? exportError.message : "Check the selected PDF and try again.";
      setError(`Couldn't export this PDF: ${message}`);
      setProgress("");
    } finally {
      let cleanupError = "";
      if (ocrWorker) {
        try {
          await ocrWorker.terminate();
        } catch {
          cleanupError = "The OCR worker could not be stopped cleanly.";
        }
      }
      if (pdfLoadingTask) {
        try {
          await pdfLoadingTask.destroy();
        } catch {
          cleanupError = cleanupError || "The PDF reader could not be closed cleanly.";
        }
      }
      setProcessing(false);
      if (cleanupError) {
        setError((currentError) => currentError ? `${currentError} ${cleanupError}` : cleanupError);
      }
    }
  }

  const toolName = toolNames[slug] ?? "OCR export";
  const isWordTool = slug === "scanned-pdf-to-word";

  return (
    <section className="pdf-to-excel-tool" aria-labelledby="pdf-ocr-heading">
      <div className="converter-heading">
        <p className="eyebrow">Browser-side OCR tool</p>
        <h2 id="pdf-ocr-heading">{toolName}</h2>
        <p>
          {isWordTool
            ? "Extract selectable text and use English OCR for scanned pages to create an editable Word document."
            : "Extract selectable text and use English OCR for scanned pages to create a plain text file."}
        </p>
      </div>

      <div className="converter-panel">
        <label className="pdf-file-picker">
          <input type="file" accept=".pdf,application/pdf" onChange={chooseFile} disabled={processing} />
          <span className="upload-symbol" aria-hidden="true">↑</span>
          <strong>{file ? file.name : "Choose a PDF"}</strong>
          <span>PDF only · Up to 25 MB · 100 pages</span>
        </label>

        <button className="button button-dark convert-button" type="button" onClick={exportPdf} disabled={!file || processing}>
          {processing ? "Processing..." : toolName}
          <span aria-hidden="true">↗</span>
        </button>

        {progress && <p className="conversion-progress" role="status">{progress}</p>}
        {error && <p className="conversion-error" role="alert">{error}</p>}
        {downloadUrl && (
          <div className="conversion-result">
            <p>
              {missingTextPages.length
                ? `Pages ${missingTextPages.join(", ")} had no readable text and are marked in the export. English OCR may be inaccurate; review the result.`
                : "English OCR may be inaccurate; compare the exported text with the original PDF."}
            </p>
            <a className="button button-light" href={downloadUrl} download={outputName}>
              Download {outputName}
            </a>
          </div>
        )}
      </div>

      <p className="converter-privacy">
        <strong>Privacy:</strong> The PDF is processed locally and is not uploaded. When OCR is needed, your browser downloads the English OCR engine and language data from jsDelivr; that provider may receive your IP address.
      </p>
    </section>
  );
}
