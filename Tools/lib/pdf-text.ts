export type PositionedText = {
  text: string;
  x: number;
  y: number;
  width: number;
  height: number;
};

type PdfTextItem = {
  str: string;
  transform: number[];
  width: number;
  height: number;
};

export function isPdfTextItem(item: unknown): item is PdfTextItem {
  if (typeof item !== "object" || item === null) {
    return false;
  }

  const candidate = item as Record<string, unknown>;
  return (
    typeof candidate.str === "string" &&
    Array.isArray(candidate.transform) &&
    typeof candidate.width === "number" &&
    typeof candidate.height === "number"
  );
}

export function groupItemsIntoRows(items: PositionedText[], yDirection: "ascending" | "descending") {
  const rows: Array<{ y: number; height: number; items: PositionedText[] }> = [];
  const orderedItems = [...items].sort((a, b) => yDirection === "ascending" ? a.y - b.y : b.y - a.y);

  for (const item of orderedItems) {
    const tolerance = Math.max(2, Math.min(5, item.height * 0.35));
    const row = rows.find((candidate) => Math.abs(candidate.y - item.y) <= tolerance);
    if (row) {
      row.items.push(item);
      row.y = (row.y * (row.items.length - 1) + item.y) / row.items.length;
      row.height = Math.max(row.height, item.height);
    } else {
      rows.push({ y: item.y, height: item.height, items: [item] });
    }
  }

  return rows.map(({ items: rowItems }) => {
    const cells: string[] = [];
    let rightEdge = Number.NEGATIVE_INFINITY;

    for (const item of rowItems.sort((a, b) => a.x - b.x)) {
      const gap = item.x - rightEdge;
      const columnGap = Math.max(14, item.height * 2.5);
      const text = item.text.replace(/\s+/g, " ").trim();
      if (!text) {
        continue;
      }

      if (cells.length === 0 || gap > columnGap) {
        cells.push(text);
      } else {
        cells[cells.length - 1] = `${cells[cells.length - 1]} ${text}`.trim();
      }
      rightEdge = Math.max(rightEdge, item.x + item.width);
    }

    return cells;
  }).filter((cells) => cells.length > 0);
}
