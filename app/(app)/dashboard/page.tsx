'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Flame, Zap, Trophy, BookOpen, ArrowRight, Clock, Target } from 'lucide-react';
import { useAuth } from '@/components/auth-provider';
import { supabase } from '@/lib/supabase';
import { TRACKS } from '@/lib/content';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';

export default function DashboardPage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<{ display_name?: string; current_streak?: number; total_xp?: number } | null>(null);
  const [sessions, setSessions] = useState<{ id: string; topic: string; language: string; track: string; status: string }[]>([]);
  const [progressRecords, setProgressRecords] = useState<{ topic: string; status: string }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data: p } = await supabase.from('profiles').select('display_name, current_streak, total_xp').eq('id', user.id).maybeSingle();
      setProfile(p);
      const { data: s } = await supabase.from('learning_sessions').select('id, topic, language, track, status').eq('user_id', user.id).order('created_at', { ascending: false }).limit(5);
      setSessions(s ?? []);
      const { data: pr } = await supabase.from('progress_records').select('topic, status').eq('user_id', user.id);
      setProgressRecords(pr ?? []);
      setLoading(false);
    })();
  }, [user]);

  const mastered = progressRecords.filter((p) => p.status === 'mastered').length;
  const inProgress = progressRecords.filter((p) => p.status === 'in_progress').length;
  const total = progressRecords.length;
  const pct = total > 0 ? Math.round((mastered / total) * 100) : 0;

  if (loading) return <div className="flex items-center justify-center h-screen"><div className="w-5 h-5 rounded-md border border-foreground/20 animate-pulse" /></div>;

  return (
    <div className="p-6 sm:p-8 max-w-3xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Welcome{profile?.display_name ? `, ${profile.display_name}` : ''}.</h1>
          <p className="text-sm text-muted-foreground mt-0.5">Continue where you left off.</p>
        </div>
        <Link href="/learn"><Button size="sm" className="text-xs">Start learning <ArrowRight className="w-3 h-3 ml-1" /></Button></Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-px bg-border/30 rounded-lg overflow-hidden">
        {[
          { icon: Flame, label: 'Streak', value: `${profile?.current_streak ?? 0}d` },
          { icon: Zap, label: 'XP', value: `${profile?.total_xp ?? 0}` },
          { icon: Trophy, label: 'Mastered', value: `${mastered}` },
        ].map((s) => (
          <div key={s.label} className="bg-card p-4">
            <s.icon className="w-4 h-4 mb-2 text-muted-foreground" />
            <div className="text-lg font-semibold">{s.value}</div>
            <div className="text-xs text-muted-foreground">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Progress */}
      {total > 0 && (
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">Overall progress</span>
            <span className="text-xs text-muted-foreground">{pct}%</span>
          </div>
          <Progress value={pct} className="h-1.5" />
          <div className="flex gap-4 mt-2 text-xs text-muted-foreground">
            <span>{mastered} mastered</span>
            <span>{inProgress} in progress</span>
            <span>{total - mastered - inProgress} needs review</span>
          </div>
        </div>
      )}

      {/* Recent sessions */}
      <div>
        <h2 className="text-sm font-medium mb-3 flex items-center gap-2"><Clock className="w-3.5 h-3.5" /> Recent sessions</h2>
        {sessions.length === 0 ? (
          <div className="text-center py-8 border border-dashed border-border rounded-lg">
            <p className="text-sm text-muted-foreground mb-3">No sessions yet.</p>
            <Link href="/learn"><Button size="sm" variant="outline" className="text-xs">Start first session <ArrowRight className="w-3 h-3 ml-1" /></Button></Link>
          </div>
        ) : (
          <div className="space-y-1">
            {sessions.map((s) => (
              <Link key={s.id} href={`/session/${s.id}`}>
                <div className="flex items-center justify-between p-3 rounded-lg border border-border hover:border-foreground/20 transition-all">
                  <div>
                    <div className="text-sm font-medium">{s.topic}</div>
                    <div className="text-xs text-muted-foreground capitalize">{s.language} · {s.track}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    {s.status === 'active' && <span className="w-1.5 h-1.5 rounded-full bg-foreground animate-pulse" />}
                    <ArrowRight className="w-3 h-3 text-muted-foreground" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Quick start */}
      <div>
        <h2 className="text-sm font-medium mb-3 flex items-center gap-2"><Target className="w-3.5 h-3.5" /> Quick start</h2>
        <div className="grid grid-cols-2 gap-1">
          {TRACKS.slice(0, 4).map((t) => (
            <Link key={t.id} href="/learn">
              <div className="p-3 rounded-lg border border-border hover:border-foreground/20 transition-all">
                <div className="text-sm font-medium">{t.name}</div>
                <div className="text-xs text-muted-foreground">{t.topics.length} topics</div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
