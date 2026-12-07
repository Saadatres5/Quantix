"use client";

import JSZip from "jszip";
import { degrees, PDFDocument } from "pdf-lib";
import { useEffect, useState } from "react";

const MAX_FILE_SIZE = 25 * 1024 * 1024;
const MAX_TOTAL_FILE_SIZE = 100 * 1024 * 1024;
const MAX_PAGE_COUNT = 500;
const PDF_MIME_TYPE = "application/pdf";

const toolNames: Record<string, string> = {
  "merge-pdf": "Merge PDF",
  "split-pdf": "Split PDF",
  "extract-pdf-pages": "Extract PDF pages",
  "delete-pdf-pages": "Delete PDF pages",
  "rotate-pdf": "Rotate PDF pages",
  "reorder-pdf-pages": "Reorder PDF pages",
  "duplicate-pdf-pages": "Duplicate PDF pages",
  "crop-pdf": "Crop PDF pages",
  "add-blank-page": "Add a blank page",
};

type PageRange = {
  label: string;
  pages: number[];
};

function getBaseName(fileName: string) {
  return fileName.replace(/\.pdf$/i, "").replace(/[^a-z0-9._-]+/gi, "_") || "document";
}

function parsePageList(value: string, pageCount: number) {
  const pages: number[] = [];
  const tokens = value.split(",").map((token) => token.trim()).filter(Boolean);

  if (tokens.length === 0) {
    throw new Error("Enter at least one page number or range.");
  }

  for (const token of tokens) {
    const match = /^(\d+)(?:\s*-\s*(\d+))?$/.exec(token);
    if (!match) {
      throw new Error(`"${token}" isn't a valid page number or range.`);
    }

    const first = Number(match[1]);
    const last = Number(match[2] ?? match[1]);
    if (first < 1 || last > pageCount || first > last) {
      throw new Error(`Page numbers must be between 1 and ${pageCount}.`);
    }
    for (let page = first; page <= last; page += 1) {
      if (pages.includes(page)) {
        throw new Error(`Page ${page} is listed more than once.`);
      }
      pages.push(page);
    }
  }

  return pages;
}

function parsePageGroups(value: string, pageCount: number): PageRange[] {
  const groups = value.split(";").map((group) => group.trim()).filter(Boolean);
  if (groups.length === 0) {
    throw new Error("Enter at least one page range. Use semicolons to separate output files.");
  }
  return groups.map((group, index) => ({
    label: `part-${index + 1}`,
    pages: parsePageList(group, pageCount),
  }));
}

function getPdfBytes(document: PDFDocument) {
  return document.save({ useObjectStreams: true });
}

export function PdfOrganizationTool({ slug }: { slug: string }) {
  const [files, setFiles] = useState<File[]>([]);
  const [pageInput, setPageInput] = useState("");
  const [rotation, setRotation] = useState("90");
  const [cropMargin, setCropMargin] = useState("20");
  const [insertAfter, setInsertAfter] = useState("1");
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
    if (selectedFiles.length > 12) {
      setError("Choose no more than 12 PDF files at a time.");
      event.currentTarget.value = "";
      return;
    }
    const invalidFile = selectedFiles.find((file) =>
      !file.name.toLowerCase().endsWith(".pdf") && file.type !== PDF_MIME_TYPE,
    );
    if (invalidFile) {
      setError(`"${invalidFile.name}" isn't a PDF file.`);
      event.currentTarget.value = "";
      return;
    }
    const largeFile = selectedFiles.find((file) => file.size > MAX_FILE_SIZE);
    if (largeFile) {
      setError(`"${largeFile.name}" is larger than 25 MB.`);
      event.currentTarget.value = "";
      return;
    }
    if (selectedFiles.reduce((total, file) => total + file.size, 0) > MAX_TOTAL_FILE_SIZE) {
      setError("The selected PDFs exceed the 100 MB combined limit.");
      event.currentTarget.value = "";
      return;
    }
    if (slug === "merge-pdf" && selectedFiles.length < 2) {
      setError("Select at least two PDF files to merge.");
      return;
    }
    if (slug !== "merge-pdf" && selectedFiles.length !== 1) {
      setError("Choose one PDF file for this tool.");
      event.currentTarget.value = "";
      return;
    }

    setFiles(selectedFiles);
    event.currentTarget.value = "";
  }

  async function processPdf() {
    if (files.length === 0 || processing) {
      return;
    }

    setProcessing(true);
    setError("");
    setProgress("Opening your PDF in this browser...");
    setDownloadUrl("");

    try {
      let outputBytes: Uint8Array;
      let outputMimeType = PDF_MIME_TYPE;
      let outputFileName: string;

      if (slug === "merge-pdf") {
        const merged = await PDFDocument.create();
        let mergedPageCount = 0;
        for (const file of files) {
          setProgress(`Adding ${file.name}...`);
          const source = await PDFDocument.load(await file.arrayBuffer());
          mergedPageCount += source.getPageCount();
          if (mergedPageCount > MAX_PAGE_COUNT) {
            throw new Error(`The merged PDF would exceed the ${MAX_PAGE_COUNT}-page limit.`);
          }
          const pages = await merged.copyPages(source, source.getPageIndices());
          pages.forEach((page) => merged.addPage(page));
        }
        outputBytes = await getPdfBytes(merged);
        outputFileName = `${getBaseName(files[0].name)}-merged.pdf`;
      } else {
        const source = await PDFDocument.load(await files[0].arrayBuffer());
        const pageCount = source.getPageCount();
        if (pageCount === 0) {
          throw new Error("This PDF doesn't contain any pages.");
        }
        if (pageCount > MAX_PAGE_COUNT) {
          throw new Error(`This PDF has ${pageCount} pages. The current limit is ${MAX_PAGE_COUNT} pages.`);
        }
        const allIndices = source.getPageIndices();
        const baseName = getBaseName(files[0].name);
        setProgress(`Processing ${pageCount} page${pageCount === 1 ? "" : "s"}...`);

        if (slug === "split-pdf") {
          const groups = parsePageGroups(pageInput, pageCount);
          const archive = new JSZip();
          for (const group of groups) {
            const part = await PDFDocument.create();
            const copiedPages = await part.copyPages(source, group.pages.map((page) => page - 1));
            copiedPages.forEach((page) => part.addPage(page));
            archive.file(`${baseName}-${group.label}.pdf`, await getPdfBytes(part));
          }
          outputBytes = await archive.generateAsync({ type: "uint8array", compression: "DEFLATE" });
          outputMimeType = "application/zip";
          outputFileName = `${baseName}-split.zip`;
        } else if (slug === "extract-pdf-pages") {
          const pages = parsePageList(pageInput, pageCount);
          const extracted = await PDFDocument.create();
          const copiedPages = await extracted.copyPages(source, pages.map((page) => page - 1));
          copiedPages.forEach((page) => extracted.addPage(page));
          outputBytes = await getPdfBytes(extracted);
          outputFileName = `${baseName}-pages.pdf`;
        } else if (slug === "delete-pdf-pages") {
          const pagesToDelete = new Set(parsePageList(pageInput, pageCount).map((page) => page - 1));
          if (pagesToDelete.size >= pageCount) {
            throw new Error("At least one page must remain in the PDF.");
          }
          [...pagesToDelete].sort((a, b) => b - a).forEach((page) => source.removePage(page));
          outputBytes = await getPdfBytes(source);
          outputFileName = `${baseName}-edited.pdf`;
        } else if (slug === "rotate-pdf") {
          const degreesToRotate = Number(rotation);
          if (![90, 180, 270].includes(degreesToRotate)) {
            throw new Error("Choose a rotation of 90, 180 or 270 degrees.");
          }
          const pages = pageInput.trim()
            ? parsePageList(pageInput, pageCount).map((page) => page - 1)
            : allIndices;
          pages.forEach((index) => {
            const page = source.getPage(index);
            page.setRotation(degrees((page.getRotation().angle + degreesToRotate) % 360));
          });
          outputBytes = await getPdfBytes(source);
          outputFileName = `${baseName}-rotated.pdf`;
        } else if (slug === "reorder-pdf-pages") {
          const pages = parsePageList(pageInput, pageCount);
          if (pages.length !== pageCount || new Set(pages).size !== pageCount) {
            throw new Error(`List each page exactly once to reorder this ${pageCount}-page PDF.`);
          }
          const reordered = await PDFDocument.create();
          const copiedPages = await reordered.copyPages(source, pages.map((page) => page - 1));
          copiedPages.forEach((page) => reordered.addPage(page));
          outputBytes = await getPdfBytes(reordered);
          outputFileName = `${baseName}-reordered.pdf`;
        } else if (slug === "duplicate-pdf-pages") {
          const pages = parsePageList(pageInput, pageCount);
          if (pageCount + pages.length > MAX_PAGE_COUNT) {
            throw new Error(`Duplicating these pages would exceed the ${MAX_PAGE_COUNT}-page limit.`);
          }
          const copiedPages = await source.copyPages(source, pages.map((page) => page - 1));
          copiedPages.forEach((page) => source.addPage(page));
          outputBytes = await getPdfBytes(source);
          outputFileName = `${baseName}-duplicated.pdf`;
        } else if (slug === "crop-pdf") {
          const margin = Number(cropMargin);
          if (!Number.isFinite(margin) || margin < 0) {
            throw new Error("Enter a non-negative crop margin in points.");
          }
          const pages = pageInput.trim()
            ? parsePageList(pageInput, pageCount).map((page) => page - 1)
            : allIndices;
          for (const index of pages) {
            const page = source.getPage(index);
            const cropBox = page.getCropBox();
            if (margin * 2 >= cropBox.width || margin * 2 >= cropBox.height) {
              throw new Error(`The crop margin is too large for page ${index + 1}.`);
            }
            page.setCropBox(
              cropBox.x + margin,
              cropBox.y + margin,
              cropBox.width - margin * 2,
              cropBox.height - margin * 2,
            );
          }
          outputBytes = await getPdfBytes(source);
          outputFileName = `${baseName}-cropped.pdf`;
        } else if (slug === "add-blank-page") {
          if (pageCount >= MAX_PAGE_COUNT) {
            throw new Error(`The PDF already has the maximum of ${MAX_PAGE_COUNT} pages.`);
          }
          const pageIndex = Number(insertAfter);
          if (!Number.isInteger(pageIndex) || pageIndex < 0 || pageIndex > pageCount) {
            throw new Error(`Insert after a page from 0 to ${pageCount}; use 0 to insert at the beginning.`);
          }
          const referencePage = source.getPage(pageIndex === 0 ? 0 : pageIndex - 1);
          const { width, height } = referencePage.getSize();
          source.insertPage(pageIndex, [width, height]);
          outputBytes = await getPdfBytes(source);
          outputFileName = `${baseName}-with-blank-page.pdf`;
        } else {
          throw new Error("This PDF operation isn't available.");
        }
      }

      const blob = new Blob([new Uint8Array(outputBytes)], { type: outputMimeType });
      setDownloadUrl(URL.createObjectURL(blob));
      setOutputName(outputFileName);
      setProgress("Done. Your file was processed in this browser and is ready to download.");
    } catch (processingError) {
      const message = processingError instanceof Error
        ? processingError.message
        : "Check the selected PDF and try again.";
      setError(`Couldn't process this PDF: ${message}`);
      setProgress("");
    } finally {
      setProcessing(false);
    }
  }

  const isMerge = slug === "merge-pdf";
  const toolName = toolNames[slug] ?? "PDF page tool";
  const hasValidFileCount = isMerge ? files.length >= 2 : files.length === 1;
  const pageNumberInputLabel = slug === "split-pdf"
    ? "Page groups"
    : slug === "reorder-pdf-pages"
      ? "New page order"
      : slug === "duplicate-pdf-pages"
        ? "Pages to duplicate"
        : slug === "delete-pdf-pages"
          ? "Pages to delete"
          : "Pages";
  const showPageInput = [
    "split-pdf",
    "extract-pdf-pages",
    "delete-pdf-pages",
    "rotate-pdf",
    "reorder-pdf-pages",
    "duplicate-pdf-pages",
    "crop-pdf",
  ].includes(slug);

  return (
    <section className="pdf-to-excel-tool" aria-labelledby="pdf-organization-heading">
      <div className="converter-heading">
        <p className="eyebrow">Browser-side PDF tool</p>
        <h2 id="pdf-organization-heading">{toolName}</h2>
        <p>
          {isMerge
            ? "Choose two or more PDFs. They will be combined in the order selected."
            : "Select your PDF and options. The original file stays on your device."}
        </p>
      </div>

      <div className="converter-panel">
        <label className="pdf-file-picker">
          <input
            type="file"
            accept=".pdf,application/pdf"
            multiple={isMerge}
            onChange={chooseFiles}
            disabled={processing}
          />
          <span className="upload-symbol" aria-hidden="true">↑</span>
          <strong>{files.length ? files.map((file) => file.name).join(", ") : isMerge ? "Choose PDFs to merge" : "Choose a PDF"}</strong>
          <span>{isMerge ? "PDF only · Up to 12 files · 25 MB each · 100 MB total" : "PDF only · Up to 25 MB · 500 pages"}</span>
        </label>

        {showPageInput && (
          <label className="pdf-option-field">
            <span>{pageNumberInputLabel}</span>
            <input
              type="text"
              value={pageInput}
              onChange={(event) => setPageInput(event.target.value)}
              placeholder={slug === "split-pdf" ? "1-3; 4; 5-7" : slug === "reorder-pdf-pages" ? "3, 1, 2" : "1, 3-5"}
              disabled={processing}
            />
            <small>
              {slug === "split-pdf"
                ? "Use semicolons to make separate output PDFs; commas and hyphens select pages within each file."
                : slug === "reorder-pdf-pages"
                  ? "List every page exactly once in the order you want."
                  : slug === "rotate-pdf" || slug === "crop-pdf"
                    ? "Leave blank to apply to every page."
                    : "Use page numbers and ranges, for example 1, 3-5."}
            </small>
          </label>
        )}

        {slug === "rotate-pdf" && (
          <label className="pdf-option-field">
            <span>Rotation</span>
            <select value={rotation} onChange={(event) => setRotation(event.target.value)} disabled={processing}>
              <option value="90">90° clockwise</option>
              <option value="180">180°</option>
              <option value="270">270° clockwise</option>
            </select>
          </label>
        )}

        {slug === "crop-pdf" && (
          <label className="pdf-option-field">
            <span>Crop margin (points)</span>
            <input
              type="number"
              min="0"
              step="1"
              value={cropMargin}
              onChange={(event) => setCropMargin(event.target.value)}
              disabled={processing}
            />
            <small>Removes the same amount from all four sides of selected pages. 72 points equal 1 inch.</small>
          </label>
        )}

        {slug === "add-blank-page" && (
          <label className="pdf-option-field">
            <span>Insert after page</span>
            <input
              type="number"
              min="0"
              step="1"
              value={insertAfter}
              onChange={(event) => setInsertAfter(event.target.value)}
              disabled={processing}
            />
            <small>Enter 0 to add the blank page at the beginning.</small>
          </label>
        )}

        <button
          className="button button-dark convert-button"
          type="button"
          onClick={processPdf}
          disabled={!hasValidFileCount || processing}
        >
          {processing ? "Processing..." : toolName}
          <span aria-hidden="true">↗</span>
        </button>

        {progress && <p className="conversion-progress" role="status">{progress}</p>}
        {error && <p className="conversion-error" role="alert">{error}</p>}
        {downloadUrl && (
          <div className="conversion-result">
            <p>Your processed file is ready. Open it and check the pages before sharing.</p>
            <a className="button button-light" href={downloadUrl} download={outputName}>
              Download {outputName}
            </a>
          </div>
        )}
      </div>

      <p className="converter-privacy">
        <strong>Privacy:</strong> Processing runs locally in your browser. This tool does not upload your PDF. Check the result; complex features such as forms, bookmarks and digital signatures may not be retained.
      </p>
    </section>
  );
}
