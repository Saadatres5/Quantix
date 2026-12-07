export type Department = {
  slug: string;
  number: string;
  name: string;
  shortName: string;
  description: string;
  audience: string;
  icon: string;
  accent: string;
  workflows: string[];
};

export const departments: Department[] = [
  {
    slug: "for-accountants",
    number: "01",
    name: "PDF for Accountants",
    shortName: "Accountants",
    description: "Turn financial documents into clear, structured data you can review and use.",
    audience: "For accountants and finance teams",
    icon: "↗",
    accent: "mint",
    workflows: ["Bank statement to Excel", "Invoice to Excel", "Transaction extraction", "Financial report extraction"],
  },
  {
    slug: "for-hr",
    number: "02",
    name: "PDF for HR",
    shortName: "Human resources",
    description: "Bring employee documents together and make important details easier to find.",
    audience: "For people teams",
    icon: "◎",
    accent: "lilac",
    workflows: ["Resume data extraction", "Employee document summaries", "Contract detail extraction", "Expiry tracking"],
  },
  {
    slug: "for-construction",
    number: "03",
    name: "PDF for Construction",
    shortName: "Construction",
    description: "Move quantities and line items from project documents into workable tables.",
    audience: "For estimators and project teams",
    icon: "⌂",
    accent: "peach",
    workflows: ["BOQ to Excel", "Quantity takeoff review", "Tender document search", "Specification extraction"],
  },
  {
    slug: "for-students",
    number: "04",
    name: "PDF for Students",
    shortName: "Students",
    description: "Make dense course material easier to navigate, study and revisit.",
    audience: "For students and educators",
    icon: "▤",
    accent: "blue",
    workflows: ["Study notes from PDF", "Chapter summaries", "Flashcard outlines", "Text extraction"],
  },
  {
    slug: "for-legal",
    number: "05",
    name: "PDF for Legal",
    shortName: "Legal",
    description: "Review long documents with useful comparisons and source-aware summaries.",
    audience: "For legal teams",
    icon: "§",
    accent: "yellow",
    workflows: ["Compare contract versions", "Clause extraction", "Key date identification", "Document summaries"],
  },
  {
    slug: "for-businesses",
    number: "06",
    name: "PDF for Businesses",
    shortName: "Businesses",
    description: "Organize everyday business paperwork into information your team can act on.",
    audience: "For small businesses and operations",
    icon: "▦",
    accent: "mint",
    workflows: ["Invoice data extraction", "Purchase order to Excel", "Receipt organization", "Document comparison"],
  },
  {
    slug: "private-pdf-tools",
    number: "07",
    name: "Private PDF Tools",
    shortName: "Private tools",
    description: "A home for straightforward PDF utilities designed with privacy in mind.",
    audience: "For anyone working with PDFs",
    icon: "⌑",
    accent: "lilac",
    workflows: ["Merge PDF", "Split PDF", "Compress PDF", "Rotate or extract pages"],
  },
];
