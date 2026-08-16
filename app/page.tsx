'use client';

import Link from 'next/link';
import { Brain, ArrowRight, Eye, Code2, MessageSquare, Sparkles } from 'lucide-react';
import { useAuth } from '@/components/auth-provider';
import { Button } from '@/components/ui/button';

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-md border border-foreground/20 flex items-center justify-center">
              <Brain className="w-4 h-4" />
            </div>
            <span className="font-medium text-sm tracking-tight">CodeMentor</span>
          </Link>
          <div className="flex items-center gap-1">
            {user ? (
              <Link href="/dashboard">
                <Button size="sm" variant="ghost" className="text-xs">Dashboard</Button>
              </Link>
            ) : (
              <>
                <Link href="/signin"><Button size="sm" variant="ghost" className="text-xs">Sign in</Button></Link>
                <Link href="/signup"><Button size="sm" className="text-xs">Get started</Button></Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative pt-32 pb-24 px-6">
        <div className="absolute inset-0 dot-pattern opacity-40" />
        <div className="relative max-w-2xl mx-auto text-center">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-border text-xs text-muted-foreground mb-8">
            <Sparkles className="w-3 h-3" />
            AI coding tutor that adapts to you
          </div>

          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-6 leading-tight">
            Learn to code with a<br />
            tutor that knows you.
          </h1>

          <p className="text-muted-foreground text-base sm:text-lg mb-10 max-w-md mx-auto leading-relaxed">
            Conversational lessons. Interactive simulations. Real coding practice. All in one place.
          </p>

          <div className="flex items-center justify-center gap-3">
            <Link href={user ? '/dashboard' : '/signup'}>
              <Button size="default" className="text-sm">
                Start learning <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
              </Button>
            </Link>
            <Link href="#how">
              <Button variant="outline" size="default" className="text-sm">How it works</Button>
            </Link>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="py-20 px-6 border-t border-border/50">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-sm font-medium text-muted-foreground mb-12 text-center tracking-wide uppercase">How it works</h2>
          <div className="space-y-1">
            {[
              { n: '01', title: 'Learn', desc: 'The AI teaches a concept conversationally with a live simulation.' },
              { n: '02', title: 'Practice', desc: 'You write real code to solve a problem at your level.' },
              { n: '03', title: 'Feedback', desc: 'The AI evaluates your code and gives encouraging feedback.' },
              { n: '04', title: 'Adapt', desc: 'It decides what to do next based on how you did.' },
            ].map((s) => (
              <div key={s.n} className="flex items-start gap-6 py-5 border-b border-border/30 last:border-0">
                <span className="text-xs text-muted-foreground font-mono tabular-nums pt-0.5">{s.n}</span>
                <div>
                  <h3 className="font-medium text-sm mb-1">{s.title}</h3>
                  <p className="text-sm text-muted-foreground">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-6 border-t border-border/50">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-sm font-medium text-muted-foreground mb-12 text-center tracking-wide uppercase">Features</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-px bg-border/30 rounded-lg overflow-hidden">
            {[
              { icon: MessageSquare, title: 'Chat', desc: 'Conversational teaching with memory.' },
              { icon: Eye, title: 'Simulations', desc: 'See algorithms work step by step.' },
              { icon: Code2, title: 'Code Editor', desc: 'Write and run code in your browser.' },
            ].map((f) => (
              <div key={f.title} className="bg-card p-6">
                <f.icon className="w-5 h-5 mb-4 text-muted-foreground" />
                <h3 className="font-medium text-sm mb-1">{f.title}</h3>
                <p className="text-xs text-muted-foreground">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6 border-t border-border/50">
        <div className="max-w-md mx-auto text-center">
          <h2 className="text-2xl font-bold tracking-tight mb-3">Start today.</h2>
          <p className="text-sm text-muted-foreground mb-8">Free. No credit card needed.</p>
          <Link href={user ? '/dashboard' : '/signup'}>
            <Button className="text-sm">
              {user ? 'Go to dashboard' : 'Create account'} <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-6 border-t border-border/50">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <span className="text-xs text-muted-foreground">CodeMentor AI</span>
          <span className="text-xs text-muted-foreground">© 2025</span>
        </div>
      </footer>
    </div>
  );
}
