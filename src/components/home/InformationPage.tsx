import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { CodzerFooter } from "@/components/home/CodzerHomepage";

export function InformationPage({
  eyebrow,
  title,
  intro,
  sections,
  draft = false,
}: {
  eyebrow: string;
  title: string;
  intro: string;
  sections: ReadonlyArray<readonly [string, string]>;
  draft?: boolean;
}) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <Link to="/" aria-label="Codzer home">
            <BrandLogo />
          </Link>
          <Link to="/" className="inline-flex items-center gap-2 text-xs text-muted-foreground">
            <ArrowLeft className="size-3.5" /> Back to home
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-6 py-20">
        <span className="codzer-eyebrow">{eyebrow}</span>
        <h1 className="mt-6 text-5xl font-semibold tracking-tighter sm:text-6xl">{title}</h1>
        <p className="mt-6 text-lg leading-relaxed text-muted-foreground">{intro}</p>
        {draft && (
          <div className="mt-8 rounded-xl border border-border bg-card p-5 text-sm leading-relaxed text-muted-foreground">
            <strong className="text-foreground">Draft for owner review.</strong> This page is a
            starting point, not legal advice. Contact details, retention periods and applicable
            legal requirements must be confirmed before publication.
          </div>
        )}
        <div className="mt-14 space-y-10">
          {sections.map(([heading, text]) => (
            <section key={heading}>
              <h2 className="text-xl font-semibold tracking-tight">{heading}</h2>
              <p className="mt-3 text-sm leading-8 text-muted-foreground">{text}</p>
            </section>
          ))}
        </div>
        <Link to="/" className="codzer-link-button">
          Explore Codzer <ArrowLeft className="size-4" />
        </Link>
      </main>
      <CodzerFooter />
    </div>
  );
}
