import Link from 'next/link';
import Image from 'next/image';
import { Bot, FileText, Code2, BarChart3, ArrowRight, Zap, Shield, Globe, Sparkles, Check } from 'lucide-react';

const features = [
  {
    icon: FileText,
    title: 'Upload your docs',
    description: 'Drop in PDFs, text files, or markdown. We process and index them instantly.',
    gradient: 'from-violet-500 to-purple-600',
  },
  {
    icon: Bot,
    title: 'AI answers, not search results',
    description: 'Powered by Gemini, your chatbot understands context and answers questions naturally.',
    gradient: 'from-blue-500 to-cyan-600',
  },
  {
    icon: Code2,
    title: 'One script tag to embed',
    description: 'Copy two lines of code and your chat widget appears on any website — no framework required.',
    gradient: 'from-emerald-500 to-teal-600',
  },
  {
    icon: BarChart3,
    title: 'Built-in analytics',
    description: 'See token usage, conversation volume, and message history in a clean dashboard.',
    gradient: 'from-orange-500 to-amber-600',
  },
  {
    icon: Zap,
    title: 'Streaming responses',
    description: 'Answers stream token by token so users never wait for a slow spinner.',
    gradient: 'from-yellow-500 to-orange-600',
  },
  {
    icon: Shield,
    title: 'Your data, your chatbot',
    description: 'Each chatbot is scoped to your account. Nobody else sees your documents or conversations.',
    gradient: 'from-pink-500 to-rose-600',
  },
];

const steps = [
  {
    step: '01',
    title: 'Create your account',
    body: 'Sign up with email in seconds. No credit card required to get started.',
    icon: Globe,
  },
  {
    step: '02',
    title: 'Upload your knowledge base',
    body: 'Drag in your PDF, FAQ doc, or support guide and we index it instantly.',
    icon: FileText,
  },
  {
    step: '03',
    title: 'Embed on your site',
    body: 'Copy the two-line snippet and paste it into your HTML. Live in minutes.',
    icon: Code2,
  },
];

export default function Home() {
  return (
    <div className="landing-root">
      {/* Animated background */}
      <div className="bg-orb bg-orb-1" />
      <div className="bg-orb bg-orb-2" />
      <div className="bg-orb bg-orb-3" />
      <div className="bg-grid" />

      {/* Nav */}
      <header className="landing-nav">
        <div className="landing-container nav-inner">
          <div className="nav-logo">
            <div className="logo-icon">
              <Bot size={18} />
            </div>
            <span className="logo-text">RAGChat</span>
          </div>
          <nav className="nav-links">
            <a href="#features" className="nav-link">Features</a>
            <a href="#how-it-works" className="nav-link">How it works</a>
          </nav>
          <div className="nav-actions">
            <Link href="/login" className="btn-ghost">Sign in</Link>
            <Link href="/signup" className="btn-primary">
              Get started free <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="hero-section">
        <div className="landing-container hero-inner">
          <div className="hero-badge">
            <Sparkles size={13} />
            <span>Powered by Gemini AI</span>
          </div>
          <h1 className="hero-heading">
            Turn your docs into a<br />
            <span className="gradient-text">24/7 AI support agent</span>
          </h1>
          <p className="hero-subheading">
            Upload a PDF or text file and get an embeddable chat widget in minutes.
            No infra to manage, no prompts to tune — just drop in a script tag.
          </p>
          <div className="hero-ctas">
            <Link href="/signup" className="btn-primary btn-lg">
              Start for free <ArrowRight size={18} />
            </Link>
            <Link href="/login" className="btn-outline btn-lg">
              Sign in
            </Link>
          </div>
          <div className="hero-trust">
            {['No credit card required', 'Free tier available', 'Live in minutes'].map((item) => (
              <div key={item} className="trust-item">
                <Check size={13} className="trust-check" />
                <span>{item}</span>
              </div>
            ))}
          </div>

          {/* Hero visual */}
          <div className="hero-visual">
            <div className="hero-glow" />
            <div className="hero-image-card">
              <Image
                src="/hero-chat.png"
                alt="RAGChat widget preview"
                width={540}
                height={480}
                className="hero-img"
                priority
              />
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="features-section">
        <div className="landing-container">
          <div className="section-header">
            <div className="section-badge">Features</div>
            <h2 className="section-heading">Everything you need, nothing you don&apos;t</h2>
            <p className="section-sub">A complete platform for deploying AI-powered support on your website.</p>
          </div>
          <div className="features-grid">
            {features.map((f) => (
              <div key={f.title} className="feature-card">
                <div className={`feature-icon-wrap bg-gradient-to-br ${f.gradient}`}>
                  <f.icon size={20} />
                </div>
                <h3 className="feature-title">{f.title}</h3>
                <p className="feature-desc">{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="steps-section">
        <div className="landing-container">
          <div className="section-header">
            <div className="section-badge">How it works</div>
            <h2 className="section-heading">Up and running in 3 steps</h2>
            <p className="section-sub">Deploy your AI chatbot faster than making a cup of coffee.</p>
          </div>
          <div className="steps-grid">
            {steps.map((item, i) => (
              <div key={item.step} className="step-card">
                <div className="step-number">{item.step}</div>
                {i < steps.length - 1 && <div className="step-connector" />}
                <div className="step-icon-wrap">
                  <item.icon size={22} />
                </div>
                <h3 className="step-title">{item.title}</h3>
                <p className="step-body">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Code snippet */}
      <section className="snippet-section">
        <div className="landing-container">
          <div className="snippet-card">
            <div className="snippet-left">
              <div className="section-badge">Embed</div>
              <h2 className="snippet-heading">Two lines of code.<br />That&apos;s it.</h2>
              <p className="snippet-sub">
                Drop our lightweight script tag into any HTML page — no framework, no build step, no configuration needed.
              </p>
              <Link href="/signup" className="btn-primary btn-md">
                Get your embed code <ArrowRight size={16} />
              </Link>
            </div>
            <div className="snippet-right">
              <div className="code-window">
                <div className="code-window-header">
                  <span className="code-dot code-dot-red" />
                  <span className="code-dot code-dot-yellow" />
                  <span className="code-dot code-dot-green" />
                  <span className="code-filename">index.html</span>
                </div>
                <pre className="code-block"><code>{`<script>
  window.ragchatConfig = {
    chatbotId: "your-chatbot-id",
    apiHost: "https://api.ragchat.app"
  };
</script>
<script src="https://cdn.ragchat.app/widget.js"
  async>
</script>`}</code></pre>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section">
        <div className="landing-container cta-inner">
          <div className="cta-glow" />
          <div className="cta-badge">
            <Sparkles size={13} />
            Get started today
          </div>
          <h2 className="cta-heading">Ready to build your AI support agent?</h2>
          <p className="cta-sub">
            Join thousands of teams using RAGChat to deflect support tickets and answer questions instantly.
          </p>
          <Link href="/signup" className="btn-primary btn-xl">
            Get started free <ArrowRight size={20} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="landing-container footer-inner">
          <div className="footer-logo">
            <Bot size={16} />
            <span>RAGChat</span>
          </div>
          <p className="footer-copy">© 2025 RAGChat. Built with Gemini AI.</p>
          <div className="footer-links">
            <Link href="/login" className="footer-link">Sign in</Link>
            <Link href="/signup" className="footer-link">Sign up</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
