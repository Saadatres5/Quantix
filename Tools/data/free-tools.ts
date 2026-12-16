export type FreeToolCategory = {
  slug: string;
  name: string;
  icon: string;
};

export type FreeTool = {
  slug: string;
  name: string;
  category: string;
  description: string;
  keywords: string[];
  status?: "beta";
};

export const freeToolCategories: FreeToolCategory[] = [
  { slug: "organize", name: "Organize pages", icon: "▤" },
  { slug: "convert-from-pdf", name: "Convert from PDF", icon: "⇢" },
  { slug: "convert-to-pdf", name: "Convert to PDF", icon: "⇠" },
  { slug: "ocr-extract", name: "OCR & extract", icon: "⌕" },
  { slug: "edit-optimize", name: "Edit & optimize", icon: "✎" },
  { slug: "protect-manage", name: "Protect & manage", icon: "⌑" },
];

export const freeTools: FreeTool[] = [
  { slug: "merge-pdf", name: "Merge PDF", category: "organize", description: "Combine multiple PDF files into one document online, in the order you choose.", keywords: ["join","combine","merge pdf online free","combine pdf files","merge pdf without watermark"], status: "beta" },
  { slug: "split-pdf", name: "Split PDF", category: "organize", description: "Split a PDF into smaller files by page range, for example 1-3; 4; 5-7, downloaded as a ZIP.", keywords: ["divide","separate","split pdf online","split pdf by page range"], status: "beta" },
  { slug: "extract-pdf-pages", name: "Extract PDF pages", category: "organize", description: "Extract selected pages or page ranges from a PDF and save them as one new PDF.", keywords: ["select pages","save pages","extract pages from pdf"], status: "beta" },
  { slug: "delete-pdf-pages", name: "Delete PDF pages", category: "organize", description: "Remove unwanted pages from a PDF.", keywords: ["remove pages"], status: "beta" },
  { slug: "rotate-pdf", name: "Rotate PDF pages", category: "organize", description: "Turn individual pages or an entire PDF to the right orientation.", keywords: ["turn", "orientation"], status: "beta" },
  { slug: "reorder-pdf-pages", name: "Reorder PDF pages", category: "organize", description: "Arrange pages in the order you need.", keywords: ["sort pages", "organize pages"], status: "beta" },
  { slug: "duplicate-pdf-pages", name: "Duplicate PDF pages", category: "organize", description: "Copy selected pages within a PDF.", keywords: ["copy pages"], status: "beta" },
  { slug: "crop-pdf", name: "Crop PDF pages", category: "organize", description: "Crop PDF pages online free: trim margins on one or multiple pages and adjust the visible page area.", keywords: ["trim", "margins"], status: "beta" },
  { slug: "add-blank-page", name: "Add a page to PDF", category: "organize", description: "Insert a blank page into a PDF document.", keywords: ["insert page"], status: "beta" },

  { slug: "pdf-to-word", name: "PDF to Word", category: "convert-from-pdf", description: "Convert selectable PDF text into an editable Word DOCX document, organised by page. Text extraction, not layout-preserving conversion.", keywords: ["doc","docx","pdf to word converter","editable docx"], status: "beta" },
  { slug: "pdf-to-excel", name: "PDF to Excel", category: "convert-from-pdf", description: "Convert PDF tables and text rows into an editable Excel XLSX spreadsheet, including bank-statement style rows for review.", keywords: ["pdf to xlsx","convert pdf to excel","extract tables from pdf to excel","pdf bank statement to excel","spreadsheet","tables","OCR","scanned PDF"], status: "beta" },
  { slug: "pdf-to-csv", name: "PDF to CSV", category: "convert-from-pdf", description: "PDF to CSV converter: extract selectable PDF text rows into a CSV file for free.", keywords: ["comma separated", "spreadsheet", "data"], status: "beta" },
  { slug: "pdf-to-powerpoint", name: "PDF to PowerPoint", category: "convert-from-pdf", description: "Create a PowerPoint deck with one static page image per slide.", keywords: ["ppt", "pptx", "slides"], status: "beta" },
  { slug: "pdf-to-jpg", name: "PDF to JPG", category: "convert-from-pdf", description: "Convert PDF pages to JPG images online.", keywords: ["jpeg","image","pdf to jpg online free"], status: "beta" },
  { slug: "pdf-to-png", name: "PDF to PNG", category: "convert-from-pdf", description: "Convert PDF pages to PNG images online.", keywords: ["image","pdf to png online free"], status: "beta" },
  { slug: "pdf-to-text", name: "PDF to text", category: "convert-from-pdf", description: "Extract selectable text from a PDF into a plain text file.", keywords: ["txt", "plain text"], status: "beta" },
  { slug: "pdf-to-html", name: "PDF to HTML", category: "convert-from-pdf", description: "Convert PDF content into a web-friendly HTML document.", keywords: ["web page", "website"], status: "beta" },
  { slug: "pdf-to-markdown", name: "PDF to Markdown", category: "convert-from-pdf", description: "Convert selectable PDF text to Markdown with page headings, for notes and AI chat workflows.", keywords: ["md","notes","pdf to markdown","pdf to markdown for chatgpt"], status: "beta" },

  { slug: "word-to-pdf", name: "Word to PDF", category: "convert-to-pdf", description: "Convert Word documents into shareable PDF files.", keywords: ["doc", "docx"] },
  { slug: "excel-to-pdf", name: "Excel to PDF", category: "convert-to-pdf", description: "Export a spreadsheet or worksheet as a PDF.", keywords: ["xlsx", "xls", "spreadsheet"] },
  { slug: "powerpoint-to-pdf", name: "PowerPoint to PDF", category: "convert-to-pdf", description: "Save presentation slides as a PDF document.", keywords: ["ppt", "pptx", "slides"] },
  { slug: "jpg-to-pdf", name: "JPG to PDF", category: "convert-to-pdf", description: "Convert JPG images to a PDF online, one image per page.", keywords: ["jpeg","image","jpg to pdf online free"], status: "beta" },
  { slug: "png-to-pdf", name: "PNG to PDF", category: "convert-to-pdf", description: "Convert PNG images to a PDF online, one image per page.", keywords: ["image","png to pdf online free"], status: "beta" },
  { slug: "html-to-pdf", name: "HTML to PDF", category: "convert-to-pdf", description: "Save an HTML file as a PDF document.", keywords: ["web page", "website"] },
  { slug: "text-to-pdf", name: "Text to PDF", category: "convert-to-pdf", description: "Create a PDF from a plain text file.", keywords: ["txt"], status: "beta" },
  { slug: "webpage-to-pdf", name: "Web page to PDF", category: "convert-to-pdf", description: "Save a web page as a PDF for reading or sharing.", keywords: ["website", "URL", "print"] },

  { slug: "ocr-pdf", name: "OCR PDF", category: "ocr-extract", description: "Recognize text in a scanned PDF and make it searchable.", keywords: ["optical character recognition", "searchable PDF", "scan"] },
  { slug: "scanned-pdf-to-word", name: "Scanned PDF to Word", category: "ocr-extract", description: "Use English OCR to convert a scanned PDF into editable Word text.", keywords: ["ocr","docx","scanned pdf to word","image to text"], status: "beta" },
  { slug: "scanned-pdf-to-excel", name: "Scanned PDF to Excel", category: "ocr-extract", description: "Use English OCR to recognise scanned PDF pages and export rows to Excel XLSX.", keywords: ["ocr","xlsx","scanned pdf to excel","image to excel"], status: "beta" },
  { slug: "make-pdf-searchable", name: "Make PDF searchable", category: "ocr-extract", description: "Add a searchable text layer to scanned PDF pages.", keywords: ["ocr", "searchable", "scan"] },
  { slug: "extract-pdf-tables", name: "Extract PDF tables", category: "ocr-extract", description: "Extract tables from PDF online: group selectable PDF text into table-like CSV rows for Excel review.", keywords: ["excel","csv","extract tables from pdf","pdf table to csv"], status: "beta" },
  { slug: "extract-pdf-images", name: "Extract images from PDF", category: "ocr-extract", description: "Save embedded images from a PDF as separate files.", keywords: ["photos", "pictures"] },
  { slug: "pdf-image-to-text", name: "Scanned PDF to text", category: "ocr-extract", description: "Use English OCR to extract text from a scanned PDF or PDF image as plain text.", keywords: ["ocr","txt","scanned pdf to text","image to text"], status: "beta" },

  { slug: "compress-pdf", name: "Compress PDF", category: "edit-optimize", description: "Reduce PDF file size for easier storage and sharing.", keywords: ["shrink", "smaller file"] },
  { slug: "add-page-numbers", name: "Add page numbers", category: "edit-optimize", description: "Place page numbers on PDF pages.", keywords: ["number pages", "pagination"], status: "beta" },
  { slug: "watermark-pdf", name: "Add a watermark", category: "edit-optimize", description: "Place a visible text watermark on every PDF page.", keywords: ["stamp", "branding"], status: "beta" },
  { slug: "edit-pdf", name: "Edit PDF", category: "edit-optimize", description: "Add text, images or simple changes to a PDF page.", keywords: ["text", "image"] },
  { slug: "annotate-pdf", name: "Annotate PDF", category: "edit-optimize", description: "Highlight, draw and add comments to PDF pages.", keywords: ["comment", "highlight", "markup"] },
  { slug: "sign-pdf", name: "Sign PDF", category: "edit-optimize", description: "Add a signature to a PDF document.", keywords: ["signature", "e-sign"] },
  { slug: "fill-pdf-form", name: "Fill PDF forms", category: "edit-optimize", description: "Enter information into interactive PDF form fields.", keywords: ["form", "fillable"], status: "beta" },
  { slug: "flatten-pdf", name: "Flatten PDF", category: "edit-optimize", description: "Flatten interactive PDF form fields into the page content. Other annotation types may remain interactive.", keywords: ["form","flatten pdf form fields"], status: "beta" },
  { slug: "compare-pdf", name: "Compare PDF files", category: "edit-optimize", description: "Review differences between two versions of a PDF.", keywords: ["diff", "versions"] },
  { slug: "repair-pdf", name: "Repair PDF", category: "edit-optimize", description: "Check whether a damaged PDF can be repaired.", keywords: ["corrupt", "broken"] },

  { slug: "protect-pdf", name: "Protect PDF with a password", category: "protect-manage", description: "Add password protection to a PDF file.", keywords: ["encrypt", "lock"] },
  { slug: "unlock-pdf", name: "Remove PDF password", category: "protect-manage", description: "Remove password protection when you provide the correct password.", keywords: ["decrypt", "unlock", "password"] },
  { slug: "redact-pdf", name: "Redact PDF", category: "protect-manage", description: "Permanently remove selected sensitive content from a PDF.", keywords: ["hide", "remove sensitive information"] },
  { slug: "edit-pdf-metadata", name: "Edit PDF metadata", category: "protect-manage", description: "View and edit PDF metadata online: title, author, subject and keywords.", keywords: ["properties","author","edit pdf metadata online"], status: "beta" },
  { slug: "remove-pdf-metadata", name: "Remove PDF metadata", category: "protect-manage", description: "Remove PDF metadata \u2014 standard Info and XMP properties plus the file identifier \u2014 for privacy before sharing.", keywords: ["properties","privacy","remove pdf metadata online","author"], status: "beta" },
  { slug: "convert-to-pdfa", name: "PDF to PDF/A", category: "protect-manage", description: "Prepare a PDF for long-term archival workflows.", keywords: ["archive", "archival"] },
  { slug: "pdf-to-grayscale", name: "Convert PDF to grayscale", category: "protect-manage", description: "Create a grayscale copy of a PDF document.", keywords: ["black and white", "monochrome"] },
];
