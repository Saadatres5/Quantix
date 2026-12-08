"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { departments } from "@/data/departments";
import { freeToolCategories, freeTools } from "@/data/free-tools";

export function ToolFinder() {
  const [query, setQuery] = useState("");
  const normalizedQuery = query.trim().toLowerCase();
  const browserBetaCount = freeTools.filter((tool) => tool.status === "beta").length;
  const plannedToolCount = freeTools.length - browserBetaCount;
  const matches = useMemo(
    () => {
      const toolMatches = freeTools
        .filter((tool) => {
          const category = freeToolCategories.find(({ slug }) => slug === tool.category);
          const searchableText = [tool.name, tool.description, category?.name, ...tool.keywords]
            .join(" ")
            .toLowerCase();
          return !normalizedQuery || searchableText.includes(normalizedQuery);
        })
        .map((tool) => ({
          label: tool.name,
          detail: tool.status === "beta" ? "Browser beta" : "Free PDF tool",
          href: `/tools/${tool.slug}/`,
          key: tool.slug,
        }));
      const departmentMatches = departments.flatMap((department) =>
        department.workflows
          .filter(
            (workflow) =>
              !normalizedQuery ||
              workflow.toLowerCase().includes(normalizedQuery) ||
              department.shortName.toLowerCase().includes(normalizedQuery),
          )
          .map((workflow) => ({
            label: workflow,
            detail: department.shortName,
            href: `/tools/workflows/${department.slug}/`,
            key: `${department.slug}-${workflow}`,
          })),
      );
      return [...toolMatches, ...departmentMatches];
    },
    [normalizedQuery],
  );

  return (
    <div className="finder">
      <label className="sr-only" htmlFor="tool-search">
        Search PDF tools and workflows
      </label>
      <span className="finder-icon" aria-hidden="true">
        ⌕
      </span>
      <input
        id="tool-search"
        type="search"
        placeholder="What would you like to do with a PDF?"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        autoComplete="off"
      />
      {query && (
        <button className="clear-search" type="button" onClick={() => setQuery("")}>
          Clear
        </button>
      )}
      {query && (
        <div className="search-results" role="status" aria-live="polite">
          {matches.length ? (
            matches.slice(0, 6).map((match) => (
              <Link className="search-result" href={match.href} key={match.key} onClick={() => setQuery("")}>
                <span>{match.label}</span>
                <span className="search-result-department">{match.detail} ↗</span>
              </Link>
            ))
          ) : (
            <p className="empty-search">No matching tools yet. Try “Excel”, “OCR”, “merge” or “study”.</p>
          )}
          <p className="search-note">{browserBetaCount} PDF tools are browser betas; {plannedToolCount} more tools and workflows are planned.</p>
        </div>
      )}
    </div>
  );
}
