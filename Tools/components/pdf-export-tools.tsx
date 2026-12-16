"use client";

import JSZip from "jszip";
import { Document, HeadingLevel, Packer, Paragraph, TextRun } from "docx";
import { useEffect, useState } from "react";
import { groupItemsIntoRows, isPdfTextItem, type PositionedText } from "@/lib/pdf-text";
import { createImageOnlyPptx } from "@/lib/pptx";

const MAX_FILE_SIZE = 25 * 1024 * 1024;
const MAX_PAGES = 100;
const MAX_IMAGE_EXPORT_SIZE = 100 * 1024 * 1024;
const TEXT_EXPORT_SLUGS = new Set([
  "pdf-to-word",
  "pdf-to-csv",
  "extract-pdf-tables",
  "pdf-to-text",
  "pdf-to-html",
  "pdf-to-markdown",
]);
const IMAGE_EXPORT_SLUGS = new Set(["pdf-to-jpg", "pdf-to-png"]);
const toolNames: Record<string, string> = {
  "pdf-to-word": "PDF to Word",
  "pdf-to-csv": "PDF to CSV",
  "extract-pdf-tables": "Extract PDF tables",
  "pdf-to-powerpoint": "PDF to PowerPoint",
  "pdf-to-jpg": "PDF to JPG",
  "pdf-to-png": "PDF to PNG",
  "pdf-to-text": "PDF to text",
  "pdf-to-html": "PDF to HTML",
  "pdf-to-markdown": "PDF to Markdown",
};

type PdfExportToolProps = {
  slug: string;
};

function getBaseName(fileName: string) {
  return fileName.replace(/\.pdf$/i, "").replace(/[^a-z0-9._-]+/gi, "_") || "document";
}

function getErrorMessage(error: unknown) {
  if (error instanceof Error && error.name === "PasswordException") {
    return "This PDF is password-protected. Use an unprotected PDF and try again.";
  }
  return error instanceof Error ? error.message : "Check the selected PDF and try again.";
}

function escapeHtml(text: string) {
  return text.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#39;",
  })[character] ?? character);
}

function quoteCsvCell(value: string) {
  const safe = /^\s*[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}

function getCanvasBlob(canvas: HTMLCanvasElement, type: string, quality?: number) {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => blob ? resolve(blob) : reject(new Error("Your browser couldn't create the page image.")),
      type,
      quality,
    );
  });
}

export function PdfExportTools({ slug }: PdfExportToolProps) {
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
    if (!file || processing) {
      return;
    }

    setProcessing(true);
    setError("");
    setProgress("Opening your PDF in this browser...");
    setDownloadUrl("");
    setMissingTextPages([]);
    let loadingTask: ReturnType<typeof import("pdfjs-dist").getDocument> | undefined;

    try {
      const pdfjs = await import("pdfjs-dist");
      pdfjs.GlobalWorkerOptions.workerSrc = new URL(
        "pdfjs-dist/build/pdf.worker.min.mjs",
        import.meta.url,
      ).toString();
      loadingTask = pdfjs.getDocument({ data: await file.arrayBuffer() });
      const pdf = await loadingTask.promise;
      if (pdf.numPages === 0) {
        throw new Error("This PDF doesn't contain any pages.");
      }
      if (pdf.numPages > MAX_PAGES) {
        throw new Error(`This PDF has ${pdf.numPages} pages. The current limit is ${MAX_PAGES} pages.`);
      }

      const pageRows: string[][][] = [];
      const pageTexts: string[] = [];
      const pagesWithoutText: number[] = [];
      let widestRow = 0;
      if (TEXT_EXPORT_SLUGS.has(slug)) {
        for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
          setProgress(`Reading text from page ${pageNumber} of ${pdf.numPages}...`);
          const page = await pdf.getPage(pageNumber);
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
          const rows = groupItemsIntoRows(positionedText, "descending");
          pageRows.push(rows);
          pageTexts.push(rows.map((cells) => cells.join(" ")).join("\n"));
          if (rows.length === 0) {
            pagesWithoutText.push(pageNumber);
          }
          widestRow = Math.max(widestRow, ...rows.map((row) => row.length));
          page.cleanup();
        }

        if (pageTexts.every((text) => text.trim().length === 0)) {
          throw new Error("No selectable text was found. Scanned pages require an OCR tool.");
        }
        setMissingTextPages(pagesWithoutText);
      }
      const getPageText = (index: number) => pageTexts[index] ||
        `[No selectable text detected on page ${index + 1}; scanned content may need OCR.]`;

      let output: Blob;
      const baseName = getBaseName(file.name);
      if (slug === "pdf-to-text") {
        output = new Blob([pageTexts.map((_, index) => `Page ${index + 1}\n${getPageText(index)}`).join("\n\n")], {
          type: "text/plain;charset=utf-8",
        });
        setOutputName(`${baseName}.txt`);
      } else if (slug === "pdf-to-markdown") {
        const markdown = pageTexts.map((_, index) => `## Page ${index + 1}\n\n${getPageText(index)}`).join("\n\n---\n\n");
        output = new Blob([markdown], { type: "text/markdown;charset=utf-8" });
        setOutputName(`${baseName}.md`);
      } else if (slug === "pdf-to-html") {
        const sections = pageTexts.map((text, index) =>
          `<section><h2>Page ${index + 1}</h2><pre>${escapeHtml(text || getPageText(index))}</pre></section>`,
        ).join("\n");
        const html = `<!doctype html><html lang="en"><meta charset="utf-8"><title>${escapeHtml(file.name)}</title><body><main><h1>${escapeHtml(file.name)}</h1>${sections}</main></body></html>`;
        output = new Blob([html], { type: "text/html;charset=utf-8" });
        setOutputName(`${baseName}.html`);
      } else if (slug === "pdf-to-csv" || slug === "extract-pdf-tables") {
        const header = ["Page", "Row", ...Array.from({ length: widestRow }, (_, index) => `Column ${index + 1}`)];
        const records = pageRows.flatMap((rows, pageIndex) =>
          rows.length
            ? rows.map((cells, rowIndex) => [String(pageIndex + 1), String(rowIndex + 1), ...cells])
            : [[String(pageIndex + 1), "1", getPageText(pageIndex)]],
        );
        const csv = [header, ...records]
          .map((row) => row.map(quoteCsvCell).join(","))
          .join("\r\n");
        output = new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" });
        setOutputName(`${baseName}${slug === "extract-pdf-tables" ? "-tables" : ""}.csv`);
      } else if (slug === "pdf-to-word") {
        const paragraphs = pageTexts.flatMap((text, index) => [
          new Paragraph({ text: `Page ${index + 1}`, heading: HeadingLevel.HEADING_1 }),
          ...(text || getPageText(index)).split("\n").filter(Boolean).map((line) => new Paragraph({ children: [new TextRun(line)] })),
        ]);
        const document = new Document({ sections: [{ children: paragraphs }] });
        output = await Packer.toBlob(document);
        setOutputName(`${baseName}.docx`);
      } else if (IMAGE_EXPORT_SLUGS.has(slug) || slug === "pdf-to-powerpoint") {
        const images = new JSZip();
        const slideImages: Array<{ data: Uint8Array; width: number; height: number }> = [];
        let outputSize = 0;

        for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
          setProgress(`Rendering page ${pageNumber} of ${pdf.numPages}...`);
          const page = await pdf.getPage(pageNumber);
          const baseViewport = page.getViewport({ scale: 1 });
          const scale = Math.min(1.7, 1800 / Math.max(baseViewport.width, baseViewport.height));
          const viewport = page.getViewport({ scale });
          const canvas = document.createElement("canvas");
          canvas.width = Math.ceil(viewport.width);
          canvas.height = Math.ceil(viewport.height);
          const context = canvas.getContext("2d");
          if (!context) {
            throw new Error("Your browser couldn't prepare the page image.");
          }
          await page.render({ canvas, canvasContext: context, viewport }).promise;

          if (slug === "pdf-to-powerpoint") {
            const blob = await getCanvasBlob(canvas, "image/png");
            outputSize += blob.size;
            if (outputSize > MAX_IMAGE_EXPORT_SIZE) {
              throw new Error("The generated images exceed the 100 MB output limit.");
            }
            slideImages.push({
              data: new Uint8Array(await blob.arrayBuffer()),
              width: canvas.width,
              height: canvas.height,
            });
          } else {
            const extension = slug === "pdf-to-jpg" ? "jpg" : "png";
            const mimeType = extension === "jpg" ? "image/jpeg" : "image/png";
            const blob = await getCanvasBlob(canvas, mimeType, extension === "jpg" ? 0.9 : undefined);
            outputSize += blob.size;
            if (outputSize > MAX_IMAGE_EXPORT_SIZE) {
              throw new Error("The generated images exceed the 100 MB output limit.");
            }
            images.file(`${baseName}-page-${String(pageNumber).padStart(3, "0")}.${extension}`, blob);
          }

          canvas.width = 0;
          canvas.height = 0;
          page.cleanup();
        }

        if (slug === "pdf-to-powerpoint") {
          const bytes = await createImageOnlyPptx(slideImages);
          const outputBytes = new Uint8Array(bytes.byteLength);
          outputBytes.set(bytes);
          output = new Blob([outputBytes], {
            type: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
          });
          setOutputName(`${baseName}-slides.pptx`);
        } else {
          const archive = await images.generateAsync({ type: "blob", compression: "DEFLATE" });
          output = archive;
          setOutputName(`${baseName}-${slug === "pdf-to-jpg" ? "jpg" : "png"}.zip`);
        }
      } else {
        throw new Error("This PDF export isn't available.");
      }

      setDownloadUrl(URL.createObjectURL(output));
      setProgress("Done. Your file was processed in this browser and is ready to download.");
    } catch (exportError) {
      setError(`Couldn't export this PDF: ${getErrorMessage(exportError)}`);
      setProgress("");
    } finally {
      if (loadingTask) {
        try {
          await loadingTask.destroy();
        } catch {
          setError((currentError) => currentError || "The PDF reader could not be closed cleanly.");
        }
      }
      setProcessing(false);
    }
  }

  const toolName = toolNames[slug] ?? "PDF export";
  const imageOnly = slug === "pdf-to-powerpoint";

  return (
    <section className="pdf-to-excel-tool" aria-labelledby="pdf-export-heading">
      <div className="converter-heading">
        <p className="eyebrow">Browser-side PDF tool</p>
        <h2 id="pdf-export-heading">{toolName}</h2>
        <p>
          {imageOnly
            ? "Create one static slide image per PDF page. The slide content is not individually editable."
            : IMAGE_EXPORT_SLUGS.has(slug)
              ? "Render PDF pages as images and download them together in a ZIP file."
                : slug === "extract-pdf-tables"
                  ? "Group positioned selectable text into table-like CSV rows. Review the result; complex tables may not retain their structure."
                  : "Extract selectable text from your PDF and download it in the chosen format."}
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
              {imageOnly
                ? "Each slide contains a page image, not editable text. Check the deck before use."
                : IMAGE_EXPORT_SLUGS.has(slug)
                  ? "The ZIP contains a rendered image for each page."
                  : slug === "extract-pdf-tables"
                    ? "The CSV contains table-like rows based on text positions, not verified table detection. Review it against the original."
                  : missingTextPages.length
                    ? `Pages ${missingTextPages.join(", ")} had no selectable text; those pages are marked in the export. Text order and formatting may differ from the original.`
                    : "Text order, tables and formatting may differ from the original; review the export."}
            </p>
            <a className="button button-light" href={downloadUrl} download={outputName}>
              Download {outputName}
            </a>
          </div>
        )}
      </div>

      <p className="converter-privacy">
        <strong>Privacy:</strong> Processing runs locally in your browser. This tool does not upload your PDF. Scanned pages without selectable text need OCR first.
      </p>
    </section>
  );
}
