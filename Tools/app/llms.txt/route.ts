import { freeToolCategories, freeTools } from "@/data/free-tools";
import { aiTools } from "@/data/ai-tools";

export const dynamic = "force-static";

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://quantixtools.com").replace(/\/+$/, "");

export function GET() {
  const pageLink = (path: string) => `${siteUrl ?? ""}${path}`;
  const content = [
    "# QuantixTools PDF Tools",
    "",
    "> QuantixTools provides free browser-side PDF tools, practical document workflows and a curated AI tools directory.",
    "",
    "## Product status",
    "",
    "PDF page organization tools support merging, splitting, extracting, deleting, rotating, reordering, duplicating, cropping and adding blank pages.",
    "PDF to Excel and Scanned PDF to Excel are browser-side betas that extract selectable text or use English OCR for scanned pages.",
    "PDF export betas include Word, CSV, PowerPoint, JPG, PNG, text, HTML and Markdown. Text order and formatting may differ from the source; PowerPoint exports use one page image per slide.",
    "PDF creation betas convert JPG images, PNG images and plain text files into PDFs in the browser.",
    "PDF editing betas add page numbers or a visible text watermark. Watermarks are not a security feature.",
    "Scanned PDF export betas use English OCR to create Word or plain-text files; OCR may be inaccurate and should be reviewed.",
    "PDF table extraction groups positioned text heuristically into CSV rows and may not preserve complex tables.",
    "PDF metadata tools edit standard title, author, subject and keywords or remove standard Info/XMP properties and the file identifier; they do not remove page content or attachments.",
    "Files are processed in the user's browser; OCR downloads its worker and English language data from jsDelivr.",
    "OCR and table alignment may be inaccurate; users must review the exported spreadsheet. Page organization tools do not upload documents.",
    "",
    "## Homepage and available beta tools",
    "",
    `- [PDF Tools Homepage](${pageLink("/")})`,
    `- [Free AI Tools Directory](${pageLink("/ai-tools/")})`,
    `- [Contact](${pageLink("/tools/contact/")})`,
    `- [Privacy notice](${pageLink("/tools/privacy/")})`,
    ...freeTools
      .filter((tool) => tool.status === "beta")
      .map((tool) => `- [${tool.name}](${pageLink(`/tools/${tool.slug}/`)})`),
    "",
    "## Planned free PDF tool categories",
    "",
    ...freeToolCategories.map((category) => `- ${category.name}`),
    "",
    `There are ${freeTools.filter((tool) => tool.status === "beta").length} browser-side beta tools and ${freeTools.filter((tool) => tool.status !== "beta").length} planned free-tool concepts. Beta tool pages are available; planned tool pages and department concepts are noindex.`,
    "",
    "## AI tools directory",
    "",
    `The directory contains ${aiTools.length} curated tools. Listings identify free-tier availability and supported platforms and link to official product or download pages. Free access, credits and limits can change.`,
    "",
    ...aiTools.map((tool) => `- [${tool.name}](${tool.officialUrl}) - ${tool.freeTier}`),
    siteUrl ? "" : "Set NEXT_PUBLIC_SITE_URL to the verified production domain before publishing absolute URLs.",
  ].join("\n");

  return new Response(content, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
