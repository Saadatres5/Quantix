"use client";

import ExcelJS from "exceljs";
import { useEffect, useRef, useState } from "react";
import { groupItemsIntoRows, isPdfTextItem, type PositionedText } from "@/lib/pdf-text";

const MAX_FILE_SIZE = 25 * 1024 * 1024;
const MAX_PAGES = 100;
const MAX_COLUMNS = 20;
const XLSX_MIME_TYPE = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

type ExtractedRow = {
  page: number;
  row: number;
  cells: string[];
  source: "Text" | "OCR";
};

type ProgressState = {
  message: string;
  percentage: number;
};

function getColumnName(columnNumber: number) {
  let name = "";
  let number = columnNumber;

  while (number > 0) {
    const remainder = (number - 1) % 26;
    name = String.fromCharCode(65 + remainder) + name;
    number = Math.floor((number - 1) / 26);
  }

  return name;
}

function getErrorMessage(error: unknown) {
  if (error instanceof Error && error.name === "PasswordException") {
    return "This PDF is password-protected. Use an unprotected PDF and try again.";
  }
  if (error instanceof Error) {
    return `Couldn't convert this PDF: ${error.message}`;
  }
  return "Couldn't convert this PDF. Check the file and try again.";
}

export function PdfToExcel({ initialOcr = false }: { initialOcr?: boolean }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [useOcr, setUseOcr] = useState(initialOcr);
  const [processing, setProcessing] = useState(false);
  const [progress, setProgress] = useState<ProgressState | null>(null);
  const [error, setError] = useState("");
  const [downloadUrl, setDownloadUrl] = useState("");
  const [outputName, setOutputName] = useState("");
  const [rowCount, setRowCount] = useState(0);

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
    setDownloadUrl("");
    setProgress(null);
    setRowCount(0);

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
  }

  async function convertPdf() {
    if (!file || processing) {
      return;
    }

    setProcessing(true);
    setError("");
    setDownloadUrl("");
    setProgress({ message: "Opening your PDF in this browser...", percentage: 2 });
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
      if (pdfDocument.numPages > MAX_PAGES) {
        throw new Error(`This PDF has ${pdfDocument.numPages} pages. The current limit is ${MAX_PAGES} pages.`);
      }

      const extractedRows: ExtractedRow[] = [];
      const pagesWithoutText: number[] = [];
      let textRowCount = 0;
      let ocrRowCount = 0;

      for (let pageNumber = 1; pageNumber <= pdfDocument.numPages; pageNumber += 1) {
        setProgress({
          message: `Reading page ${pageNumber} of ${pdfDocument.numPages}...`,
          percentage: Math.max(4, Math.round(((pageNumber - 1) / pdfDocument.numPages) * 90)),
        });

        const page = await pdfDocument.getPage(pageNumber);
        const textContent = await page.getTextContent();
        const positionedText: PositionedText[] = textContent.items.flatMap((item) => {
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

        const pageTextLength = positionedText.reduce((length, item) => length + item.text.trim().length, 0);
        let pageRows = groupItemsIntoRows(positionedText, "descending");
        let source: ExtractedRow["source"] = "Text";

        if (pageTextLength < 12 && useOcr) {
          if (!ocrWorker) {
            setProgress({ message: "Loading the English OCR engine...", percentage: 5 });
            const { createWorker } = await import("tesseract.js");
            ocrWorker = await createWorker("eng", 1, {
              logger: ({ status, progress: engineProgress }) => {
                if (status === "recognizing text") {
                  setProgress({
                    message: `Recognizing scanned page ${activeOcrPage} of ${pdfDocument?.numPages ?? 0}...`,
                    percentage: Math.min(
                      95,
                      Math.max(5, Math.round(((activeOcrPage - 1 + engineProgress) / (pdfDocument?.numPages ?? 1)) * 90)),
                    ),
                  });
                }
              },
            });
          }

          activeOcrPage = pageNumber;
          const baseViewport = page.getViewport({ scale: 1 });
          const scale = Math.min(1.7, 2400 / Math.max(baseViewport.width, baseViewport.height));
          const viewport = page.getViewport({ scale });
          const canvas = document.createElement("canvas");
          canvas.width = Math.ceil(viewport.width);
          canvas.height = Math.ceil(viewport.height);
          const context = canvas.getContext("2d");
          if (!context) {
            throw new Error("Your browser couldn't prepare the page for OCR.");
          }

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
          pageRows = groupItemsIntoRows(recognizedItems, "ascending");
          source = "OCR";
          canvas.width = 0;
          canvas.height = 0;
          if (pageRows.length === 0) {
            pagesWithoutText.push(pageNumber);
          }
        } else if (pageTextLength < 12) {
          pagesWithoutText.push(pageNumber);
        }

        pageRows.forEach((cells, rowIndex) => {
          extractedRows.push({ page: pageNumber, row: rowIndex + 1, cells, source });
          if (source === "OCR") {
            ocrRowCount += 1;
          } else {
            textRowCount += 1;
          }
        });
        page.cleanup();
      }

      if (pagesWithoutText.length > 0 && !useOcr) {
        throw new Error(`No selectable text was found on page${pagesWithoutText.length === 1 ? "" : "s"} ${pagesWithoutText.join(", ")}. Enable OCR for scanned pages and try again.`);
      }

      if (extractedRows.length === 0) {
        throw new Error(useOcr
          ? "No readable text was found. The scan may be too faint, rotated or written in a language other than English."
          : "No selectable text was found. Enable OCR for scanned pages and try again.");
      }

      setProgress({ message: "Building your Excel workbook...", percentage: 96 });
      const workbook = new ExcelJS.Workbook();
      workbook.creator = "QuantixTools — browser-side PDF to Excel beta";
      workbook.subject = "Text extracted from a user-selected PDF";
      const worksheet = workbook.addWorksheet("Extracted rows");
      const widestRow = Math.max(1, ...extractedRows.map((row) => row.cells.length));
      const columnCount = Math.min(MAX_COLUMNS, widestRow) + 2;
      const headers = ["Page", "Row", ...Array.from({ length: columnCount - 2 }, (_, index) => `Column ${index + 1}`)];
      worksheet.addRow(headers);
      worksheet.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
      worksheet.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF2F6D55" } };
      worksheet.views = [{ state: "frozen", ySplit: 1 }];
      worksheet.autoFilter = `A1:${getColumnName(columnCount)}1`;
      worksheet.columns = [
        { width: 10 },
        { width: 9 },
        ...Array.from({ length: columnCount - 2 }, () => ({ width: 24 })),
      ];

      for (const row of extractedRows) {
        const cells = row.cells.slice(0, MAX_COLUMNS);
        if (row.cells.length > MAX_COLUMNS) {
          cells[MAX_COLUMNS - 1] = `${cells[MAX_COLUMNS - 1] ?? ""} ${row.cells.slice(MAX_COLUMNS).join(" ")}`.trim();
        }
        worksheet.addRow([row.page, row.row, ...cells]);
      }

      const notes = workbook.addWorksheet("Read me");
      notes.addRows([
        ["QuantixTools PDF to Excel beta"],
        ["Review the extracted rows and columns against the original PDF before relying on them."],
        ["PDF text extraction and OCR can miss, misread, or misalign content. This workbook is not a verified accounting record."],
        ["PDF text rows", textRowCount],
        ["OCR rows", ocrRowCount],
        ["OCR language", ocrRowCount > 0 ? "English" : "Not used"],
        ["Pages without recognized text", pagesWithoutText.length ? pagesWithoutText.join(", ") : "None"],
        ["Processing", "The PDF was processed in your browser. It was not uploaded by this tool."],
      ]);
      notes.getColumn(1).width = 110;
      notes.getColumn(2).width = 24;
      notes.getRow(1).font = { bold: true, size: 14 };
      notes.getColumn(1).alignment = { wrapText: true, vertical: "top" };

      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([new Uint8Array(buffer)], { type: XLSX_MIME_TYPE });
      const objectUrl = URL.createObjectURL(blob);
      const safeBaseName = file.name.replace(/\.pdf$/i, "").replace(/[^a-z0-9._-]+/gi, "_") || "document";
      setOutputName(`${safeBaseName}-extracted.xlsx`);
      setDownloadUrl(objectUrl);
      setRowCount(extractedRows.length);
      setProgress({
        message: pagesWithoutText.length
          ? `Ready — ${extractedRows.length} rows extracted. Pages ${pagesWithoutText.join(", ")} had no recognized text; review the workbook carefully.`
          : `Ready — ${extractedRows.length} rows extracted. Review the workbook before use.`,
        percentage: 100,
      });
    } catch (conversionError) {
      setError(getErrorMessage(conversionError));
      setProgress(null);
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

  return (
    <section className="pdf-to-excel-tool" aria-labelledby="pdf-to-excel-heading">
      <div className="converter-heading">
        <p className="eyebrow">Browser-side beta</p>
        <h2 id="pdf-to-excel-heading">{initialOcr ? "Convert your scanned PDF to Excel" : "Convert your PDF to Excel"}</h2>
        <p>
          {initialOcr
            ? "Use English OCR to recognize scanned pages and export table-like rows into an editable spreadsheet."
            : "Extract selectable text and table-like rows into an editable spreadsheet. Review the result against your source document."}
        </p>
      </div>

      <div className="converter-panel">
        <label className="pdf-file-picker">
          <input
            ref={inputRef}
            type="file"
            accept=".pdf,application/pdf"
            onChange={chooseFile}
            disabled={processing}
          />
          <span className="upload-symbol" aria-hidden="true">↑</span>
          <strong>{file ? file.name : "Choose a PDF to convert"}</strong>
          <span>{file ? `${(file.size / (1024 * 1024)).toFixed(2)} MB` : "PDF only · Up to 25 MB · 100 pages"}</span>
        </label>

        <label className="ocr-option">
          <input
            type="checkbox"
            checked={useOcr}
            onChange={(event) => setUseOcr(event.target.checked)}
            disabled={processing || initialOcr}
          />
          <span>
            <strong>Use OCR for scanned pages</strong>
            <small>English OCR engine and language data download from jsDelivr when needed. Your PDF stays in this browser.</small>
          </span>
        </label>

        <button className="button button-dark convert-button" type="button" onClick={convertPdf} disabled={!file || processing}>
          {processing ? "Converting..." : "Convert to Excel"}
          <span aria-hidden="true">↗</span>
        </button>

        {progress && (
          <div className="conversion-progress" role="status" aria-live="polite">
            <div className="progress-track"><span style={{ width: `${progress.percentage}%` }} /></div>
            <p>{progress.message}</p>
          </div>
        )}
        {error && <p className="conversion-error" role="alert">{error}</p>}
        {downloadUrl && (
          <div className="conversion-result">
            <p>{rowCount} rows are ready. Please check the spreadsheet against the original PDF.</p>
            <a className="button button-light" href={downloadUrl} download={outputName}>Download {outputName}</a>
          </div>
        )}
      </div>

      <p className="converter-privacy">
        <strong>Privacy:</strong> The PDF is processed locally in your browser and is not uploaded. If OCR is enabled, your browser separately downloads the OCR engine and English language data from jsDelivr; that provider may receive your IP address. OCR and table alignment can be inaccurate, so always review the output.
      </p>
    </section>
  );
}
