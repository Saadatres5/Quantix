"use client";

import { useMemo, useState } from "react";
import { aiToolCategories, aiTools } from "@/data/ai-tools";

export function AiToolsDirectory() {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const normalizedQuery = query.trim().toLowerCase();

  const matchingTools = useMemo(
    () =>
      aiTools.filter((tool) => {
        const category = aiToolCategories.find(({ slug }) => slug === tool.category);
        const matchesCategory = selectedCategory === "all" || tool.category === selectedCategory;
        const searchableText = [
          tool.name,
          tool.description,
          category?.name,
          tool.freeTier,
          ...tool.platforms,
          ...tool.keywords,
        ].join(" ").toLowerCase();

        return matchesCategory && (!normalizedQuery || searchableText.includes(normalizedQuery));
      }),
    [normalizedQuery, selectedCategory],
  );

  const visibleCategories = aiToolCategories.filter(
    (category) =>
      (selectedCategory === "all" || category.slug === selectedCategory) &&
      matchingTools.some((tool) => tool.category === category.slug),
  );

  return (
    <div className="ai-tools-directory">
      <div className="catalog-controls">
        <label className="catalog-search">
          <span aria-hidden="true">⌕</span>
          <span className="sr-only">Search AI tools</span>
          <input
            type="search"
            placeholder="Search AI tools, platforms or features..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          {query && (
            <button type="button" onClick={() => setQuery("")}>Clear</button>
          )}
        </label>
        <p className="catalog-count">{matchingTools.length} {matchingTools.length === 1 ? "tool" : "tools"}</p>
      </div>

      <div className="category-filters" aria-label="Filter AI tools by category">
        <button
          type="button"
          className="category-filter"
          aria-pressed={selectedCategory === "all"}
          onClick={() => setSelectedCategory("all")}
        >
          All tools <span>{aiTools.length}</span>
        </button>
        {aiToolCategories.map((category) => {
          const count = aiTools.filter((tool) => tool.category === category.slug).length;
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
              <h2>{category.name}</h2>
              <span>{matchingTools.filter((tool) => tool.category === category.slug).length}</span>
            </div>
            <div className="ai-tool-grid">
              {matchingTools
                .filter((tool) => tool.category === category.slug)
                .map((tool) => (
                  <article className="ai-tool-card" key={tool.slug}>
                    <div className="ai-tool-card-top">
                      <span className="ai-tool-free">{tool.freeTier} · Reviewed {tool.lastReviewed}</span>
                      <span aria-hidden="true">↗</span>
                    </div>
                    <h3>{tool.name}</h3>
                    <p>{tool.description}</p>
                    <div className="ai-tool-platforms" aria-label={`${tool.name} platforms`}>
                      {tool.platforms.slice(0, 4).map((platform) => <span key={platform}>{platform}</span>)}
                    </div>
                    <a
                      href={tool.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Visit the official ${tool.name} website or download page`}
                    >
                      Official website / download <span aria-hidden="true">↗</span>
                    </a>
                  </article>
                ))}
            </div>
          </section>
        ))
      ) : (
        <p className="catalog-empty">No AI tools match that search. Try another term or choose a different category.</p>
      )}

      <p className="small-disclaimer">
        Free access, credits and plan limits can change. Always confirm current pricing and download options on the official website before installing.
      </p>
    </div>
  );
}
