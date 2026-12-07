"use client";

import { degrees, PDFDocument, rgb, StandardFonts } from "pdf-lib";
import { useEffect, useState } from "react";

const MAX_FILE_SIZE = 25 * 1024 * 1024;
const MAX_PAGE_COUNT = 500;
const MAX_OUTPUT_SIZE = 100 * 1024 * 1024;

const toolNames: Record<string, string> = {
  "add-page-numbers": "Add page numbers",
  "watermark-pdf": "Add a watermark",
};

function getBaseName(fileName: string) {
  return fileName.replace(/\.pdf$/i, "").replace(/[^a-z0-9._-]+/gi, "_") || "document";
}

export function PdfMarkupTools({ slug }: { slug: string }) {
  const [file, setFile] = useState<File | null>(null);
  const [watermark, setWatermark] = useState("");
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState("");
  const [error, setError] = useState("");
  const [downloadUrl, setDownloadUrl] = useState("");
  const [outputName, setOutputName] = useState("");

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

  async function processPdf() {
    if (!file || processing) {
      return;
    }
    if (slug === "watermark-pdf" && !watermark.trim()) {
      setError("Enter the watermark text first.");
      return;
    }

    setProcessing(true);
    setError("");
    setProgress("Opening your PDF in this browser...");
    setDownloadUrl("");

    try {
      const document = await PDFDocument.load(await file.arrayBuffer());
      const pages = document.getPages();
      if (pages.length === 0) {
        throw new Error("This PDF doesn't contain any pages.");
      }
      if (pages.length > MAX_PAGE_COUNT) {
        throw new Error(`This PDF has ${pages.length} pages. The current limit is ${MAX_PAGE_COUNT} pages.`);
      }

      const font = await document.embedFont(StandardFonts.Helvetica);
      const text = watermark.trim();
      if (slug === "watermark-pdf") {
        try {
          font.encodeText(text);
        } catch {
          throw new Error("The watermark contains characters this PDF writer cannot embed. Use standard Latin characters.");
        }
      }

      for (const [index, page] of pages.entries()) {
        setProgress(`Updating page ${index + 1} of ${pages.length}...`);
        const { width, height } = page.getSize();
        if (slug === "add-page-numbers") {
          const label = `${index + 1} / ${pages.length}`;
          const fontSize = 10;
          const textWidth = font.widthOfTextAtSize(label, fontSize);
          page.drawText(label, {
            x: Math.max(12, width - textWidth - 24),
            y: 18,
            size: fontSize,
            font,
            color: rgb(0.25, 0.3, 0.26),
          });
        } else if (slug === "watermark-pdf") {
          const fontSize = Math.min(42, Math.max(18, width * 0.07));
          const textWidth = font.widthOfTextAtSize(text, fontSize);
          const fittedFontSize = textWidth > width * 0.72 ? fontSize * (width * 0.72 / textWidth) : fontSize;
          const fittedWidth = font.widthOfTextAtSize(text, fittedFontSize);
          page.drawText(text, {
            x: (width - fittedWidth) / 2,
            y: height / 2,
            size: fittedFontSize,
            font,
            color: rgb(0.45, 0.48, 0.45),
            opacity: 0.25,
            rotate: degrees(45),
          });
        } else {
          throw new Error("This PDF editing tool isn't available.");
        }
      }

      setProgress("Preparing the PDF download...");
      const bytes = await document.save();
      if (bytes.byteLength > MAX_OUTPUT_SIZE) {
        throw new Error("The generated PDF exceeds the 100 MB output limit.");
      }
      const outputBytes = new Uint8Array(bytes.byteLength);
      outputBytes.set(bytes);
      const suffix = slug === "add-page-numbers" ? "numbered" : "watermarked";
      const output = new Blob([outputBytes], { type: "application/pdf" });
      setOutputName(`${getBaseName(file.name)}-${suffix}.pdf`);
      setDownloadUrl(URL.createObjectURL(output));
      setProgress("Done. Your PDF was updated in this browser and is ready to download.");
    } catch (processError) {
      setError(`Couldn't update this PDF: ${processError instanceof Error ? processError.message : "Check the selected PDF and try again."}`);
      setProgress("");
    } finally {
      setProcessing(false);
    }
  }

  const isWatermarkTool = slug === "watermark-pdf";
  const toolName = toolNames[slug] ?? "Edit PDF";

  return (
    <section className="pdf-to-excel-tool" aria-labelledby="pdf-markup-heading">
      <div className="converter-heading">
        <p className="eyebrow">Browser-side PDF tool</p>
        <h2 id="pdf-markup-heading">{toolName}</h2>
        <p>
          {isWatermarkTool
            ? "Place a light, diagonal text watermark on every page."
            : "Add a page number to the bottom-right corner of every page."}
        </p>
      </div>

      <div className="converter-panel">
        <label className="pdf-file-picker">
          <input type="file" accept=".pdf,application/pdf" onChange={chooseFile} disabled={processing} />
          <span className="upload-symbol" aria-hidden="true">↑</span>
          <strong>{file ? file.name : "Choose a PDF"}</strong>
          <span>PDF only · Up to 25 MB · 500 pages</span>
        </label>

        {isWatermarkTool && (
          <label className="pdf-option-field">
            Watermark text
            <input
              type="text"
              maxLength={100}
              value={watermark}
              onChange={(event) => {
                setWatermark(event.currentTarget.value);
                setError("");
              }}
              disabled={processing}
              placeholder="For example: DRAFT"
            />
            <small>Printed on all pages in a light diagonal style. Avoid sensitive information.</small>
          </label>
        )}

        <button className="button button-dark convert-button" type="button" onClick={processPdf} disabled={!file || processing}>
          {processing ? "Processing..." : toolName}
          <span aria-hidden="true">↗</span>
        </button>

        {progress && <p className="conversion-progress" role="status">{progress}</p>}
        {error && <p className="conversion-error" role="alert">{error}</p>}
        {downloadUrl && (
          <div className="conversion-result">
            <p>
              {isWatermarkTool
                ? "The watermark is visible but not a security feature. Review the output and do not use it to conceal content."
                : "Page numbers were added as text. Saving may invalidate existing digital signatures; review the PDF before sharing."}
            </p>
            <a className="button button-light" href={downloadUrl} download={outputName}>
              Download {outputName}
            </a>
          </div>
        )}
      </div>

      <p className="converter-privacy">
        <strong>Privacy:</strong> Processing runs locally in your browser. This tool does not upload your PDF.
      </p>
    </section>
  );
}
