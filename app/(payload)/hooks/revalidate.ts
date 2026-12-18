import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from "payload";
import { revalidatePath, revalidateTag } from "next/cache";

/** Refreshes the cached pages that list or show `tag` content when the CMS changes. */
const refresh = (tag: "project" | "playground", slug?: string) => {
  try {
    revalidateTag(tag);
    revalidatePath("/");
    revalidatePath("/sitemap.xml");
    revalidatePath("/llms.txt");
    if (slug) revalidatePath(`/${tag === "project" ? "projects" : "playground"}/${slug}`);
  } catch (err) {
    // Outside a Next request (e.g. seed scripts) there is nothing to revalidate.
    console.warn("[revalidate] skipped", err);
  }
};

export const revalidateAfterChange =
  (tag: "project" | "playground"): CollectionAfterChangeHook =>
  ({ doc, previousDoc }) => {
    refresh(tag, doc?.slug);
    if (previousDoc?.slug && previousDoc.slug !== doc?.slug) refresh(tag, previousDoc.slug);
    return doc;
  };

export const revalidateAfterDelete =
  (tag: "project" | "playground"): CollectionAfterDeleteHook =>
  ({ doc }) => {
    refresh(tag, doc?.slug);
    return doc;
  };
