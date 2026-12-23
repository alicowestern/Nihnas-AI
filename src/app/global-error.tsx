"use client";

import { useEffect } from "react";
import "./globals.css";

export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en">
      <body className="flex min-h-screen items-center justify-center bg-white p-6 text-center text-navy-950">
        <title>Something went wrong | Nihnas AI</title>
        <main>
          <h1 className="text-2xl font-bold">ንሕናስ AI is temporarily unavailable</h1>
          <p className="mt-3 text-slate-600">Please try again in a moment.</p>
          <button
            type="button"
            onClick={() => retry()}
            className="mt-6 rounded-md bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white"
          >
            Try Again
          </button>
        </main>
      </body>
    </html>
  );
}
