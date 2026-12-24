"use client";

import { UnexpectedError } from "@/screens/MessageScreen/UnexpectedError";

// Next.js shows this when a page or an action breaks. "retry" loads the page's
// data again and, if that works, puts the page back.
export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return <UnexpectedError onTryAgain={retry} />;
}
