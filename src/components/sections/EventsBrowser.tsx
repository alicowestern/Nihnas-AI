"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ImagePlaceholder } from "@/components/ui/ImagePlaceholder";
import { StateNotice } from "@/components/ui/StateNotice";
import { getRegistrationState } from "@/lib/dates";
import type { PublicEvent } from "@/lib/data/publicQueries";

interface EventsBrowserProps {
  events: PublicEvent[];
}

const statusFilters = ["all", "published", "completed", "cancelled"] as const;

const MINUTE_MS = 60_000;

function subscribeToMinutes(onChange: () => void) {
  const timer = setInterval(onChange, MINUTE_MS);
  return () => clearInterval(timer);
}

/** Current minute in the browser; null while rendering the cached server HTML. */
function useCurrentMinute(): number | null {
  return useSyncExternalStore(
    subscribeToMinutes,
    () => Math.floor(Date.now() / MINUTE_MS) * MINUTE_MS,
    () => null
  );
}

export function EventsBrowser({ events }: EventsBrowserProps) {
  const [selectedStatus, setSelectedStatus] =
    useState<(typeof statusFilters)[number]>("all");

  const currentMinute = useCurrentMinute();

  const filtered =
    selectedStatus === "all"
      ? events
      : events.filter((event) => event.status === selectedStatus);

  return (
    <div>
      <div
        role="group"
        aria-label="Filter events by status"
        className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-5"
      >
        {statusFilters.map((status) => {
          const active = selectedStatus === status;
          return (
            <button
              key={status}
              type="button"
              onClick={() => setSelectedStatus(status)}
              aria-pressed={active}
              className={`rounded-md px-3.5 py-2 text-sm font-medium capitalize transition-colors ${
                active
                  ? "bg-navy-900 text-white"
                  : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              {status === "all" ? "All Events" : status}
            </button>
          );
        })}
      </div>

      <div className="mt-8">
        {filtered.length === 0 ? (
          <StateNotice
            variant="empty"
            title="No published events in this view"
            description="Confirmed high-school sessions in Mekelle and across Tigray will appear here once published by an administrator."
            action={
              selectedStatus !== "all" ? (
                <Button
                  type="button"
                  variant="outline"
                  size="md"
                  onClick={() => setSelectedStatus("all")}
                >
                  Show All Events
                </Button>
              ) : undefined
            }
          />
        ) : (
          <div className="grid gap-8 md:grid-cols-2">
            {filtered.map((event) => (
              <article
                key={event.id}
                className="flex flex-col justify-between overflow-hidden rounded-lg border border-slate-200 bg-white"
              >
                <div>
                  <div className="p-4 pb-0">
                    {event.bannerImageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={event.bannerImageUrl}
                        alt={`${event.title} banner`}
                        className="aspect-[16/9] w-full rounded-lg bg-slate-100 object-contain"
                      />
                    ) : (
                      <ImagePlaceholder
                        label={`Event Banner Slot — ${event.title}`}
                        aspectClass="aspect-[16/9]"
                      />
                    )}
                  </div>

                  <div className="p-6">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        variant={
                          event.status === "published"
                            ? "teal"
                            : event.status === "cancelled"
                              ? "amber"
                              : "neutral"
                        }
                      >
                        {event.status}
                      </Badge>
                      <Badge variant="neutral">{event.category}</Badge>
                      {currentMinute !== null &&
                      getRegistrationState(event, new Date(currentMinute)).isOpen ? (
                        <Badge variant="amber">Registration Open</Badge>
                      ) : null}
                    </div>

                    <h2 className="mt-3 text-xl font-bold text-navy-900">
                      <Link
                        href={`/events/${event.slug}`}
                        className="brand-hover-link"
                      >
                        {event.title}
                      </Link>
                    </h2>

                    <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                      {event.description}
                    </p>

                    <dl className="mt-4 space-y-1.5 border-t border-slate-100 pt-4 text-xs text-slate-600">
                      <div>
                        <dt className="inline font-semibold text-navy-900">Date: </dt>
                        <dd className="inline">{event.eventDate ?? "TBA"}</dd>
                      </div>
                      {event.startTime ? (
                        <div>
                          <dt className="inline font-semibold text-navy-900">Time: </dt>
                          <dd className="inline">
                            {event.startTime}
                            {event.endTime ? ` – ${event.endTime}` : ""}
                          </dd>
                        </div>
                      ) : null}
                      <div>
                        <dt className="inline font-semibold text-navy-900">Venue: </dt>
                        <dd className="inline">{event.venue}</dd>
                      </div>
                    </dl>
                  </div>
                </div>

                <div className="border-t border-slate-100 bg-slate-50 px-6 py-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs font-medium text-slate-600">
                      {event.targetAudience}
                    </span>
                    <Button
                      href={`/events/${event.slug}`}
                      variant="secondary"
                      size="md"
                    >
                      View Details
                    </Button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
