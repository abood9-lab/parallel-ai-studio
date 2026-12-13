import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Code2,
  Database,
  Eye,
  GitBranch,
  Layers3,
  ShieldCheck,
  TerminalSquare,
  Users,
  Zap,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import sculpture from "@/assets/codzer-sculpture.asset.json";

const capabilities = [
  {
    icon: Code2,
    title: "Code you can call your own.",
    text: "Follow the files as they take shape. Review, edit and download your source project — your idea stays yours.",
  },
  {
    icon: Eye,
    title: "See the idea come alive.",
    text: "Keep your code and preview side by side. Explore different screen sizes without leaving your workspace.",
  },
  {
    icon: TerminalSquare,
    title: "A real place to run it.",
    text: "Use a cloud terminal to install tools, run commands and inspect your project in a private development environment.",
  },
  {
    icon: ShieldCheck,
    title: "Your keys. Kept private.",
    text: "Add service credentials through the secure secrets panel, rather than placing private keys in your app's browser code.",
  },
];

export function ProductShowcase() {
  return (
    <div id="product" className="codzer-showcase relative mx-auto mt-16 max-w-6xl scroll-mt-24">
      <div className="codzer-studio-bar">
        <span className="inline-flex items-center gap-2">
          <Zap className="size-4 text-primary" /> codzer / studio
        </span>
        <span className="hidden sm:block">
          The distance between an idea and an app. Reimagined.
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="size-1.5 rounded-full bg-success" /> Workspace preview
        </span>
      </div>
      <div className="codzer-showcase-body">
        <div className="codzer-showcase-copy">
          <span className="codzer-eyebrow">A NEW WAY TO CREATE</span>
          <h2>
            Less friction.
            <br />
            More imagination.
          </h2>
          <p>
            One connected workspace for the conversation, the code and everything that comes next.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {["AI-powered", "Multi-platform", "Your source code"].map((x) => (
              <span key={x} className="codzer-tag">
                {x}
              </span>
            ))}
          </div>
        </div>
        <img
          src={sculpture.url}
          alt="An illuminated violet glass ribbon, sculpted into an architectural loop"
          width={1792}
          height={1008}
          fetchPriority="high"
          className="codzer-art"
        />
        <div className="codzer-floating-note">
          <div className="flex items-center gap-2 text-sm font-medium">
            <Layers3 className="size-4 text-primary" /> Built around your idea
          </div>
          <p className="mt-1 text-xs text-muted-foreground">Think it. Shape it. Make it real.</p>
        </div>
      </div>
      <div className="codzer-platforms">
        {["WEB APPLICATIONS", "FLUTTER", "ANDROID", "iPHONE", "DESKTOP"].map((x) => (
          <span key={x}>{x}</span>
        ))}
      </div>
    </div>
  );
}

export function HomepageSections() {
  return (
    <>
      <section className="codzer-section pb-8">
        <div className="codzer-model-row">
          <span className="codzer-eyebrow">YOUR WORKFLOW. YOUR MODEL.</span>
          <div className="flex flex-wrap justify-center gap-x-10 gap-y-4 text-lg font-semibold text-muted-foreground">
            {["OpenAI", "Claude", "Gemini", "DeepSeek", "OpenRouter", "Groq"].map((x) => (
              <span key={x}>{x}</span>
            ))}
          </div>
        </div>
      </section>
      <section id="features" className="codzer-section scroll-mt-24">
        <div className="codzer-section-heading">
          <span className="codzer-eyebrow">01 / THE CREATIVE WORKSPACE</span>
          <h2>
            Not just an answer.
            <br />
            <span className="text-muted-foreground">Your next big thing.</span>
          </h2>
          <p>
            Go beyond a chat window. Bring the tools you need to build into the same place as the
            idea that started it.
          </p>
        </div>
        <div className="codzer-capabilities">
          {capabilities.map(({ icon: Icon, title, text }, i) => (
            <article key={title} className="codzer-feature">
              <div className="flex items-center justify-between">
                <Icon className="size-6 text-primary" />
                <span className="font-mono text-xs text-muted-foreground">0{i + 1}</span>
              </div>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="codzer-section">
        <div className="codzer-dual-grid">
          <article className="codzer-flagship">
            <span className="codzer-eyebrow">MULTI-AGENT</span>
            <h2>
              One vision.
              <br />A whole team.
            </h2>
            <p>
              Let specialist agents work on separate tasks in parallel, while you follow their
              progress and review the result.
            </p>
            <div
              className="codzer-agent-diagram"
              aria-label="Illustration of parallel specialist agents"
            >
              <div className="codzer-agent-lead">
                <GitBranch className="size-4" /> Your idea / Supervisor
              </div>
              <div className="codzer-agent-lanes">
                {["Architect", "Coder 01", "Coder 02"].map((x, i) => (
                  <div key={x}>
                    <span className="codzer-agent-dot" />
                    <span>{x}</span>
                    <div className="codzer-progress">
                      <span style={{ width: `${92 - i * 13}%` }} />
                    </div>
                    <span className="text-[10px] text-muted-foreground">
                      {i === 0 ? "Planning the structure" : "Working in parallel"}
                    </span>
                  </div>
                ))}
              </div>
              <p className="text-center text-[10px] text-muted-foreground">Illustrative workflow</p>
            </div>
          </article>
          <article className="codzer-flagship">
            <span className="codzer-eyebrow">CODZER CLOUD</span>
            <h2>
              Your app.
              <br />
              Connected.
            </h2>
            <p>
              Bring data, app users and file storage into your project. Manage the essentials from
              the Cloud panel beside your code.
            </p>
            <div
              className="codzer-cloud-diagram"
              aria-label="Illustration of Codzer Cloud services"
            >
              <div className="codzer-cloud-core">
                <Database className="size-8" />
                <span>codzer cloud</span>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {[
                  [Database, "Data"],
                  [Users, "App users"],
                  [Layers3, "Storage"],
                ].map(([Icon, label]) => {
                  const CloudIcon = Icon as typeof Database;
                  return (
                    <div key={String(label)} className="codzer-cloud-node">
                      <CloudIcon className="size-4" />
                      <span>{String(label)}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </article>
        </div>
      </section>
      <section className="codzer-section">
        <div className="codzer-code-feature">
          <div>
            <span className="codzer-eyebrow">BUILT FOR MORE THAN ONE LANGUAGE</span>
            <h2>
              Different languages.
              <br />
              <span className="text-gradient">Same creative freedom.</span>
            </h2>
            <p>
              Explore browser-based previews for supported languages, and use a connected cloud
              environment for projects that need a compiler or runtime.
            </p>
            <div className="mt-7 flex flex-wrap gap-2">
              {["TypeScript", "Python", "Go", "Rust", "Java", "C++"].map((x) => (
                <span className="codzer-tag" key={x}>
                  {x}
                </span>
              ))}
            </div>
          </div>
          <div className="codzer-code-window">
            <div className="codzer-studio-bar">
              <span>hello.py</span>
              <span>Python</span>
            </div>
            <pre>
              <code>
                <span className="text-primary">def</span>
                {
                  ' create_something_new(idea):\n    possibilities = [\n        "a better workflow",\n        "your first product",\n        "something unexpected"\n    ]\n    return idea + possibilities\n\n'
                }
                <span className="text-primary">print</span>
                {'("Hello, possibilities.")'}
              </code>
            </pre>
            <div className="codzer-console">
              <span className="text-muted-foreground">OUTPUT / EXAMPLE</span>
              <p className="mt-3 flex items-center gap-2">
                <Check className="size-3.5 text-success" /> Hello, possibilities.
              </p>
            </div>
          </div>
        </div>
      </section>
      <section id="how" className="codzer-section scroll-mt-24">
        <div className="codzer-section-heading">
          <span className="codzer-eyebrow">02 / FROM WHAT IF TO WHAT'S NEXT</span>
          <h2>
            A little conversation.
            <br />A lot of possibility.
          </h2>
        </div>
        <div className="codzer-steps">
          {[
            [
              "Describe your vision.",
              "Start with a problem, a spark or a sentence. Tell Codzer what you want to create.",
            ],
            [
              "Shape it together.",
              "Use planning to refine the direction. Follow the code, review the preview and make it your own.",
            ],
            [
              "Take the next step.",
              "Test your project, download the source and continue building with the tools that suit you.",
            ],
          ].map(([title, text], i) => (
            <article key={title}>
              <span className="codzer-step-number">0{i + 1}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>
      <section className="codzer-section">
        <div className="codzer-community">
          <div>
            <span className="codzer-eyebrow">IDEAS ARE BETTER TOGETHER</span>
            <h2>
              Find your people.
              <br />
              Build your next chapter.
            </h2>
            <p>
              Explore public projects, share what you are working on and meet the people behind the
              ideas.
            </p>
            <Link to="/community" search={{ tab: "posts" }} className="codzer-link-button">
              Explore the community <ArrowUpRight className="size-4" />
            </Link>
          </div>
          <div className="codzer-community-art" aria-hidden="true">
            <div className="codzer-orbit orbit-one" />
            <div className="codzer-orbit orbit-two" />
            <div className="codzer-orbit-center">
              <Users className="size-10" />
            </div>
            {[Code2, Layers3, GitBranch, Zap].map((Icon, i) => (
              <div key={i} className={`codzer-orbit-icon orbit-icon-${i}`}>
                <Icon className="size-5" />
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="codzer-section">
        <div className="codzer-last-call">
          <span className="codzer-eyebrow">THE NEXT CHAPTER IS YOURS</span>
          <h2>
            What will you
            <br />
            <span className="text-gradient">create next?</span>
          </h2>
          <p>You bring the idea. Let's make room for it.</p>
          <button
            type="button"
            className="codzer-link-button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          >
            Start with an idea <ArrowRight className="size-4" />
          </button>
        </div>
      </section>
    </>
  );
}

export function CodzerFooter() {
  return (
    <footer className="codzer-footer">
      <div className="mx-auto max-w-6xl">
        <div className="flex items-center justify-between gap-4">
          <span className="codzer-eyebrow">IMAGINATION, AMPLIFIED.</span>
          <span className="hidden text-xs text-muted-foreground sm:block">
            An AI app-building studio by PIWAIC
          </span>
        </div>
        <div className="codzer-giant" aria-label="Codzer">
          CODZER
        </div>
        <div className="codzer-footer-links">
          <div>
            <BrandLogo showSub />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
              A space for ambitious ideas.
              <br />
              And the people who build them.
            </p>
          </div>
          <nav aria-label="Product navigation">
            <span>CREATE</span>
            <Link to="/chat">Workspace</Link>
            <Link to="/pricing">Pricing</Link>
            <Link to="/business">Business</Link>
            <Link to="/community" search={{ tab: "posts" }}>
              Community
            </Link>
            <Link to="/explore" search={{ q: "" }}>
              Explore builders
            </Link>
          </nav>
          <nav aria-label="Company navigation">
            <span>CODZER</span>
            <Link to="/about">About</Link>
            <Link to="/privacy">Privacy</Link>
            <Link to="/terms">Terms</Link>
          </nav>
          <div>
            <span className="codzer-eyebrow">MAKE SOMETHING MATTER.</span>
            <p className="mt-4 text-sm text-muted-foreground">
              From the first spark
              <br />
              to your next possibility.
            </p>
          </div>
        </div>
        <div className="codzer-footer-bottom">
          <span>© {new Date().getFullYear()} Codzer. All rights reserved.</span>
          <span>
            Made for what comes next. <ArrowUpRight className="ml-1 inline size-3" />
          </span>
        </div>
      </div>
    </footer>
  );
}
