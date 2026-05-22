import Link from 'next/link';
import { Bot, FileText, Code2, BarChart3, ArrowRight, Zap, Shield, Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';

const features = [
  {
    icon: FileText,
    title: 'Upload your docs',
    description: 'Drop in PDFs, text files, or markdown. We process and index them instantly.',
  },
  {
    icon: Bot,
    title: 'AI answers, not search results',
    description: 'Powered by Gemini, your chatbot understands context and answers questions naturally.',
  },
  {
    icon: Code2,
    title: 'One script tag to embed',
    description: 'Copy two lines of code and your chat widget appears on any website — no framework required.',
  },
  {
    icon: BarChart3,
    title: 'Built-in analytics',
    description: 'See token usage, conversation volume, and message history in a clean dashboard.',
  },
  {
    icon: Zap,
    title: 'Streaming responses',
    description: 'Answers stream token by token so users never wait for a slow spinner.',
  },
  {
    icon: Shield,
    title: 'Your data, your chatbot',
    description: 'Each chatbot is scoped to your account. Nobody else sees your documents or conversations.',
  },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <header className="border-b">
        <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bot size={20} className="text-primary" />
            <span className="font-bold tracking-tight">RAGChat</span>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" asChild>
              <Link href="/login">Sign in</Link>
            </Button>
            <Button asChild>
              <Link href="/signup">Get started free</Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-5xl mx-auto px-6 py-24 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border bg-muted text-sm text-muted-foreground mb-6">
          <Globe size={14} />
          Embed on any website in minutes
        </div>
        <h1 className="text-5xl font-bold tracking-tight mb-6 leading-tight">
          Turn your docs into a<br />
          <span className="text-primary">24/7 AI support agent</span>
        </h1>
        <p className="text-xl text-muted-foreground max-w-xl mx-auto mb-10">
          Upload a PDF or text file, get an embeddable chat widget powered by Gemini. No infra to manage, no prompts to tune.
        </p>
        <div className="flex items-center justify-center gap-3">
          <Button size="lg" asChild>
            <Link href="/signup">
              Start for free <ArrowRight size={18} className="ml-2" />
            </Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link href="/login">Sign in</Link>
          </Button>
        </div>
      </section>

      {/* Features */}
      <section className="border-t bg-muted/40">
        <div className="max-w-5xl mx-auto px-6 py-20">
          <h2 className="text-3xl font-bold tracking-tight text-center mb-12">
            Everything you need, nothing you don&apos;t
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((f) => (
              <div key={f.title} className="space-y-3">
                <div className="w-10 h-10 rounded-lg bg-background border flex items-center justify-center">
                  <f.icon size={18} className="text-primary" />
                </div>
                <h3 className="font-semibold">{f.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="max-w-5xl mx-auto px-6 py-20">
        <h2 className="text-3xl font-bold tracking-tight text-center mb-12">Up and running in 3 steps</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { step: '1', title: 'Create an account', body: 'Sign up with email. No credit card required.' },
            { step: '2', title: 'Upload your knowledge base', body: 'Drag in your PDF, FAQ doc, or support guide.' },
            { step: '3', title: 'Embed on your site', body: 'Copy the two-line snippet and paste it into your HTML.' },
          ].map((item) => (
            <div key={item.step} className="flex gap-4">
              <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold shrink-0 mt-0.5">
                {item.step}
              </div>
              <div>
                <h3 className="font-semibold mb-1">{item.title}</h3>
                <p className="text-sm text-muted-foreground">{item.body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="border-t bg-muted/40">
        <div className="max-w-5xl mx-auto px-6 py-20 text-center">
          <h2 className="text-3xl font-bold tracking-tight mb-4">Ready to build your AI support agent?</h2>
          <p className="text-muted-foreground mb-8 max-w-md mx-auto">
            Join thousands of teams using RAGChat to deflect support tickets and answer questions instantly.
          </p>
          <Button size="lg" asChild>
            <Link href="/signup">
              Get started free <ArrowRight size={18} className="ml-2" />
            </Link>
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t">
        <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Bot size={16} />
            <span>RAGChat</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/login" className="hover:text-foreground transition-colors">Sign in</Link>
            <Link href="/signup" className="hover:text-foreground transition-colors">Sign up</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
