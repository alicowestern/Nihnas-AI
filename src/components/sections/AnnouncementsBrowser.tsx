"use client";

import Link from "next/link";
import { useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ImagePlaceholder } from "@/components/ui/ImagePlaceholder";
import { StateNotice } from "@/components/ui/StateNotice";
import type { PublicAnnouncement } from "@/lib/data/publicQueries";

interface AnnouncementsBrowserProps {
  announcements: PublicAnnouncement[];
}

export function AnnouncementsBrowser({
  announcements,
}: AnnouncementsBrowserProps) {
  const categories = [
    "All",
    ...Array.from(new Set(announcements.map((a) => a.category))),
  ];
  const [selectedCategory, setSelectedCategory] = useState("All");

  const filtered =
    selectedCategory === "All"
      ? announcements
      : announcements.filter((item) => item.category === selectedCategory);

  return (
    <div>
      {announcements.length > 0 ? (
        <div
          role="group"
          aria-label="Filter announcements by category"
          className="mb-8 flex flex-wrap items-center gap-2 border-b border-slate-200 pb-5"
        >
          {categories.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                aria-pressed={active}
                className={`rounded-md px-3.5 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "bg-navy-900 text-white"
                    : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      ) : null}

      {filtered.length === 0 ? (
        <StateNotice
          variant="empty"
          title="No published announcements yet"
          description="Published announcements from the ንሕናስ AI team will appear here."
          action={
            selectedCategory !== "All" ? (
              <Button
                type="button"
                variant="outline"
                size="md"
                onClick={() => setSelectedCategory("All")}
              >
                Show All Announcements
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid gap-8 md:grid-cols-2">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="flex flex-col justify-between rounded-lg border border-slate-200 bg-white p-6"
            >
              <div>
                {item.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="aspect-[16/9] w-full rounded-lg bg-slate-100 object-contain"
                  />
                ) : (
                  <ImagePlaceholder
                    label={`Announcement Image — ${item.title}`}
                    aspectClass="aspect-[16/9]"
                  />
                )}

                <div className="mt-5 flex flex-wrap items-center gap-2">
                  <Badge variant="teal">{item.category}</Badge>
                  {item.publishedAt ? (
                    <span className="text-xs text-slate-500">
                      {new Date(item.publishedAt).toLocaleDateString()}
                    </span>
                  ) : null}
                </div>

                <h2 className="mt-3 text-xl font-bold text-navy-900">
                  <Link
                    href={`/announcements/${item.slug}`}
                    className="hover:text-teal-700"
                  >
                    {item.title}
                  </Link>
                </h2>

                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                  {item.summary}
                </p>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                <span className="text-xs text-slate-500">
                  {item.attachmentUrl ? "Attachment included" : "Public notice"}
                </span>
                <Button
                  href={`/announcements/${item.slug}`}
                  variant="outline"
                  size="md"
                >
                  Read Announcement
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
