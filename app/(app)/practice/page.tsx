'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Code2, ArrowRight, CheckCircle2, Clock } from 'lucide-react';
import { useAuth } from '@/components/auth-provider';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';

export default function PracticePage() {
  const { user } = useAuth();
  const [submissions, setSubmissions] = useState<{ id: string; language: string; problem_title: string; status: string; created_at: string }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data } = await supabase.from('code_submissions')
        .select('id, language, problem_title, status, created_at')
        .eq('user_id', user.id).order('created_at', { ascending: false }).limit(20);
      setSubmissions(data ?? []);
      setLoading(false);
    })();
  }, [user]);

  return (
    <div className="p-6 sm:p-8 max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Practice</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Your code submissions</p>
        </div>
        <Link href="/learn"><Button size="sm" className="text-xs">New session <ArrowRight className="w-3 h-3 ml-1" /></Button></Link>
      </div>

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading...</p>
      ) : submissions.length === 0 ? (
        <div className="text-center py-12 border border-dashed border-border rounded-lg">
          <Code2 className="w-8 h-8 text-muted-foreground/40 mx-auto mb-3" />
          <p className="text-sm font-medium">No submissions yet</p>
          <p className="text-xs text-muted-foreground mt-1 mb-4 max-w-xs mx-auto">Start a session and the AI will give you practice problems.</p>
          <Link href="/learn"><Button size="sm" variant="outline" className="text-xs">Start learning</Button></Link>
        </div>
      ) : (
        <div className="space-y-1">
          {submissions.map((s) => (
            <div key={s.id} className="flex items-start gap-3 p-3 rounded-lg border border-border">
              {s.status === 'passed' ? <CheckCircle2 className="w-4 h-4 text-foreground mt-0.5 shrink-0" /> : <Clock className="w-4 h-4 text-muted-foreground mt-0.5 shrink-0" />}
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium truncate">{s.problem_title || 'Untitled'}</div>
                <div className="text-xs text-muted-foreground capitalize">{s.language} · {new Date(s.created_at).toLocaleDateString()}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
