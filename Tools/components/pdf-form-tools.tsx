"use client";

import {
  PDFCheckBox,
  PDFDocument,
  PDFDropdown,
  PDFOptionList,
  PDFRadioGroup,
  PDFTextField,
} from "pdf-lib";
import { useEffect, useState } from "react";

const MAX_FILE_SIZE = 25 * 1024 * 1024;
const MAX_PAGE_COUNT = 500;
const MAX_OUTPUT_SIZE = 100 * 1024 * 1024;

const toolNames: Record<string, string> = {
  "fill-pdf-form": "Fill PDF forms",
  "flatten-pdf": "Flatten PDF",
};

type FieldValue = string | string[] | boolean;

type EditableField = {
  name: string;
  kind: "text" | "checkbox" | "choice" | "radio" | "list";
  value: FieldValue;
  options?: string[];
};

function getBaseName(fileName: string) {
  return fileName.replace(/\.pdf$/i, "").replace(/[^a-z0-9._-]+/gi, "_") || "document";
}

function getEditableFields(document: PDFDocument) {
  const fields: EditableField[] = [];
  let unsupportedCount = 0;
  for (const field of document.getForm().getFields()) {
    const name = field.getName();
    if (field instanceof PDFTextField) {
      fields.push({ name, kind: "text", value: field.getText() ?? "" });
    } else if (field instanceof PDFCheckBox) {
      fields.push({ name, kind: "checkbox", value: field.isChecked() });
    } else if (field instanceof PDFDropdown) {
      fields.push({ name, kind: "choice", value: field.getSelected()[0] ?? "", options: field.getOptions() });
    } else if (field instanceof PDFRadioGroup) {
      fields.push({ name, kind: "radio", value: field.getSelected() ?? "", options: field.getOptions() });
    } else if (field instanceof PDFOptionList) {
      fields.push({ name, kind: "list", value: field.getSelected(), options: field.getOptions() });
    } else {
      unsupportedCount += 1;
    }
  }
  return { fields, unsupportedCount };
}

export function PdfFormTools({ slug }: { slug: string }) {
  const [file, setFile] = useState<File | null>(null);
  const [fields, setFields] = useState<EditableField[]>([]);
  const [unsupportedCount, setUnsupportedCount] = useState(0);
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
    setFields([]);
    setUnsupportedCount(0);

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
    if (slug === "fill-pdf-form") {
      setProcessing(true);
      setProgress("Reading interactive form fields...");
      try {
        const document = await PDFDocument.load(await nextFile.arrayBuffer());
        const result = getEditableFields(document);
        if (result.fields.length === 0) {
          throw new Error("No supported interactive text, checkbox or choice fields were found in this PDF.");
        }
        setFields(result.fields);
        setUnsupportedCount(result.unsupportedCount);
        setProgress(`Loaded ${result.fields.length} fillable fields.`);
      } catch (readError) {
        setError(`Couldn't read this PDF form: ${readError instanceof Error ? readError.message : "Check the selected PDF and try again."}`);
        setFile(null);
        setProgress("");
      } finally {
        setProcessing(false);
      }
    }
  }

  function updateField(index: number, value: FieldValue) {
    setFields((current) => current.map((field, fieldIndex) =>
      fieldIndex === index ? { ...field, value } : field,
    ));
  }

  async function processPdf() {
    if (!file || processing) {
      return;
    }

    setProcessing(true);
    setError("");
    setProgress(slug === "flatten-pdf" ? "Flattening form fields in this browser..." : "Applying form values in this browser...");
    setDownloadUrl("");

    try {
      const document = await PDFDocument.load(await file.arrayBuffer());
      if (document.getPageCount() > MAX_PAGE_COUNT) {
        throw new Error(`This PDF has ${document.getPageCount()} pages. The current limit is ${MAX_PAGE_COUNT} pages.`);
      }
      const form = document.getForm();
      const formFields = form.getFields();
      if (formFields.length === 0) {
        throw new Error("This PDF doesn't contain interactive form fields.");
      }

      if (slug === "flatten-pdf") {
        form.flatten();
      } else if (slug === "fill-pdf-form") {
        for (const field of fields) {
          const target = form.getField(field.name);
          if (field.kind === "text" && target instanceof PDFTextField && typeof field.value === "string") {
            target.setText(field.value);
          } else if (field.kind === "checkbox" && target instanceof PDFCheckBox && typeof field.value === "boolean") {
            if (field.value) {
              target.check();
            } else {
              target.uncheck();
            }
          } else if (field.kind === "choice" && target instanceof PDFDropdown && typeof field.value === "string") {
            if (field.value) {
              target.select(field.value);
            } else {
              target.clear();
            }
          } else if (field.kind === "radio" && target instanceof PDFRadioGroup && typeof field.value === "string") {
            if (field.value) {
              target.select(field.value);
            } else {
              target.clear();
            }
          } else if (field.kind === "list" && target instanceof PDFOptionList && Array.isArray(field.value)) {
            if (field.value.length) {
              target.select(field.value);
            } else {
              target.clear();
            }
          }
        }
      } else {
        throw new Error("This PDF form tool isn't available.");
      }

      setProgress("Preparing the PDF download...");
      const bytes = await document.save();
      if (bytes.byteLength > MAX_OUTPUT_SIZE) {
        throw new Error("The generated PDF exceeds the 100 MB output limit.");
      }
      const outputBytes = new Uint8Array(bytes.byteLength);
      outputBytes.set(bytes);
      const suffix = slug === "flatten-pdf" ? "flattened" : "filled";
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

  const isFlattenTool = slug === "flatten-pdf";
  const toolName = toolNames[slug] ?? "PDF form tool";

  return (
    <section className="pdf-to-excel-tool" aria-labelledby="pdf-form-heading">
      <div className="converter-heading">
        <p className="eyebrow">Browser-side PDF tool</p>
        <h2 id="pdf-form-heading">{toolName}</h2>
        <p>
          {isFlattenTool
            ? "Flatten interactive form fields into page content so they can no longer be edited as fields."
            : "Enter values in supported interactive text, checkbox and choice fields, then save the completed PDF."}
        </p>
      </div>

      <div className="converter-panel">
        <label className="pdf-file-picker">
          <input type="file" accept=".pdf,application/pdf" onChange={chooseFile} disabled={processing} />
          <span className="upload-symbol" aria-hidden="true">↑</span>
          <strong>{file ? file.name : "Choose a PDF"}</strong>
          <span>PDF only · Up to 25 MB · 500 pages</span>
        </label>

        {!isFlattenTool && fields.map((field, index) => (
          <div className="pdf-option-field" key={`${field.name}-${index}`}>
            {field.kind === "checkbox" ? (
              <label className="ocr-option">
                <input
                  type="checkbox"
                  checked={field.value === true}
                  onChange={(event) => updateField(index, event.currentTarget.checked)}
                  disabled={processing}
                />
                <strong>{field.name}</strong>
              </label>
            ) : field.kind === "radio" ? (
              <fieldset className="pdf-form-choice">
                <legend>{field.name}</legend>
                {(field.options ?? []).map((option) => (
                  <label key={option}>
                    <input
                      type="radio"
                      name={`field-${index}`}
                      value={option}
                      checked={field.value === option}
                      onChange={() => updateField(index, option)}
                      disabled={processing}
                    />
                    {option}
                  </label>
                ))}
              </fieldset>
            ) : field.kind === "choice" || field.kind === "list" ? (
              <label>
                {field.name}
                <select
                  multiple={field.kind === "list"}
                  value={field.kind === "list" && Array.isArray(field.value) ? field.value : typeof field.value === "string" ? field.value : ""}
                  onChange={(event) => updateField(
                    index,
                    field.kind === "list"
                      ? Array.from(event.currentTarget.selectedOptions, (option) => option.value)
                      : event.currentTarget.value,
                  )}
                  disabled={processing}
                >
                  {field.kind === "choice" && <option value="">No selection</option>}
                  {(field.options ?? []).map((option) => <option key={option} value={option}>{option}</option>)}
                </select>
              </label>
            ) : (
              <label>
                {field.name}
                <input
                  type="text"
                  value={typeof field.value === "string" ? field.value : ""}
                  onChange={(event) => updateField(index, event.currentTarget.value)}
                  disabled={processing}
                />
              </label>
            )}
          </div>
        ))}

        {unsupportedCount > 0 && !isFlattenTool && (
          <p className="conversion-progress" role="status">{unsupportedCount} form field(s), such as signature or button widgets, are not editable here.</p>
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
              {isFlattenTool
                ? "Interactive form fields were flattened; other annotation types may remain interactive. Review the output before sharing."
                : "Only supported interactive fields were filled. Review the completed PDF before use."}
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
