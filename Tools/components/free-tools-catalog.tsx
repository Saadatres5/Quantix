"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { freeToolCategories, freeTools } from "@/data/free-tools";

export function FreeToolsCatalog() {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const normalizedQuery = query.trim().toLowerCase();
  const browserBetaCount = freeTools.filter((tool) => tool.status === "beta").length;
  const plannedToolCount = freeTools.length - browserBetaCount;

  const matchingTools = useMemo(
    () =>
      freeTools.filter((tool) => {
        const category = freeToolCategories.find(({ slug }) => slug === tool.category);
        const matchesCategory = selectedCategory === "all" || tool.category === selectedCategory;
        const searchableText = [tool.name, tool.description, tool.category, category?.name, ...tool.keywords]
          .join(" ")
          .toLowerCase();

        return matchesCategory && (!normalizedQuery || searchableText.includes(normalizedQuery));
      }),
    [normalizedQuery, selectedCategory],
  );

  const visibleCategories = freeToolCategories.filter(
    (category) =>
      (selectedCategory === "all" || category.slug === selectedCategory) &&
      matchingTools.some((tool) => tool.category === category.slug),
  );

  return (
    <div className="free-tools-catalog">
      <div className="catalog-controls">
        <label className="catalog-search">
          <span aria-hidden="true">⌕</span>
          <span className="sr-only">Search free PDF tools</span>
          <input
            type="search"
            placeholder="Search all PDF tools..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          {query && (
            <button type="button" onClick={() => setQuery("")}>
              Clear
            </button>
          )}
        </label>
        <p className="catalog-count">
          {matchingTools.length} {matchingTools.length === 1 ? "tool" : "tools"}
        </p>
      </div>

      <div className="category-filters" aria-label="Filter PDF tools by category">
        <button
          type="button"
          className="category-filter"
          aria-pressed={selectedCategory === "all"}
          onClick={() => setSelectedCategory("all")}
        >
          All tools <span>{freeTools.length}</span>
        </button>
        {freeToolCategories.map((category) => {
          const count = freeTools.filter((tool) => tool.category === category.slug).length;
          return (
            <button
              type="button"
              className="category-filter"
              aria-pressed={selectedCategory === category.slug}
              key={category.slug}
              onClick={() => setSelectedCategory(category.slug)}
            >
              {category.name} <span>{count}</span>
            </button>
          );
        })}
      </div>

      {visibleCategories.length ? (
        visibleCategories.map((category) => (
          <section className="catalog-category" key={category.slug}>
            <div className="catalog-category-heading">
              <span className="catalog-category-icon">{category.icon}</span>
              <h3>{category.name}</h3>
              <span>{matchingTools.filter((tool) => tool.category === category.slug).length}</span>
            </div>
            <div className="tool-catalog-grid">
              {matchingTools
                .filter((tool) => tool.category === category.slug)
                .map((tool) => (
                  <Link className="catalog-tool-card" href={`/tools/${tool.slug}/`} key={tool.slug}>
                    <span className={`catalog-tool-status${tool.status === "beta" ? " is-beta" : ""}`}>
                      {tool.status === "beta" ? "Browser beta" : "Planned"}
                    </span>
                    <h4>{tool.name}</h4>
                    <p>{tool.description}</p>
                    <span className="catalog-tool-link">Tool details <span aria-hidden="true">↗</span></span>
                  </Link>
                ))}
            </div>
          </section>
        ))
      ) : (
        <p className="catalog-empty">No PDF tools match that search. Try another term or choose a different category.</p>
      )}
      <p className="small-disclaimer">
        {browserBetaCount} tools are browser betas; the other {plannedToolCount} free-tool concepts are in development.
      </p>
    </div>
  );
}
