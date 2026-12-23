"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { StateNotice } from "@/components/ui/StateNotice";

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <Container className="py-16">
      <StateNotice
        variant="error"
        title="This page could not load"
        description="Please check your connection and try again in a moment."
        action={
          <div className="flex flex-wrap gap-3">
            <Button onClick={() => retry()}>Try Again</Button>
            <Button href="/" variant="outline">Go to Homepage</Button>
          </div>
        }
      />
    </Container>
  );
}
