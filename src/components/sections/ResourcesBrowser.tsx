"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { StateNotice } from "@/components/ui/StateNotice";
import type { PublicResource } from "@/lib/data/publicQueries";

interface ResourcesBrowserProps {
  resources: PublicResource[];
}

export function ResourcesBrowser({ resources }: ResourcesBrowserProps) {
  const types = ["All", ...Array.from(new Set(resources.map((r) => r.resourceType)))];
  const [selectedType, setSelectedType] = useState("All");
  const [query, setQuery] = useState("");

  const normalizedQuery = query.trim().toLowerCase();
  const filtered = resources.filter((item) => {
    const matchesType =
      selectedType === "All" || item.resourceType === selectedType;
    const matchesQuery =
      !normalizedQuery ||
      item.title.toLowerCase().includes(normalizedQuery) ||
      item.themeCategory.toLowerCase().includes(normalizedQuery) ||
      item.description.toLowerCase().includes(normalizedQuery);
    return matchesType && matchesQuery;
  });

  return (
    <div>
      {resources.length > 0 ? (
        <div className="mb-8 flex flex-col gap-4 border-b border-slate-200 pb-6 md:flex-row md:items-center md:justify-between">
          <div
            role="group"
            aria-label="Filter resources by type"
            className="flex flex-wrap gap-2"
          >
            {types.map((type) => {
              const active = selectedType === type;
              return (
                <button
                  key={type}
                  type="button"
                  onClick={() => setSelectedType(type)}
                  aria-pressed={active}
                  className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                    active
                      ? "bg-navy-900 text-white"
                      : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {type}
                </button>
              );
            })}
          </div>

          <div className="w-full md:w-72">
            <label htmlFor="resource-search" className="sr-only">
              Search educational resources
            </label>
            <input
              id="resource-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by topic or keyword..."
              className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
            />
          </div>
        </div>
      ) : null}

      {filtered.length === 0 ? (
        <StateNotice
          variant="empty"
          title="No published resources available yet"
          description="Educational guides, worksheets, and study links published via the admin dashboard will appear here."
          action={
            selectedType !== "All" || query ? (
              <Button
                type="button"
                variant="outline"
                size="md"
                onClick={() => {
                  setSelectedType("All");
                  setQuery("");
                }}
              >
                Reset Filters
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {filtered.map((resource) => (
            <article
              key={resource.id}
              className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-6"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="teal">{resource.resourceType}</Badge>
                  <Badge variant="neutral">{resource.themeCategory}</Badge>
                </div>

                <h2 className="mt-3 text-lg font-bold text-navy-900">
                  {resource.title}
                </h2>
                <p className="mt-1 text-xs font-medium text-slate-500">
                  {resource.audience}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  {resource.description}
                </p>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-4 border-t border-slate-100 pt-4">
                {resource.fileUrl ? (
                  <a
                    href={resource.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-semibold text-teal-700 hover:underline"
                  >
                    Download File →
                  </a>
                ) : null}
                {resource.externalUrl ? (
                  <a
                    href={resource.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-semibold text-navy-900 hover:underline"
                  >
                    Open External Link →
                  </a>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
