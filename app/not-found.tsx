import Link from "next/link";

export default function NotFoundPage() {
  return (
    <section className="section-stack">
      <article className="empty-state">
        <h1>Page not found</h1>
        <p>The slug does not exist or has not been published yet.</p>
        <p>
          <Link href="/">Return home</Link>
        </p>
      </article>
    </section>
  );
}
