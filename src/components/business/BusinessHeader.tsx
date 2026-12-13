import { Link } from "@tanstack/react-router";
import { ArrowUpRight, BriefcaseBusiness, MessageSquare, Plus } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";

export function BusinessHeader({ onListProject }: { onListProject: () => void }) {
  const { user, profile } = useAuth();
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/90 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center gap-4 px-4 sm:px-6 lg:px-8">
        <Link to="/" aria-label="Codzer home" className="shrink-0">
          <BrandLogo />
        </Link>
        <span className="hidden h-5 w-px bg-border sm:block" />
        <span className="hidden items-center gap-1.5 text-xs font-semibold text-muted-foreground sm:inline-flex">
          <BriefcaseBusiness className="size-3.5" /> Business
        </span>
        <nav className="ml-auto flex items-center gap-1 sm:gap-2" aria-label="Business navigation">
          <Link
            to="/messages"
            search={{}}
            className="hidden rounded-lg px-3 py-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground md:inline-flex"
          >
            <MessageSquare className="mr-1.5 size-3.5" /> Messages
          </Link>
          {user ? (
            <Link
              to="/u/$username"
              params={{ username: profile?.username || "" }}
              className="hidden max-w-32 truncate px-2 text-xs font-medium text-muted-foreground hover:text-foreground sm:block"
            >
              {profile?.display_name || "My profile"}
            </Link>
          ) : (
            <Button asChild variant="ghost" size="sm">
              <Link to="/auth" search={{ mode: "signin" }}>
                Sign in
              </Link>
            </Button>
          )}
          <Button onClick={onListProject} size="sm" className="rounded-lg px-3 sm:px-4">
            <Plus /> <span className="hidden xs:inline">List a project</span>
            <span className="xs:hidden">List</span>
          </Button>
          <Link
            to="/chat"
            search={{}}
            aria-label="Open Codzer builder"
            className="hidden size-8 items-center justify-center rounded-lg border border-border text-muted-foreground hover:text-primary sm:inline-flex"
          >
            <ArrowUpRight className="size-4" />
          </Link>
        </nav>
      </div>
    </header>
  );
}
