"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ImagePlaceholder } from "@/components/ui/ImagePlaceholder";
import { StateNotice } from "@/components/ui/StateNotice";
import type { PublicRecognition } from "@/lib/data/publicQueries";

interface RecognitionBrowserProps {
  items: PublicRecognition[];
}

export function RecognitionBrowser({ items }: RecognitionBrowserProps) {
  const types = [
    "All",
    ...Array.from(new Set(items.map((item) => item.recognitionType))),
  ];
  const [selectedType, setSelectedType] = useState("All");

  const filtered =
    selectedType === "All"
      ? items
      : items.filter((item) => item.recognitionType === selectedType);

  return (
    <div>
      {items.length > 0 ? (
        <div
          role="group"
          aria-label="Filter recognitions by type"
          className="mb-8 flex flex-wrap gap-2 border-b border-slate-200 pb-5"
        >
          {types.map((type) => {
            const active = selectedType === type;
            return (
              <button
                key={type}
                type="button"
                onClick={() => setSelectedType(type)}
                aria-pressed={active}
                className={`rounded-md px-3.5 py-2 text-sm font-medium transition-colors ${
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
      ) : null}

      {filtered.length === 0 ? (
        <StateNotice
          variant="empty"
          title="No published school recognitions yet"
          description="Certificates of appreciation, recognition letters, and awards received from high schools and educational institutions for ንሕናስ AI's free student sessions will appear here once published."
          action={
            selectedType !== "All" ? (
              <Button
                type="button"
                variant="outline"
                size="md"
                onClick={() => setSelectedType("All")}
              >
                Show All Recognitions
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid gap-8 md:grid-cols-2">
          {filtered.map((item) => {
            const isPdf =
              item.documentMimeType === "application/pdf" ||
              item.documentUrl?.toLowerCase().endsWith(".pdf");

            return (
              <article
                key={item.id}
                className="flex flex-col justify-between overflow-hidden rounded-lg border border-slate-200 bg-white p-6"
              >
                <div>
                  {item.documentUrl && !isPdf ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.documentUrl}
                      alt={`${item.title} from ${item.issuingSchoolOrOrg}`}
                      className="aspect-[4/3] w-full rounded-lg border border-slate-200 bg-slate-100 object-contain"
                    />
                  ) : (
                    <ImagePlaceholder
                      label={
                        isPdf
                          ? `PDF Document — ${item.title}`
                          : `Recognition Document — ${item.title}`
                      }
                      aspectClass="aspect-[4/3]"
                    />
                  )}

                  <div className="mt-5 flex flex-wrap items-center gap-2">
                    <Badge variant="teal">{item.recognitionType}</Badge>
                    <span className="text-xs text-slate-500">
                      Received {item.receivedDate}
                    </span>
                  </div>

                  <h2 className="mt-3 text-xl font-bold text-navy-900">
                    {item.title}
                  </h2>
                  <p className="mt-1 text-sm font-medium text-teal-800">
                    Issued by: {item.issuingSchoolOrOrg}
                  </p>
                  {item.relatedSessionOrProgram ? (
                    <p className="mt-1 text-xs text-slate-500">
                      Related Activity: {item.relatedSessionOrProgram}
                    </p>
                  ) : null}

                  <p className="mt-3 text-sm leading-relaxed text-slate-600">
                    {item.description}
                  </p>
                </div>

                {item.documentUrl ? (
                  <div className="mt-5 border-t border-slate-100 pt-4">
                    <a
                      href={item.documentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-semibold text-teal-700 hover:underline"
                    >
                      {isPdf
                        ? "View / Download Recognition PDF →"
                        : "Open Full Certificate Image →"}
                    </a>
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
