"use client";
import Link from "next/link";
export default function ReviewError({ reset }: { reset: () => void }) {
  return (
    <main>
      <h1>Could not open this CV</h1>
      <p role="alert">
        Check the run address, database and private context file. Older
        approvals may require the original context.
      </p>
      <button onClick={reset}>Try again</button>{" "}
      <Link href="/">Return to import</Link>
    </main>
  );
}
