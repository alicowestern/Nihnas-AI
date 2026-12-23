import type { Metadata } from "next";
import { PageBanner } from "@/components/layout/PageBanner";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = {
  title: "Page Not Found",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <>
      <PageBanner
        eyebrow="404"
        title="We can’t find that page."
        description="It may have moved, or the link may be incorrect."
      />
      <Container className="flex flex-wrap gap-3 py-12">
        <Button href="/">Go to Homepage</Button>
        <Button href="/events" variant="outline">See Events</Button>
        <Button href="/contact" variant="outline">Contact Us</Button>
      </Container>
    </>
  );
}
