'use client';

import { useEffect, useState } from 'react';
import { Save, Loader2 } from 'lucide-react';
import { useAuth } from '@/components/auth-provider';
import { supabase } from '@/lib/supabase';
import { LANGUAGES } from '@/lib/content';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export default function ProfilePage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [displayName, setDisplayName] = useState('');
  const [preferredLanguage, setPreferredLanguage] = useState('python');
  const [learningStyle, setLearningStyle] = useState('balanced');
  const [skillLevel, setSkillLevel] = useState('beginner');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data } = await supabase.from('profiles').select('display_name, preferred_language, learning_style, skill_level').eq('id', user.id).maybeSingle();
      if (data) {
        setDisplayName(data.display_name ?? '');
        setPreferredLanguage(data.preferred_language ?? 'python');
        setLearningStyle(data.learning_style ?? 'balanced');
        setSkillLevel(data.skill_level ?? 'beginner');
      }
      setLoading(false);
    })();
  }, [user]);

  const handleSave = async () => {
    setSaving(true);
    const { error } = await supabase.from('profiles').upsert({
      id: user!.id, display_name: displayName, preferred_language: preferredLanguage,
      learning_style: learningStyle, skill_level: skillLevel, updated_at: new Date().toISOString(),
    });
    setSaving(false);
    if (error) toast({ title: 'Error', description: 'Failed to save', variant: 'destructive' });
    else toast({ title: 'Saved', description: 'Profile updated.' });
  };

  if (loading) return <div className="flex items-center justify-center h-screen"><div className="w-5 h-5 rounded-md border border-foreground/20 animate-pulse" /></div>;

  const styles = [
    { id: 'balanced', label: 'Balanced', desc: 'Mix of explanation and practice' },
    { id: 'visual', label: 'Visual', desc: 'More simulations and diagrams' },
    { id: 'hands-on', label: 'Hands-on', desc: 'Jump into coding quickly' },
    { id: 'detailed', label: 'Detailed', desc: 'Thorough step-by-step' },
  ];
  const levels = [
    { id: 'beginner', label: 'Beginner', desc: 'New to programming' },
    { id: 'intermediate', label: 'Intermediate', desc: 'Comfortable with basics' },
    { id: 'advanced', label: 'Advanced', desc: 'Experienced' },
  ];

  return (
    <div className="p-6 sm:p-8 max-w-lg mx-auto space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Profile</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Customize your learning experience</p>
      </div>

      <div className="space-y-5">
        <div className="space-y-1.5">
          <Label htmlFor="name" className="text-xs">Name</Label>
          <Input id="name" value={displayName} onChange={(e) => setDisplayName(e.target.value)} placeholder="Your name" className="bg-background/50 h-10" />
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs">Language</Label>
          <div className="grid grid-cols-5 gap-1">
            {LANGUAGES.map((lang) => (
              <button key={lang.id} onClick={() => setPreferredLanguage(lang.id)}
                className={cn('p-2.5 rounded-lg border text-center transition-all',
                  preferredLanguage === lang.id ? 'border-foreground/40 bg-foreground/5' : 'border-border hover:border-foreground/20')}>
                <div className="text-lg">{lang.icon}</div>
                <div className="text-[10px] mt-0.5">{lang.name}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs">Learning style</Label>
          <div className="space-y-1">
            {styles.map((s) => (
              <button key={s.id} onClick={() => setLearningStyle(s.id)}
                className={cn('w-full p-3 rounded-lg border text-left transition-all flex items-center justify-between',
                  learningStyle === s.id ? 'border-foreground/40 bg-foreground/5' : 'border-border hover:border-foreground/20')}>
                <div><div className="text-sm font-medium">{s.label}</div><div className="text-xs text-muted-foreground">{s.desc}</div></div>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs">Level</Label>
          <div className="grid grid-cols-3 gap-1">
            {levels.map((l) => (
              <button key={l.id} onClick={() => setSkillLevel(l.id)}
                className={cn('p-3 rounded-lg border text-center transition-all',
                  skillLevel === l.id ? 'border-foreground/40 bg-foreground/5' : 'border-border hover:border-foreground/20')}>
                <div className="text-sm font-medium">{l.label}</div>
                <div className="text-[10px] text-muted-foreground mt-0.5">{l.desc}</div>
              </button>
            ))}
          </div>
        </div>

        <Button onClick={handleSave} disabled={saving} className="w-full h-10 text-sm">
          {saving ? <Loader2 className="w-4 h-4 animate-spin mr-1.5" /> : <Save className="w-4 h-4 mr-1.5" />} Save
        </Button>
      </div>

      <div className="pt-4 border-t border-border/50">
        <div className="text-xs text-muted-foreground">Account: {user?.email}</div>
      </div>
    </div>
  );
}
