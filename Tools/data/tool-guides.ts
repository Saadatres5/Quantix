export type FreeToolGuide = {
  steps: string[];
  result: string;
  limitations: string;
};

export const freeToolGuides: Record<string, FreeToolGuide> = {
  "merge-pdf": {
    steps: ["Choose at least two PDFs; the selected order becomes the page order.", "Select Merge PDF and review the combined document."],
    result: "One PDF containing the pages from each selected file in order. Combine invoices, scanned pages or reports into a single PDF for email, without uploading files to a server.",
    limitations: "Choose up to 12 files, 25 MB each, and 100 MB combined. The merged file is limited to 500 pages; complex forms, bookmarks, and signatures may not be retained.",
  },
  "split-pdf": {
    steps: ["Enter page groups separated by semicolons, such as 1-3; 4; 5-7.", "Select Split PDF and extract the ZIP containing one PDF for each group."],
    result: "A ZIP archive with a separate PDF for each page group you entered. Split by page range to send only one chapter, signed section or monthly statement.",
    limitations: "Page numbers start at 1 and must be within the source document. The tool supports PDFs up to 25 MB and 500 pages.",
  },
  "extract-pdf-pages": {
    steps: ["Enter the page numbers or ranges to keep, for example 1, 3-5.", "Select Extract PDF pages and review the new PDF."],
    result: "A new PDF containing only the selected pages, in the order entered.",
    limitations: "Each page can be selected once. The original is unchanged; complex forms, bookmarks, or digital signatures may not be preserved in the extracted copy.",
  },
  "delete-pdf-pages": {
    steps: ["Enter the page numbers or ranges to remove.", "Select Delete PDF pages and check the remaining page order."],
    result: "A new PDF with the selected pages removed.",
    limitations: "At least one page must remain. Removing pages does not securely redact information from the remaining pages.",
  },
  "rotate-pdf": {
    steps: ["Choose a 90°, 180°, or 270° rotation.", "Enter page numbers to rotate only those pages, or leave the page field blank to rotate all pages.", "Select Rotate PDF pages and review the orientation."],
    result: "A PDF with the selected pages rotated by the chosen angle.",
    limitations: "Rotation changes page orientation, not the underlying scanned image pixels. Saving may affect digital signatures; review signed documents before sharing.",
  },
  "reorder-pdf-pages": {
    steps: ["List every page exactly once in the new order, such as 3, 1, 2.", "Select Reorder PDF pages and verify the resulting sequence."],
    result: "A new PDF with pages copied into the order you specified.",
    limitations: "The list must include every page and cannot repeat a page. Features such as forms, bookmarks, and signatures may not be preserved.",
  },
  "duplicate-pdf-pages": {
    steps: ["Enter the page numbers or ranges to copy.", "Select Duplicate PDF pages and review the end of the document for the added copies."],
    result: "A PDF with copies of the chosen pages appended to the end.",
    limitations: "The document is limited to 500 pages after duplication. Duplicates are appended rather than inserted beside their originals. This tool copies pages you select; it does not find or detect duplicate pages automatically.",
  },
  "crop-pdf": {
    steps: ["Choose a PDF and enter a crop margin in points; 72 points equal one inch.", "To crop multiple PDF pages at once, leave the page field blank to apply the same margin to every page, or enter page numbers/ranges to crop only those pages.", "Select Crop PDF pages and inspect the visible page edges before sharing."],
    result: "A cropped PDF with a smaller visible page area on the selected pages, created online in your browser with no upload or sign-up.",
    limitations: "Cropping changes the page view (CropBox); it is not secure redaction and may not remove underlying content, so do not use it to hide sensitive information. The margin must leave a positive page width and height. Free limits apply; see the tool above.",
  },
  "add-blank-page": {
    steps: ["Enter the page number after which to insert the blank page; enter 0 to put it first.", "Select Add a blank page and confirm the page count."],
    result: "A copy of the PDF with one blank page inserted at the requested position.",
    limitations: "The document can contain no more than 500 pages. The new page uses the dimensions of a nearby source page.",
  },
  "pdf-to-word": {
    steps: ["Choose a PDF with selectable text.", "Select PDF to Word and open the downloaded DOCX to check the extracted text."],
    result: "An editable Word document with text organized by source page.",
    limitations: "This is text extraction, not a layout-preserving conversion. Columns, images, tables, and scanned pages may be missing or rearranged; scanned pages need OCR first.",
  },
  "pdf-to-excel": {
    steps: ["Choose a PDF with selectable text; enable English OCR if pages are scanned.", "Select Convert to Excel and inspect the Extracted rows and Read me sheets."],
    result: "An XLSX Excel workbook with page and row references, extracted text, and notes about OCR use. If you searched for PDF to ESX, this tool creates the Excel .xlsx file most people mean by that term.",
    limitations: "Rows and columns are inferred from text positions, not verified table recognition. OCR is English-only and may misread content; compare every important value with the source.",
  },
  "scanned-pdf-to-excel": {
    steps: ["Choose a scanned PDF.", "Select Convert to Excel and allow the browser to download the English OCR engine when prompted.", "Check each extracted row against the original scan."],
    result: "An XLSX workbook containing recognized text with page and row references.",
    limitations: "OCR supports English and can misread faint, rotated, or complex scans. Table alignment is heuristic; the workbook is not a verified accounting record.",
  },
  "pdf-to-csv": {
    steps: ["Choose a PDF that contains selectable text.", "Select PDF to CSV to convert PDF to CSV for free, then open the downloaded CSV in Excel, Google Sheets or a text editor."],
    result: "A CSV file with page and row references plus text cells grouped by position, ready for spreadsheet review.",
    limitations: "This does not reconstruct every table layout. Scanned pages require OCR, and the CSV may not preserve columns or reading order.",
  },
  "extract-pdf-tables": {
    steps: ["Choose a PDF with selectable table text to extract tables from PDF online.", "Select Extract PDF tables — this PDF table extractor groups text into table-like rows by position.", "Review the CSV against the source page by page before using the data."],
    result: "A CSV of extracted PDF table rows inferred from the positions of selectable text, for Excel or Google Sheets.",
    limitations: "This is a heuristic grouping tool, not semantic table recognition. Complex merged cells, multi-line cells, and scanned tables may be misaligned or absent.",
  },
  "pdf-to-powerpoint": {
    steps: ["Choose a PDF with up to 100 pages.", "Select PDF to PowerPoint and open the downloaded presentation to review each slide."],
    result: "A PowerPoint file with one rendered page image per slide.",
    limitations: "Slide content is image-only, not individually editable text or shapes. The output is limited by browser memory and a 100 MB rendered-image cap.",
  },
  "pdf-to-jpg": {
    steps: ["Choose a PDF with up to 100 pages.", "Select PDF to JPG and extract the downloaded ZIP archive."],
    result: "A ZIP containing one JPG image for each rendered PDF page.",
    limitations: "Pages are rendered as images, not extracted embedded pictures. Text is not selectable in the output, and image detail depends on the rendering scale.",
  },
  "pdf-to-png": {
    steps: ["Choose a PDF with up to 100 pages.", "Select PDF to PNG and extract the downloaded ZIP archive."],
    result: "A ZIP containing one PNG image for each rendered PDF page.",
    limitations: "Pages are rendered as images, not extracted embedded pictures. Text is not selectable in the output, and image detail depends on the rendering scale.",
  },
  "pdf-to-text": {
    steps: ["Choose a PDF with selectable text.", "Select PDF to text and review the page-labeled TXT file."],
    result: "A plain-text file with extracted text separated by page headings.",
    limitations: "Scanned pages without selectable text need OCR first. Text order, spacing, and reading sequence may differ from the visual page.",
  },
  "pdf-to-html": {
    steps: ["Choose a PDF with selectable text.", "Select PDF to HTML and open the downloaded HTML file in a browser."],
    result: "A simple HTML document with a heading and text section for each PDF page.",
    limitations: "The export contains extracted text, not the original page design, images, or interactive PDF elements. Scanned pages need OCR first.",
  },
  "pdf-to-markdown": {
    steps: ["Choose a PDF with selectable text.", "Select PDF to Markdown and review the page headings and extracted text."],
    result: "A Markdown file with a section heading for each source page.",
    limitations: "The tool does not infer a full document outline or reliably reproduce tables and formatting. Scanned pages need OCR first.",
  },
  "jpg-to-pdf": {
    steps: ["Choose one or more JPG images.", "Select JPG to PDF and review the page order and image fit."],
    result: "A PDF with one image centered on each page while preserving its aspect ratio.",
    limitations: "Choose up to 25 images and 25 MB combined; images are also subject to a 30-megapixel combined limit. This creates image pages, not searchable text.",
  },
  "png-to-pdf": {
    steps: ["Choose one or more PNG images.", "Select PNG to PDF and review the page order and image fit."],
    result: "A PDF with one image centered on each page while preserving its aspect ratio.",
    limitations: "Choose up to 25 images and 25 MB combined; images are also subject to a 30-megapixel combined limit. This creates image pages, not searchable text.",
  },
  "text-to-pdf": {
    steps: ["Choose a plain-text TXT file.", "Select Text to PDF and review the page breaks and characters in the result."],
    result: "A paginated PDF laid out with a standard built-in font.",
    limitations: "The file limit is 2 MB, 250,000 characters, and 100 pages. The built-in font has limited character coverage; unsupported characters are reported rather than silently substituted.",
  },
  "scanned-pdf-to-word": {
    steps: ["Choose a PDF containing scanned pages.", "Select Scanned PDF to Word and allow the browser to load English OCR files when needed.", "Review the Word document against the scan."],
    result: "An editable DOCX containing selectable text and recognized English text from scanned pages.",
    limitations: "OCR may be inaccurate and does not preserve the page layout. It supports English; faint or rotated scans may produce little or no readable text.",
  },
  "pdf-image-to-text": {
    steps: ["Choose a scanned PDF.", "Select Scanned PDF to text and allow the browser to load English OCR files when needed.", "Check the page-labeled text against the source."],
    result: "A plain-text file containing selectable and OCR-recognized text, grouped by page.",
    limitations: "OCR may be inaccurate and does not preserve layout. It supports English; faint or rotated scans may produce little or no readable text.",
  },
  "add-page-numbers": {
    steps: ["Choose a PDF.", "Select Add page numbers and inspect the bottom-right corner of each page."],
    result: "A PDF with page numbers formatted as current page / total pages.",
    limitations: "Numbers are drawn near the bottom-right edge and may overlap existing content on unusual page sizes. Saving may invalidate digital signatures.",
  },
  "watermark-pdf": {
    steps: ["Choose a PDF and enter short watermark text.", "Select Add a watermark and review every page for legibility and overlap."],
    result: "A light, diagonal text watermark drawn across each page.",
    limitations: "The watermark is visible but is not encryption, redaction, or a security control. Do not use it to conceal content; only standard Latin characters are supported.",
  },
  "fill-pdf-form": {
    steps: ["Choose a PDF with interactive form fields and wait for supported fields to load.", "Edit the text, checkbox, radio, dropdown, or list values.", "Select Fill PDF forms and review the completed file."],
    result: "A new PDF with your entered values applied to supported interactive fields.",
    limitations: "Only supported interactive form field types are editable; signature and button widgets are not. Scanned paper forms without interactive fields cannot be filled with this tool.",
  },
  "flatten-pdf": {
    steps: ["Choose a PDF containing interactive form fields.", "Select Flatten PDF and check the saved page appearance."],
    result: "A PDF where interactive form field appearances are drawn into page content.",
    limitations: "Other annotation types may remain interactive. Flattening makes form fields no longer editable; review the result before sharing.",
  },
  "edit-pdf-metadata": {
    steps: ["Choose a PDF and review its title, author, subject, and keywords.", "Update the fields you need and select Edit PDF metadata.", "Inspect the saved document properties in a PDF reader."],
    result: "A PDF with updated standard title, author, subject, and keyword properties.",
    limitations: "This changes document properties only, not text or images on pages. It does not edit every custom metadata field or remove attachments.",
  },
  "remove-pdf-metadata": {
    steps: ["Choose a PDF.", "Select Remove PDF metadata and review the output properties in a PDF reader."],
    result: "A PDF with standard Info and XMP metadata properties and the file identifier removed.",
    limitations: "This does not remove visible page content, annotations, attachments, or every custom metadata field. It is not a document redaction tool.",
  },
};
