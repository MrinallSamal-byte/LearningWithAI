'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, ArrowLeft, Check, Loader2 } from 'lucide-react';
import { useAuth } from '@/components/auth-provider';
import { supabase } from '@/lib/supabase';
import { LANGUAGES, TRACKS, DIFFICULTIES, type Difficulty } from '@/lib/content';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type Step = 'language' | 'track' | 'difficulty' | 'topic';

export default function LearnPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [step, setStep] = useState<Step>('language');
  const [language, setLanguage] = useState('');
  const [track, setTrack] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty>('beginner');
  const [topic, setTopic] = useState('');
  const [starting, setStarting] = useState(false);

  const steps: { id: Step; label: string }[] = [
    { id: 'language', label: 'Language' },
    { id: 'track', label: 'Track' },
    { id: 'difficulty', label: 'Level' },
    { id: 'topic', label: 'Topic' },
  ];
  const currentIdx = steps.findIndex((s) => s.id === step);

  const startSession = async () => {
    setStarting(true);
    const trackObj = TRACKS.find((t) => t.id === track);
    const { data, error } = await supabase
      .from('learning_sessions')
      .insert({
        user_id: user!.id, language, track, difficulty,
        topic: topic || trackObj?.topics[0] || '', status: 'active',
      })
      .select().single();

    if (error) { setStarting(false); return; }
    router.push(`/session/${data.id}`);
  };

  return (
    <div className="min-h-full p-6 sm:p-8 max-w-2xl mx-auto">
      {/* Step indicator */}
      <div className="flex items-center gap-1 mb-10">
        {steps.map((s, i) => (
          <div key={s.id} className="flex items-center gap-1">
            <div className={cn('h-1 rounded-full transition-all', i <= currentIdx ? 'w-8 bg-foreground' : 'w-8 bg-border')} />
          </div>
        ))}
      </div>

      {/* Step 1: Language */}
      {step === 'language' && (
        <div className="space-y-6 animate-fade-in">
          <div>
            <h1 className="text-xl font-semibold tracking-tight">Choose language</h1>
            <p className="text-sm text-muted-foreground mt-1">What do you want to learn today?</p>
          </div>
          <div className="space-y-1">
            {LANGUAGES.map((lang) => (
              <button key={lang.id} onClick={() => setLanguage(lang.id)}
                className={cn('w-full p-4 rounded-lg border text-left transition-all flex items-center gap-3',
                  language === lang.id ? 'border-foreground/40 bg-foreground/5' : 'border-border hover:border-foreground/20')}>
                <span className="text-xl">{lang.icon}</span>
                <div className="flex-1">
                  <div className="text-sm font-medium">{lang.name}</div>
                  <div className="text-xs text-muted-foreground">{lang.description}</div>
                </div>
                {language === lang.id && <Check className="w-4 h-4" />}
              </button>
            ))}
          </div>
          <div className="flex justify-end">
            <Button disabled={!language} onClick={() => setStep('track')} className="text-sm">
              Continue <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
            </Button>
          </div>
        </div>
      )}

      {/* Step 2: Track */}
      {step === 'track' && (
        <div className="space-y-6 animate-fade-in">
          <div>
            <h1 className="text-xl font-semibold tracking-tight">Choose track</h1>
            <p className="text-sm text-muted-foreground mt-1">What area to focus on?</p>
          </div>
          <div className="space-y-1">
            {TRACKS.map((t) => (
              <button key={t.id} onClick={() => setTrack(t.id)}
                className={cn('w-full p-4 rounded-lg border text-left transition-all flex items-center justify-between',
                  track === t.id ? 'border-foreground/40 bg-foreground/5' : 'border-border hover:border-foreground/20')}>
                <div className="flex-1">
                  <div className="text-sm font-medium">{t.name}</div>
                  <div className="text-xs text-muted-foreground">{t.description}</div>
                </div>
                <span className="text-xs text-muted-foreground ml-3">{t.topics.length}</span>
                {track === t.id && <Check className="w-4 h-4 ml-2" />}
              </button>
            ))}
          </div>
          <div className="flex justify-between">
            <Button variant="ghost" onClick={() => setStep('language')} className="text-sm">
              <ArrowLeft className="w-3.5 h-3.5 mr-1.5" /> Back
            </Button>
            <Button disabled={!track} onClick={() => setStep('difficulty')} className="text-sm">
              Continue <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
            </Button>
          </div>
        </div>
      )}

      {/* Step 3: Difficulty */}
      {step === 'difficulty' && (
        <div className="space-y-6 animate-fade-in">
          <div>
            <h1 className="text-xl font-semibold tracking-tight">Your level</h1>
            <p className="text-sm text-muted-foreground mt-1">This is just a starting point.</p>
          </div>
          <div className="space-y-1">
            {DIFFICULTIES.map((d) => (
              <button key={d.id} onClick={() => setDifficulty(d.id)}
                className={cn('w-full p-4 rounded-lg border text-left transition-all flex items-center justify-between',
                  difficulty === d.id ? 'border-foreground/40 bg-foreground/5' : 'border-border hover:border-foreground/20')}>
                <div>
                  <div className="text-sm font-medium">{d.label}</div>
                  <div className="text-xs text-muted-foreground">{d.description}</div>
                </div>
                {difficulty === d.id && <Check className="w-4 h-4" />}
              </button>
            ))}
          </div>
          <div className="flex justify-between">
            <Button variant="ghost" onClick={() => setStep('track')} className="text-sm">
              <ArrowLeft className="w-3.5 h-3.5 mr-1.5" /> Back
            </Button>
            <Button onClick={() => setStep('topic')} className="text-sm">
              Continue <ArrowRight className="w-3.5 h-3.5 ml-1.5" />
            </Button>
          </div>
        </div>
      )}

      {/* Step 4: Topic */}
      {step === 'topic' && (
        <div className="space-y-6 animate-fade-in">
          <div>
            <h1 className="text-xl font-semibold tracking-tight">Choose topic</h1>
            <p className="text-sm text-muted-foreground mt-1">Where to start in this track.</p>
          </div>
          <div className="space-y-1">
            {TRACKS.find((t) => t.id === track)?.topics.map((t, i) => (
              <button key={t} onClick={() => setTopic(t)}
                className={cn('w-full p-3.5 rounded-lg border text-left transition-all flex items-center gap-3',
                  topic === t ? 'border-foreground/40 bg-foreground/5' : 'border-border hover:border-foreground/20')}>
                <span className="text-xs text-muted-foreground font-mono tabular-nums w-6">{String(i + 1).padStart(2, '0')}</span>
                <span className="text-sm font-medium flex-1">{t}</span>
                {topic === t && <Check className="w-4 h-4" />}
              </button>
            ))}
          </div>
          <div className="flex justify-between">
            <Button variant="ghost" onClick={() => setStep('difficulty')} className="text-sm">
              <ArrowLeft className="w-3.5 h-3.5 mr-1.5" /> Back
            </Button>
            <Button disabled={!topic} onClick={startSession} className="text-sm">
              {starting ? <Loader2 className="w-4 h-4 animate-spin mr-1.5" /> : <ArrowRight className="w-3.5 h-3.5 mr-1.5" />}
              Start session
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
