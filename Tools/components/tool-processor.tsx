"use client";

import dynamic from "next/dynamic";

const PdfToExcel = dynamic(
  () => import("@/components/pdf-to-excel").then((module) => module.PdfToExcel),
  {
    ssr: false,
    loading: () => <p className="conversion-progress" role="status">Loading the browser-side converter...</p>,
  },
);

const PdfOrganizationTool = dynamic(
  () => import("@/components/pdf-organization").then((module) => module.PdfOrganizationTool),
  {
    ssr: false,
    loading: () => <p className="conversion-progress" role="status">Loading the browser-side PDF tools...</p>,
  },
);

const PdfExportTools = dynamic(
  () => import("@/components/pdf-export-tools").then((module) => module.PdfExportTools),
  {
    ssr: false,
    loading: () => <p className="conversion-progress" role="status">Loading the browser-side PDF exporter...</p>,
  },
);

const PdfCreateTools = dynamic(
  () => import("@/components/pdf-create-tools").then((module) => module.PdfCreateTools),
  {
    ssr: false,
    loading: () => <p className="conversion-progress" role="status">Loading the browser-side PDF creator...</p>,
  },
);

const PdfMarkupTools = dynamic(
  () => import("@/components/pdf-markup-tools").then((module) => module.PdfMarkupTools),
  {
    ssr: false,
    loading: () => <p className="conversion-progress" role="status">Loading the browser-side PDF editor...</p>,
  },
);

const PdfOcrExports = dynamic(
  () => import("@/components/pdf-ocr-exports").then((module) => module.PdfOcrExports),
  {
    ssr: false,
    loading: () => <p className="conversion-progress" role="status">Loading the browser-side OCR exporter...</p>,
  },
);

const PdfMetadataTools = dynamic(
  () => import("@/components/pdf-metadata-tools").then((module) => module.PdfMetadataTools),
  {
    ssr: false,
    loading: () => <p className="conversion-progress" role="status">Loading the browser-side metadata tool...</p>,
  },
);

const PdfFormTools = dynamic(
  () => import("@/components/pdf-form-tools").then((module) => module.PdfFormTools),
  {
    ssr: false,
    loading: () => <p className="conversion-progress" role="status">Loading the browser-side PDF form tool...</p>,
  },
);

const pdfOrganizationSlugs = new Set([
  "merge-pdf",
  "split-pdf",
  "extract-pdf-pages",
  "delete-pdf-pages",
  "rotate-pdf",
  "reorder-pdf-pages",
  "duplicate-pdf-pages",
  "crop-pdf",
  "add-blank-page",
]);

const pdfExportSlugs = new Set([
  "pdf-to-word",
  "pdf-to-csv",
  "extract-pdf-tables",
  "pdf-to-powerpoint",
  "pdf-to-jpg",
  "pdf-to-png",
  "pdf-to-text",
  "pdf-to-html",
  "pdf-to-markdown",
]);

const pdfCreateSlugs = new Set(["jpg-to-pdf", "png-to-pdf", "text-to-pdf"]);
const pdfMarkupSlugs = new Set(["add-page-numbers", "watermark-pdf"]);
const pdfOcrExportSlugs = new Set(["scanned-pdf-to-word", "pdf-image-to-text"]);
const pdfMetadataSlugs = new Set(["edit-pdf-metadata", "remove-pdf-metadata"]);
const pdfFormSlugs = new Set(["fill-pdf-form", "flatten-pdf"]);

export function ToolProcessor({ slug }: { slug: string }) {
  if (slug === "pdf-to-excel" || slug === "scanned-pdf-to-excel") {
    return <PdfToExcel key={slug} initialOcr={slug === "scanned-pdf-to-excel"} />;
  }

  if (pdfOrganizationSlugs.has(slug)) {
    return <PdfOrganizationTool key={slug} slug={slug} />;
  }

  if (pdfExportSlugs.has(slug)) {
    return <PdfExportTools key={slug} slug={slug} />;
  }

  if (pdfCreateSlugs.has(slug)) {
    return <PdfCreateTools key={slug} slug={slug} />;
  }

  if (pdfMarkupSlugs.has(slug)) {
    return <PdfMarkupTools key={slug} slug={slug} />;
  }

  if (pdfOcrExportSlugs.has(slug)) {
    return <PdfOcrExports key={slug} slug={slug} />;
  }

  if (pdfMetadataSlugs.has(slug)) {
    return <PdfMetadataTools key={slug} slug={slug} />;
  }

  if (pdfFormSlugs.has(slug)) {
    return <PdfFormTools key={slug} slug={slug} />;
  }

  return (
    <section className="tool-preview-notice">
      <span aria-hidden="true">✳</span>
      <div>
        <h2>This tool is part of the product preview.</h2>
        <p>PDF processing is not available yet. No files are uploaded or processed on this page.</p>
      </div>
    </section>
  );
}
