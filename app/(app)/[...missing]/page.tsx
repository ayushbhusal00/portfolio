import type { Metadata } from "next";
import { notFound } from "next/navigation";

export const metadata: Metadata = { robots: { index: false } };

/**
 * Any URL no other route matches lands here, so it gets the site's own
 * not-found page (header, footer, fonts) instead of Next's bare default.
 */
export default function Missing() {
  notFound();
}
