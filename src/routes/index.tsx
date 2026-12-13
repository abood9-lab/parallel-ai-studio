import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  BriefcaseBusiness,
  SendHorizontal,
  Code2,
  Cpu,
  Eye,
  KeyRound,
  ListChecks,
  Newspaper,
  Sparkles,
  TerminalSquare,
  Users,
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import type { ExecutionMode, ProviderId } from "@/lib/types";
import { getAppPlatform, type AppPlatform } from "@/lib/app-platforms";
import { BrandLogo } from "@/components/BrandLogo";
import { ModelSelector } from "@/components/ModelSelector";
import { AuthModal } from "@/components/AuthModal";
import { ModeSelector } from "@/components/ModeSelector";
import { PlatformSelector } from "@/components/PlatformSelector";
import { HomepageSections, CodzerFooter, ProductShowcase } from "@/components/home/CodzerHomepage";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Codzer — From imagination to creation" },
      {
        name: "description",
        content:
          "Build downloadable web, Flutter, Android, iPhone and desktop apps with AI, live code and automated checks in a cloud terminal.",
      },
      { property: "og:title", content: "Codzer — From imagination to creation" },
      {
        property: "og:description",
        content:
          "Build downloadable web, Flutter, Android, iPhone and desktop apps with AI, live code and automated checks in a cloud terminal.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const [prompt, setPrompt] = useState("");
  const [provider, setProvider] = useState<ProviderId>("lovable");
  const [model, setModel] = useState("openai/gpt-6.1-terra");
  const [mode, setMode] = useState<ExecutionMode>("build");
  const [appPlatform, setAppPlatform] = useState<AppPlatform>("web");
  const [authModalOpen, setAuthModalOpen] = useState(false);

  useEffect(() => {
    if (!loading && user) {
      const raw = sessionStorage.getItem("pending_prompt");
      if (raw) {
        sessionStorage.removeItem("pending_prompt");
        try {
          const parsed = JSON.parse(raw) as {
            prompt: string;
            provider?: ProviderId;
            model?: string;
            mode?: ExecutionMode;
            appPlatform?: AppPlatform;
          };
          void navigate({
            to: "/chat",
            search: {
              prompt: parsed.prompt,
              provider: parsed.provider ?? "lovable",
              model: parsed.model ?? "openai/gpt-6.1-terra",
              mode: parsed.mode ?? "build",
              appPlatform: parsed.appPlatform ?? "web",
            },
            replace: true,
          });
          return;
        } catch {
          // ignore invalid pending prompt
        }
      }
    }
  }, [loading, user, navigate]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = prompt.trim();
    if (!text) return;

    if (!user) {
      sessionStorage.setItem(
        "pending_prompt",
        JSON.stringify({ prompt: text, provider, model, mode, appPlatform }),
      );
      setAuthModalOpen(true);
      return;
    }

    void navigate({
      to: "/chat",
      search: { prompt: text, provider, model, mode, appPlatform },
    });
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3">
          <Link to="/">
            <BrandLogo />
          </Link>
          <nav className="hidden items-center gap-8 text-sm text-muted-foreground md:flex">
            <a href="#product" className="transition-colors hover:text-foreground">
              Product
            </a>
            <a href="#features" className="transition-colors hover:text-foreground">
              Features
            </a>
            <a href="#how" className="transition-colors hover:text-foreground">
              How it works
            </a>
            <Link to="/business" className="transition-colors hover:text-foreground">
              Business
            </Link>
            <Link
              to="/community"
              search={{ tab: "posts" }}
              className="transition-colors hover:text-foreground"
            >
              Community
            </Link>
            <Link
              to="/explore"
              search={{ q: "" }}
              className="transition-colors hover:text-foreground"
            >
              Builders
            </Link>
            <Link to="/pricing" className="transition-colors hover:text-foreground">
              Pricing
            </Link>
          </nav>
          <div className="flex items-center gap-2">
            <Link
              to="/business"
              aria-label="Open Codzer Business"
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-medium text-muted-foreground hover:bg-secondary hover:text-foreground md:hidden"
            >
              <BriefcaseBusiness className="size-4" />
            </Link>
            <Link
              to="/community"
              search={{ tab: "posts" }}
              aria-label="Open community feed"
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-medium text-muted-foreground hover:bg-secondary hover:text-foreground md:hidden"
            >
              <Newspaper className="size-4" />
            </Link>
            {user ? (
              <Link
                to="/chat"
                className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-glow transition-colors hover:bg-primary/90"
              >
                Open workspace <ArrowRight className="size-3.5" />
              </Link>
            ) : (
              <>
                <Link
                  to="/auth"
                  search={{ mode: "signin" }}
                  className="px-3 py-2 text-xs font-semibold text-muted-foreground hover:text-foreground"
                >
                  Sign in
                </Link>
                <Link
                  to="/auth"
                  search={{ mode: "signup" }}
                  className="rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-glow transition-colors hover:bg-primary/90"
                >
                  Get started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <section className="app-backdrop relative overflow-hidden px-5 pb-16 pt-20 sm:pt-28">
        <div aria-hidden className="hero-aurora pointer-events-none absolute inset-0" />
        <div className="reveal-up relative mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card/80 px-3 py-1 text-xs text-muted-foreground backdrop-blur">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-60" />
              <span className="relative inline-flex size-2 rounded-full bg-success" />
            </span>
            Web · Flutter · Android · iPhone · Desktop
          </span>
          <h1 className="mt-6 text-5xl font-bold leading-[1.02] tracking-tighter sm:text-7xl">
            Big ideas. <span className="text-gradient">Real possibilities.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Your imagination, amplified. Create web, mobile and desktop apps with an AI team, live
            previews and a cloud workspace — all in one place.
          </p>

          <form
            onSubmit={handleSubmit}
            className="prompt-shell mx-auto mt-10 max-w-2xl rounded-2xl px-2 pb-1.5 pt-2 text-left"
          >
            <textarea
              rows={2}
              dir="auto"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  handleSubmit(e);
                }
              }}
              placeholder={
                mode === "plan"
                  ? "Describe your idea — you will get a few questions, then a plan"
                  : appPlatform === "web"
                    ? "Ask Whiterchat to build a landing page for…"
                    : `Describe your ${getAppPlatform(appPlatform).shortLabel} project…`
              }
              className="field-sizing-content max-h-56 min-h-14 w-full resize-none bg-transparent px-2 py-1.5 text-sm leading-relaxed text-foreground placeholder:text-muted-foreground focus:outline-none"
            />
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
              <div className="flex min-w-0 items-center gap-0.5">
                <ModelSelector
                  provider={provider}
                  model={model}
                  onSelect={(p, m) => {
                    setProvider(p);
                    setModel(m);
                  }}
                />
                <ModeSelector mode={mode} onSelect={setMode} />
                <PlatformSelector platform={appPlatform} onSelect={setAppPlatform} />
              </div>
              <button
                type="submit"
                aria-label="Start building"
                title="Start building"
                disabled={!prompt.trim()}
                className="prompt-icon enabled:text-primary"
              >
                <SendHorizontal className="size-4" />
              </button>
            </div>
          </form>
        </div>

        <ProductShowcase />
      </section>

      <HomepageSections />
      <CodzerFooter />

      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onSuccess={() => {
          setAuthModalOpen(false);
          void navigate({
            to: "/chat",
            search: { prompt: prompt.trim(), provider, model, mode, appPlatform },
          });
        }}
      />
    </div>
  );
}
