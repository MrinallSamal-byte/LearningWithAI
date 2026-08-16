'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Brain, ArrowLeft, Loader2 } from 'lucide-react';
import { useAuth } from '@/components/auth-provider';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function SignUpPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { signUp } = useAuth();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 6) { setError('Password must be at least 6 characters'); return; }
    setLoading(true);
    const { error } = await signUp(email, password);
    if (error) { setLoading(false); setError(error); return; }

    const { data: sessionData } = await supabase.auth.getSession();
    const userId = sessionData.session?.user?.id;
    if (userId) {
      await supabase.from('profiles').upsert({
        id: userId, display_name: displayName || email.split('@')[0],
        preferred_language: 'python', learning_style: 'balanced', skill_level: 'beginner',
      });
    }
    setLoading(false);
    router.push('/dashboard');
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <Link href="/" className="flex items-center gap-2 justify-center mb-10">
          <div className="w-7 h-7 rounded-md border border-foreground/20 flex items-center justify-center">
            <Brain className="w-4 h-4" />
          </div>
          <span className="font-medium text-sm">CodeMentor</span>
        </Link>

        <div className="space-y-6">
          <div>
            <h1 className="text-xl font-semibold tracking-tight">Create account</h1>
            <p className="text-sm text-muted-foreground mt-1">Start learning in seconds.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="name" className="text-xs">Name <span className="text-muted-foreground/60">(optional)</span></Label>
              <Input id="name" type="text" placeholder="Your name" value={displayName}
                onChange={(e) => setDisplayName(e.target.value)} className="bg-background/50 h-10" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-xs">Email</Label>
              <Input id="email" type="email" placeholder="you@example.com" value={email}
                onChange={(e) => setEmail(e.target.value)} required autoComplete="email"
                className="bg-background/50 h-10" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password" className="text-xs">Password</Label>
              <Input id="password" type="password" placeholder="At least 6 characters" value={password}
                onChange={(e) => setPassword(e.target.value)} required autoComplete="new-password"
                className="bg-background/50 h-10" />
            </div>

            {error && <p className="text-xs text-destructive">{error}</p>}

            <Button type="submit" className="w-full h-10 text-sm" disabled={loading}>
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Create account'}
            </Button>
          </form>

          <p className="text-xs text-muted-foreground text-center">
            Have an account?{' '}
            <Link href="/signin" className="text-foreground underline underline-offset-2">Sign in</Link>
          </p>
        </div>

        <Link href="/" className="flex items-center justify-center gap-1.5 mt-10 text-xs text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="w-3 h-3" /> Home
        </Link>
      </div>
    </div>
  );
}
