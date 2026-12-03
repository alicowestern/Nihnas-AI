"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ImagePlaceholder } from "@/components/ui/ImagePlaceholder";
import { StateNotice } from "@/components/ui/StateNotice";
import type { PublicGalleryItem } from "@/lib/data/publicQueries";

interface GalleryBrowserProps {
  items: PublicGalleryItem[];
}

const filters = ["all", "photo", "video"] as const;

export function GalleryBrowser({ items }: GalleryBrowserProps) {
  const [selectedMedia, setSelectedMedia] =
    useState<(typeof filters)[number]>("all");

  const filtered =
    selectedMedia === "all"
      ? items
      : items.filter((item) => item.mediaType === selectedMedia);

  return (
    <div>
      {items.length > 0 ? (
        <div
          role="group"
          aria-label="Filter gallery by media type"
          className="mb-8 flex flex-wrap gap-2 border-b border-slate-200 pb-5"
        >
          {filters.map((filter) => {
            const active = selectedMedia === filter;
            return (
              <button
                key={filter}
                type="button"
                onClick={() => setSelectedMedia(filter)}
                aria-pressed={active}
                className={`rounded-md px-3.5 py-2 text-sm font-medium capitalize transition-colors ${
                  active
                    ? "bg-navy-900 text-white"
                    : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                {filter === "all" ? "All Media" : `${filter}s`}
              </button>
            );
          })}
        </div>
      ) : null}

      {filtered.length === 0 ? (
        <StateNotice
          variant="empty"
          title="No published photos or videos yet"
          description="Genuine photos and short educational videos from Mekelle high-school sessions will appear here once uploaded and published."
          action={
            selectedMedia !== "all" ? (
              <Button
                type="button"
                variant="outline"
                size="md"
                onClick={() => setSelectedMedia("all")}
              >
                Show All Media
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid gap-8 md:grid-cols-2">
          {filtered.map((item) => (
            <figure
              key={item.id}
              className="overflow-hidden rounded-lg border border-slate-200 bg-white p-5"
            >
              {item.mediaType === "photo" && item.mediaUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={item.mediaUrl}
                  alt={item.caption}
                  className="aspect-[16/10] w-full rounded-lg bg-slate-100 object-contain"
                />
              ) : item.mediaType === "video" && item.mediaUrl ? (
                <video
                  controls
                  preload="metadata"
                  className="aspect-[16/10] w-full rounded-lg bg-black"
                >
                  <source src={item.mediaUrl} />
                </video>
              ) : item.mediaType === "video" && item.externalVideoUrl ? (
                <div className="flex aspect-[16/10] flex-col items-center justify-center rounded-lg border border-navy-900/10 bg-navy-900/5 p-6 text-center">
                  <p className="text-sm font-semibold text-navy-900">{item.title}</p>
                  <a
                    href={item.externalVideoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 rounded-md bg-navy-900 px-4 py-2 text-xs font-semibold text-white hover:bg-navy-800"
                  >
                    Open Video Link →
                  </a>
                </div>
              ) : (
                <ImagePlaceholder
                  label={`${item.mediaType.toUpperCase()} — ${item.title}`}
                  aspectClass="aspect-[16/10]"
                />
              )}

              <figcaption className="mt-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={item.mediaType === "video" ? "navy" : "teal"}>
                    {item.mediaType === "video" ? "Video" : "Photo"}
                  </Badge>
                  {item.activityDate ? (
                    <span className="text-xs text-slate-500">
                      {item.activityDate}
                    </span>
                  ) : null}
                </div>

                <h2 className="mt-2.5 text-base font-bold text-navy-900">
                  {item.title}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  {item.caption}
                </p>
                {item.location ? (
                  <p className="mt-2 text-xs text-slate-500">
                    Location: {item.location}
                  </p>
                ) : null}
                {item.externalVideoUrl ? (
                  <a
                    href={item.externalVideoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-block text-sm font-semibold text-teal-700 hover:underline"
                  >
                    Watch Video →
                  </a>
                ) : null}
              </figcaption>
            </figure>
          ))}
        </div>
      )}
    </div>
  );
}
