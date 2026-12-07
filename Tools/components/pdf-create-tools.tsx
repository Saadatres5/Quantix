"use client";

import { PDFDocument, StandardFonts } from "pdf-lib";
import { useEffect, useState } from "react";

const MAX_IMAGE_COUNT = 25;
const MAX_IMAGE_TOTAL_SIZE = 25 * 1024 * 1024;
const MAX_IMAGE_PIXELS = 30_000_000;
const MAX_TEXT_SIZE = 2 * 1024 * 1024;
const MAX_TEXT_CHARACTERS = 250_000;
const MAX_TEXT_PAGES = 100;
const PAGE_WIDTH = 595.28;
const PAGE_HEIGHT = 841.89;
const PAGE_MARGIN = 48;
const FONT_SIZE = 11;
const LINE_HEIGHT = 15;

const toolNames: Record<string, string> = {
  "jpg-to-pdf": "JPG to PDF",
  "png-to-pdf": "PNG to PDF",
  "text-to-pdf": "Text to PDF",
};

function getBaseName(fileName: string) {
  return fileName.replace(/\.[^.]+$/, "").replace(/[^a-z0-9._-]+/gi, "_") || "document";
}

function wrapTextLine(text: string, font: Awaited<ReturnType<PDFDocument["embedFont"]>>, maxWidth: number) {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";

  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    try {
      if (font.widthOfTextAtSize(candidate, FONT_SIZE) <= maxWidth) {
        line = candidate;
        continue;
      }
    } catch {
      throw new Error("This text contains characters that the PDF writer cannot embed. Use standard Latin characters and try again.");
    }

    if (line) {
      lines.push(line);
      line = "";
    }
    let chunk = "";
    for (const character of Array.from(word)) {
      try {
        if (font.widthOfTextAtSize(`${chunk}${character}`, FONT_SIZE) > maxWidth && chunk) {
          lines.push(chunk);
          chunk = character;
        } else {
          chunk += character;
        }
      } catch {
        throw new Error("This text contains characters that the PDF writer cannot embed. Use standard Latin characters and try again.");
      }
    }
    line = chunk;
  }

  if (line || lines.length === 0) {
    lines.push(line);
  }
  return lines;
}

export function PdfCreateTools({ slug }: { slug: string }) {
  const [files, setFiles] = useState<File[]>([]);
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

  function chooseFiles(event: React.ChangeEvent<HTMLInputElement>) {
    const selectedFiles = Array.from(event.currentTarget.files ?? []);
    setError("");
    setProgress("");
    setDownloadUrl("");
    setFiles([]);

    if (selectedFiles.length === 0) {
      return;
    }

    if (slug === "text-to-pdf") {
      const file = selectedFiles[0];
      if (selectedFiles.length !== 1 || (!file.name.toLowerCase().endsWith(".txt") && file.type !== "text/plain")) {
        setError("Choose one plain text (.txt) file.");
        event.currentTarget.value = "";
        return;
      }
      if (file.size > MAX_TEXT_SIZE) {
        setError("The text file exceeds the 2 MB limit.");
        event.currentTarget.value = "";
        return;
      }
    } else {
      if (selectedFiles.length > MAX_IMAGE_COUNT) {
        setError(`Choose no more than ${MAX_IMAGE_COUNT} images.`);
        event.currentTarget.value = "";
        return;
      }
      const expectedType = slug === "jpg-to-pdf" ? "image/jpeg" : "image/png";
      const expectedExtension = slug === "jpg-to-pdf" ? /\.(jpe?g)$/i : /\.png$/i;
      const unsupportedFile = selectedFiles.find((file) =>
        file.type !== expectedType && !expectedExtension.test(file.name),
      );
      if (unsupportedFile) {
        setError(`"${unsupportedFile.name}" isn't a supported ${slug === "jpg-to-pdf" ? "JPG" : "PNG"} image.`);
        event.currentTarget.value = "";
        return;
      }
      if (selectedFiles.reduce((total, file) => total + file.size, 0) > MAX_IMAGE_TOTAL_SIZE) {
        setError("The selected images exceed the 25 MB combined limit.");
        event.currentTarget.value = "";
        return;
      }
    }

    setFiles(selectedFiles);
    event.currentTarget.value = "";
  }

  async function createPdf() {
    if (files.length === 0 || processing) {
      return;
    }

    setProcessing(true);
    setError("");
    setProgress("Creating your PDF in this browser...");
    setDownloadUrl("");

    try {
      const document = await PDFDocument.create();
      let filename: string;

      if (slug === "text-to-pdf") {
        const text = (await files[0].text()).replace(/\r\n?/g, "\n");
        if (text.length > MAX_TEXT_CHARACTERS) {
          throw new Error("The text file exceeds the 250,000-character limit.");
        }

        const font = await document.embedFont(StandardFonts.Helvetica);
        const maxWidth = PAGE_WIDTH - PAGE_MARGIN * 2;
        const lines = text.split("\n").flatMap((line) =>
          line ? wrapTextLine(line, font, maxWidth) : [""],
        );
        if (lines.length > MAX_TEXT_PAGES * Math.floor((PAGE_HEIGHT - PAGE_MARGIN * 2) / LINE_HEIGHT)) {
          throw new Error(`The text is too long. The limit is ${MAX_TEXT_PAGES} pages.`);
        }

        let page = document.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
        let y = PAGE_HEIGHT - PAGE_MARGIN;
        for (const [index, line] of lines.entries()) {
          if (y < PAGE_MARGIN) {
            page = document.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
            y = PAGE_HEIGHT - PAGE_MARGIN;
          }
          if (line) {
            page.drawText(line, { x: PAGE_MARGIN, y, size: FONT_SIZE, font });
          }
          y -= LINE_HEIGHT;
          if (index > 0 && index % 1000 === 0) {
            setProgress(`Laying out text line ${index + 1} of ${lines.length}...`);
          }
        }
        filename = `${getBaseName(files[0].name)}.pdf`;
      } else {
        let totalPixels = 0;
        for (const [index, file] of files.entries()) {
          setProgress(`Adding image ${index + 1} of ${files.length}...`);
          const bitmap = await createImageBitmap(file);
          const pixelCount = bitmap.width * bitmap.height;
          bitmap.close();
          totalPixels += pixelCount;
          if (totalPixels > MAX_IMAGE_PIXELS) {
            throw new Error("The selected images exceed the 30-megapixel combined limit.");
          }

          const bytes = await file.arrayBuffer();
          const image = slug === "jpg-to-pdf"
            ? await document.embedJpg(bytes)
            : await document.embedPng(bytes);
          const isLandscape = image.width > image.height;
          const pageWidth = isLandscape ? PAGE_HEIGHT : PAGE_WIDTH;
          const pageHeight = isLandscape ? PAGE_WIDTH : PAGE_HEIGHT;
          const scale = Math.min(
            (pageWidth - PAGE_MARGIN * 2) / image.width,
            (pageHeight - PAGE_MARGIN * 2) / image.height,
          );
          const width = image.width * scale;
          const height = image.height * scale;
          const page = document.addPage([pageWidth, pageHeight]);
          page.drawImage(image, {
            x: (pageWidth - width) / 2,
            y: (pageHeight - height) / 2,
            width,
            height,
          });
        }
        filename = `${getBaseName(files[0].name)}${files.length > 1 ? "-images" : ""}.pdf`;
      }

      setProgress("Preparing the PDF download...");
      const bytes = await document.save();
      if (bytes.byteLength > 100 * 1024 * 1024) {
        throw new Error("The generated PDF exceeds the 100 MB output limit.");
      }
      const outputBytes = new Uint8Array(bytes.byteLength);
      outputBytes.set(bytes);
      const output = new Blob([outputBytes], { type: "application/pdf" });
      setOutputName(filename);
      setDownloadUrl(URL.createObjectURL(output));
      setProgress("Done. Your PDF was created in this browser and is ready to download.");
    } catch (createError) {
      setError(`Couldn't create the PDF: ${createError instanceof Error ? createError.message : "Check the selected file and try again."}`);
      setProgress("");
    } finally {
      setProcessing(false);
    }
  }

  const isTextTool = slug === "text-to-pdf";
  const toolName = toolNames[slug] ?? "Create PDF";
  const accept = isTextTool ? ".txt,text/plain" : slug === "jpg-to-pdf" ? ".jpg,.jpeg,image/jpeg" : ".png,image/png";

  return (
    <section className="pdf-to-excel-tool" aria-labelledby="pdf-create-heading">
      <div className="converter-heading">
        <p className="eyebrow">Browser-side PDF tool</p>
        <h2 id="pdf-create-heading">{toolName}</h2>
        <p>
          {isTextTool
            ? "Create a simple, paginated PDF from a plain text file."
            : "Place each image on an A4 page and download the resulting PDF."}
        </p>
      </div>

      <div className="converter-panel">
        <label className="pdf-file-picker">
          <input
            type="file"
            accept={accept}
            multiple={!isTextTool}
            onChange={chooseFiles}
            disabled={processing}
          />
          <span className="upload-symbol" aria-hidden="true">↑</span>
          <strong>{files.length === 1 ? files[0].name : files.length ? `${files.length} files selected` : isTextTool ? "Choose a text file" : "Choose images"}</strong>
          <span>
            {isTextTool
              ? "TXT only · Up to 2 MB · 250,000 characters · 100 pages"
              : `${slug === "jpg-to-pdf" ? "JPG" : "PNG"} only · Up to ${MAX_IMAGE_COUNT} images · 25 MB combined`}
          </span>
        </label>

        <button className="button button-dark convert-button" type="button" onClick={createPdf} disabled={files.length === 0 || processing}>
          {processing ? "Processing..." : toolName}
          <span aria-hidden="true">↗</span>
        </button>

        {progress && <p className="conversion-progress" role="status">{progress}</p>}
        {error && <p className="conversion-error" role="alert">{error}</p>}
        {downloadUrl && (
          <div className="conversion-result">
            <p>
              {isTextTool
                ? "The file was laid out with a standard font. Review page breaks and characters before sharing."
                : "Each image is scaled to fit one page while preserving its aspect ratio. Review the PDF before sharing."}
            </p>
            <a className="button button-light" href={downloadUrl} download={outputName}>
              Download {outputName}
            </a>
          </div>
        )}
      </div>

      <p className="converter-privacy">
        <strong>Privacy:</strong> Processing runs locally in your browser. These tools do not upload your files.
      </p>
    </section>
  );
}
