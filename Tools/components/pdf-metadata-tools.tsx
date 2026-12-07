"use client";

import { PDFDocument, PDFName, PDFRef } from "pdf-lib";
import { useEffect, useState } from "react";

const MAX_FILE_SIZE = 25 * 1024 * 1024;
const MAX_PAGE_COUNT = 500;
const MAX_OUTPUT_SIZE = 100 * 1024 * 1024;

const toolNames: Record<string, string> = {
  "edit-pdf-metadata": "Edit PDF metadata",
  "remove-pdf-metadata": "Remove PDF metadata",
};

type MetadataFields = {
  title: string;
  author: string;
  subject: string;
  keywords: string;
};

const emptyMetadata: MetadataFields = {
  title: "",
  author: "",
  subject: "",
  keywords: "",
};

function getBaseName(fileName: string) {
  return fileName.replace(/\.pdf$/i, "").replace(/[^a-z0-9._-]+/gi, "_") || "document";
}

function removeMetadata(document: PDFDocument) {
  const infoReference = document.context.trailerInfo.Info;
  if (infoReference instanceof PDFRef) {
    document.context.delete(infoReference);
  }
  document.context.trailerInfo.Info = undefined;

  const metadataName = PDFName.of("Metadata");
  const metadataReference = document.catalog.get(metadataName);
  if (metadataReference instanceof PDFRef) {
    document.context.delete(metadataReference);
  }
  document.catalog.delete(metadataName);
  document.catalog.delete(PDFName.of("Lang"));
  document.context.trailerInfo.ID = undefined;
}

export function PdfMetadataTools({ slug }: { slug: string }) {
  const [file, setFile] = useState<File | null>(null);
  const [metadata, setMetadata] = useState<MetadataFields>(emptyMetadata);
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

  async function chooseFile(event: React.ChangeEvent<HTMLInputElement>) {
    const nextFile = event.currentTarget.files?.[0] ?? null;
    setError("");
    setProgress("");
    setDownloadUrl("");
    setMetadata(emptyMetadata);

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
    if (slug === "edit-pdf-metadata") {
      setProcessing(true);
      setProgress("Reading current document properties...");
      try {
        const document = await PDFDocument.load(await nextFile.arrayBuffer(), { updateMetadata: false });
        setMetadata({
          title: document.getTitle() ?? "",
          author: document.getAuthor() ?? "",
          subject: document.getSubject() ?? "",
          keywords: document.getKeywords() ?? "",
        });
        setProgress("Properties loaded. Edit the fields and save your changes.");
      } catch (readError) {
        setError(`Couldn't read this PDF's properties: ${readError instanceof Error ? readError.message : "Check the selected PDF and try again."}`);
        setFile(null);
        setProgress("");
      } finally {
        setProcessing(false);
      }
    }
  }

  async function processPdf() {
    if (!file || processing) {
      return;
    }

    setProcessing(true);
    setError("");
    setProgress("Updating your PDF in this browser...");
    setDownloadUrl("");

    try {
      const isRemovalTool = slug === "remove-pdf-metadata";
      const document = await PDFDocument.load(await file.arrayBuffer(), {
        updateMetadata: !isRemovalTool,
      });
      if (document.getPageCount() > MAX_PAGE_COUNT) {
        throw new Error(`This PDF has ${document.getPageCount()} pages. The current limit is ${MAX_PAGE_COUNT} pages.`);
      }

      if (isRemovalTool) {
        removeMetadata(document);
      } else if (slug === "edit-pdf-metadata") {
        document.setTitle(metadata.title.trim());
        document.setAuthor(metadata.author.trim());
        document.setSubject(metadata.subject.trim());
        document.setKeywords(metadata.keywords.split(",").map((keyword) => keyword.trim()).filter(Boolean));
        document.setModificationDate(new Date());
      } else {
        throw new Error("This PDF metadata tool isn't available.");
      }

      const bytes = await document.save();
      if (bytes.byteLength > MAX_OUTPUT_SIZE) {
        throw new Error("The generated PDF exceeds the 100 MB output limit.");
      }
      const outputBytes = new Uint8Array(bytes.byteLength);
      outputBytes.set(bytes);
      const suffix = isRemovalTool ? "metadata-removed" : "metadata-edited";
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

  const isRemovalTool = slug === "remove-pdf-metadata";
  const toolName = toolNames[slug] ?? "PDF metadata";

  function updateField(field: keyof MetadataFields, value: string) {
    setMetadata((current) => ({ ...current, [field]: value }));
  }

  return (
    <section className="pdf-to-excel-tool" aria-labelledby="pdf-metadata-heading">
      <div className="converter-heading">
        <p className="eyebrow">Browser-side PDF tool</p>
        <h2 id="pdf-metadata-heading">{toolName}</h2>
        <p>
          {isRemovalTool
            ? "Remove standard document properties, the XMP metadata stream and the PDF file identifier."
            : "View and update the title, author, subject and keywords stored in your PDF."}
        </p>
      </div>

      <div className="converter-panel">
        <label className="pdf-file-picker">
          <input type="file" accept=".pdf,application/pdf" onChange={chooseFile} disabled={processing} />
          <span className="upload-symbol" aria-hidden="true">↑</span>
          <strong>{file ? file.name : "Choose a PDF"}</strong>
          <span>PDF only · Up to 25 MB · 500 pages</span>
        </label>

        {!isRemovalTool && (
          <div aria-label="PDF metadata fields">
            <label className="pdf-option-field">
              Title
              <input value={metadata.title} maxLength={300} onChange={(event) => updateField("title", event.currentTarget.value)} disabled={processing || !file} />
            </label>
            <label className="pdf-option-field">
              Author
              <input value={metadata.author} maxLength={200} onChange={(event) => updateField("author", event.currentTarget.value)} disabled={processing || !file} />
            </label>
            <label className="pdf-option-field">
              Subject
              <input value={metadata.subject} maxLength={500} onChange={(event) => updateField("subject", event.currentTarget.value)} disabled={processing || !file} />
            </label>
            <label className="pdf-option-field">
              Keywords
              <input value={metadata.keywords} maxLength={500} onChange={(event) => updateField("keywords", event.currentTarget.value)} disabled={processing || !file} />
              <small>Separate keywords with commas. Leave a field blank to clear its value.</small>
            </label>
          </div>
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
              {isRemovalTool
                ? "This removes standard Info/XMP properties and the PDF file identifier, but not text in pages, annotations, attachments or every custom metadata field. Review the output."
                : "Only the listed standard properties were edited. Review the PDF properties after downloading."}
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
