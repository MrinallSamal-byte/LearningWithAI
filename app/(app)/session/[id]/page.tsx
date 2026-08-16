'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Send, Loader2, Play, CheckCircle2, XCircle, Eye, Code2, MessageSquare, RotateCcw, ArrowLeft } from 'lucide-react';
import { useAuth } from '@/components/auth-provider';
import { supabase } from '@/lib/supabase';
import { runJavaScript } from '@/lib/code-runner';
import { SimulationRenderer, type SimulationConfig } from '@/components/simulations/simulation-renderer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

const MonacoEditor = dynamic(() => import('@monaco-editor/react'), { ssr: false });

type Message = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  simulation?: SimulationConfig | null;
};

type SessionData = {
  id: string;
  language: string;
  track: string;
  difficulty: string;
  topic: string;
};

const STARTER_CODE: Record<string, string> = {
  python: `# Write your Python code here\n`,
  javascript: `// Write your JavaScript code here\n`,
  java: `public class Main {\n  public static void main(String[] args) {\n    // Your code here\n  }\n}\n`,
  cpp: `#include <iostream>\nusing namespace std;\n\nint main() {\n  // Your code here\n  return 0;\n}\n`,
  go: `package main\n\nimport "fmt"\n\nfunc main() {\n  // Your code here\n}\n`,
};

export default function SessionPage() {
  const { id: sessionId } = useParams<{ id: string }>();
  const { user } = useAuth();
  const router = useRouter();

  const [session, setSession] = useState<SessionData | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [activeSim, setActiveSim] = useState<SimulationConfig | null>(null);
  const [code, setCode] = useState('');
  const [output, setOutput] = useState('');
  const [runStatus, setRunStatus] = useState<'idle' | 'running' | 'passed' | 'failed'>('idle');
  const [activeTab, setActiveTab] = useState<'chat' | 'simulation' | 'code'>('chat');
  const [profile, setProfile] = useState<{ display_name?: string; learning_style?: string } | null>(null);
  const [progress, setProgress] = useState<{ pastTopics: string[]; strugglingTopics: string[]; masteredTopics: string[] }>({
    pastTopics: [], strugglingTopics: [], masteredTopics: [],
  });

  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user || !sessionId) return;
    (async () => {
      const { data: sess } = await supabase
        .from('learning_sessions').select('*')
        .eq('id', sessionId).eq('user_id', user.id).maybeSingle();
      if (!sess) { router.push('/learn'); return; }
      setSession(sess as SessionData);
      setCode(STARTER_CODE[sess.language] ?? '// Write your code here\n');

      const { data: msgs } = await supabase
        .from('chat_messages').select('*')
        .eq('session_id', sessionId).order('created_at', { ascending: true });

      if (msgs && msgs.length > 0) {
        const parsed = msgs.map((m) => {
          let sim: SimulationConfig | null = null;
          if (m.metadata?.simulation) sim = m.metadata.simulation as SimulationConfig;
          return { id: m.id, role: m.role, content: m.content, simulation: sim } as Message;
        });
        setMessages(parsed);
        for (let i = parsed.length - 1; i >= 0; i--) {
          if (parsed[i].simulation) { setActiveSim(parsed[i].simulation!); break; }
        }
      } else {
        await sendInitial(sess as SessionData);
      }

      const { data: p } = await supabase
        .from('profiles').select('display_name, learning_style')
        .eq('id', user.id).maybeSingle();
      setProfile(p);

      const { data: prog } = await supabase
        .from('progress_records').select('topic, status')
        .eq('user_id', user.id).eq('language', sess.language).eq('track', sess.track);
      if (prog) {
        setProgress({
          pastTopics: prog.map((p) => p.topic),
          strugglingTopics: prog.filter((p) => p.status === 'needs_review').map((p) => p.topic),
          masteredTopics: prog.filter((p) => p.status === 'mastered').map((p) => p.topic),
        });
      }
      setLoading(false);
    })();
  }, [user, sessionId]); // eslint-disable-line

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const extractSim = (content: string): { text: string; sim: SimulationConfig | null } => {
    const m = content.match(/```simulation\n([\s\S]*?)\n```/);
    if (m) {
      try {
        const sim = JSON.parse(m[1].trim()) as SimulationConfig;
        return { text: content.replace(/```simulation\n[\s\S]*?\n```/g, '').trim(), sim };
      } catch { return { text: content, sim: null }; }
    }
    return { text: content, sim: null };
  };

  const callTutor = async (msgs: { role: string; content: string }[], sess: SessionData): Promise<string> => {
    const res = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/ai-tutor`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY}` },
      body: JSON.stringify({
        messages: msgs,
        context: {
          language: sess.language, track: sess.track, difficulty: sess.difficulty, topic: sess.topic,
          studentName: profile?.display_name, learningStyle: profile?.learning_style,
          pastTopics: progress.pastTopics, strugglingTopics: progress.strugglingTopics, masteredTopics: progress.masteredTopics,
        },
      }),
    });
    if (!res.ok) throw new Error('Failed');
    const data = await res.json();
    return data.content || '';
  };

  const sendInitial = async (sess: SessionData) => {
    setSending(true);
    const initMsgs = [{ role: 'user', content: `I want to learn about ${sess.topic} in ${sess.language}. My level is ${sess.difficulty}. Please teach me!` }];
    try {
      const content = await callTutor(initMsgs, sess);
      const { text, sim } = extractSim(content);
      const aiMsg: Message = { id: crypto.randomUUID(), role: 'assistant', content: text, simulation: sim };
      setMessages([aiMsg]);
      if (sim) setActiveSim(sim);
      await supabase.from('chat_messages').insert([
        { session_id: sessionId, user_id: user!.id, role: 'user', content: initMsgs[0].content },
        { session_id: sessionId, user_id: user!.id, role: 'assistant', content: text, metadata: { simulation: sim } },
      ]);
    } catch {
      const fb: Message = { id: crypto.randomUUID(), role: 'assistant', content: `Welcome to ${sess.topic}! Let's start with the basics.\n\nWhat do you already know about this?` };
      setMessages([fb]);
    }
    setSending(false);
  };

  const handleSend = async () => {
    if (!input.trim() || sending) return;
    const userMsg: Message = { id: crypto.randomUUID(), role: 'user', content: input.trim() };
    setMessages((p) => [...p, userMsg]);
    const content = input.trim();
    setInput('');
    setSending(true);

    await supabase.from('chat_messages').insert({ session_id: sessionId, user_id: user!.id, role: 'user', content });

    try {
      const allMsgs = [...messages, userMsg].map((m) => ({ role: m.role, content: m.content }));
      const resp = await callTutor(allMsgs, session!);
      const { text, sim } = extractSim(resp);
      const aiMsg: Message = { id: crypto.randomUUID(), role: 'assistant', content: text, simulation: sim };
      setMessages((p) => [...p, aiMsg]);
      if (sim) { setActiveSim(sim); setActiveTab('simulation'); }
      await supabase.from('chat_messages').insert({ session_id: sessionId, user_id: user!.id, role: 'assistant', content: text, metadata: { simulation: sim } });
    } catch {
      setMessages((p) => [...p, { id: crypto.randomUUID(), role: 'assistant', content: 'Having trouble responding. Try again.' }]);
    }
    setSending(false);
  };

  const handleRun = async () => {
    setRunStatus('running');
    setOutput('Running...');
    setActiveTab('code');
    if (session?.language === 'javascript') {
      const result = await runJavaScript(code);
      setOutput(result.output || '(no output)');
      setRunStatus(result.error ? 'failed' : 'passed');
    } else {
      setOutput(`In-browser execution available for JavaScript. For ${session?.language}, the AI tutor can review your code!`);
      setRunStatus('idle');
    }
    await supabase.from('code_submissions').insert({ session_id: sessionId, user_id: user!.id, language: session!.language, code, status: 'pending' });
  };

  const handleSubmit = async () => {
    setRunStatus('running');
    setActiveTab('code');
    try {
      const evalMsg = { role: 'user', content: `Please evaluate my code solution:\n\n\`\`\`${session?.language}\n${code}\n\`\`\`\n\nCheck correctness, explain what I did well, what to improve, and if I understand the concept. Be encouraging!` };
      const allMsgs = [...messages.map((m) => ({ role: m.role, content: m.content })), evalMsg];
      const resp = await callTutor(allMsgs, session!);
      const { text, sim } = extractSim(resp);
      const aiMsg: Message = { id: crypto.randomUUID(), role: 'assistant', content: text, simulation: sim };
      setMessages((p) => [...p, { id: crypto.randomUUID(), role: 'user', content: evalMsg.content } as Message, aiMsg]);
      if (sim) { setActiveSim(sim); setActiveTab('simulation'); }
      await supabase.from('chat_messages').insert([
        { session_id: sessionId, user_id: user!.id, role: 'user', content: evalMsg.content },
        { session_id: sessionId, user_id: user!.id, role: 'assistant', content: text, metadata: { simulation: sim } },
      ]);
      await supabase.from('code_submissions').insert({ session_id: sessionId, user_id: user!.id, language: session!.language, code, status: 'pending', feedback: text });
      await supabase.from('progress_records').upsert({
        user_id: user!.id, language: session!.language, track: session!.track, topic: session!.topic,
        status: 'in_progress', attempts: 1, updated_at: new Date().toISOString(),
      }, { onConflict: 'user_id,language,track,topic' });
      setRunStatus('passed');
    } catch {
      setOutput('Failed to get AI feedback.');
      setRunStatus('failed');
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center h-screen"><Loader2 className="w-5 h-5 animate-spin text-muted-foreground" /></div>;
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-border/50">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => router.push('/learn')}>
            <ArrowLeft className="w-3.5 h-3.5" />
          </Button>
          <div>
            <h1 className="text-sm font-medium">{session?.topic}</h1>
            <p className="text-xs text-muted-foreground capitalize">{session?.language} · {session?.difficulty}</p>
          </div>
        </div>
        <div className="flex items-center gap-0.5">
          {([['chat', MessageSquare], ['simulation', Eye], ['code', Code2]] as const).map(([tab, Icon]) => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={cn('p-2 rounded-md transition-all', activeTab === tab ? 'bg-foreground/10 text-foreground' : 'text-muted-foreground hover:text-foreground')}>
              <Icon className="w-4 h-4" />
            </button>
          ))}
        </div>
      </div>

      {/* Chat */}
      {activeTab === 'chat' && (
        <div className="flex-1 flex flex-col min-h-0">
          <div className="flex-1 overflow-y-auto p-4 space-y-4 max-w-2xl mx-auto w-full">
            {messages.map((msg) => (
              <div key={msg.id} className={cn('flex', msg.role === 'user' ? 'justify-end' : 'justify-start')}>
                {msg.role === 'assistant' && (
                  <div className="w-7 h-7 rounded-md border border-foreground/15 flex items-center justify-center shrink-0 mr-2.5 mt-0.5">
                    <span className="text-[10px] font-mono">AI</span>
                  </div>
                )}
                <div className={cn('max-w-[80%] rounded-lg px-3.5 py-2.5',
                  msg.role === 'user' ? 'bg-foreground text-background' : 'bg-card border border-border')}>
                  {msg.role === 'assistant' ? (
                    <>
                      <div className="prose prose-sm"><ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.content}</ReactMarkdown></div>
                      {msg.simulation && (
                        <button onClick={() => { setActiveSim(msg.simulation ?? null); setActiveTab('simulation'); }}
                          className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors">
                          <Eye className="w-3 h-3" /> View simulation
                        </button>
                      )}
                    </>
                  ) : <p className="text-sm leading-relaxed">{msg.content}</p>}
                </div>
              </div>
            ))}
            {sending && (
              <div className="flex justify-start">
                <div className="w-7 h-7 rounded-md border border-foreground/15 flex items-center justify-center shrink-0 mr-2.5">
                  <span className="text-[10px] font-mono">AI</span>
                </div>
                <div className="bg-card border border-border rounded-lg px-3.5 py-2.5">
                  <div className="flex gap-1">
                    <span className="typing-dot w-1.5 h-1.5 rounded-full bg-muted-foreground" />
                    <span className="typing-dot w-1.5 h-1.5 rounded-full bg-muted-foreground" />
                    <span className="typing-dot w-1.5 h-1.5 rounded-full bg-muted-foreground" />
                  </div>
                </div>
              </div>
            )}
            <div ref={endRef} />
          </div>
          <div className="border-t border-border/50 p-4 max-w-2xl mx-auto w-full">
            <div className="flex gap-2">
              <Input value={input} onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSend())}
                placeholder="Ask a question..." disabled={sending} className="bg-background/50 h-10 text-sm" />
              <Button onClick={handleSend} disabled={sending || !input.trim()} size="icon" className="h-10 w-10 shrink-0">
                {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Simulation */}
      {activeTab === 'simulation' && (
        <div className="flex-1 p-4 max-w-2xl mx-auto w-full">
          {activeSim ? (
            <div className="h-full flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-medium flex items-center gap-2"><Eye className="w-4 h-4" /> Simulation</h2>
                <Button variant="ghost" size="sm" onClick={() => setActiveTab('chat')} className="text-xs">
                  <MessageSquare className="w-3.5 h-3.5 mr-1" /> Back to chat
                </Button>
              </div>
              <div className="flex-1 min-h-[400px]"><SimulationRenderer config={activeSim} /></div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center gap-4">
              <Eye className="w-8 h-8 text-muted-foreground/40" />
              <div className="text-center">
                <p className="text-sm font-medium">No simulation yet</p>
                <p className="text-xs text-muted-foreground mt-1 max-w-xs">The AI will suggest simulations as it teaches.</p>
              </div>
              <Button variant="outline" size="sm" onClick={() => setActiveTab('chat')} className="text-xs">Go to chat</Button>
            </div>
          )}
        </div>
      )}

      {/* Code */}
      {activeTab === 'code' && (
        <div className="flex-1 flex flex-col min-h-0">
          <div className="flex items-center justify-between px-4 py-2 border-b border-border/50">
            <h2 className="text-sm font-medium flex items-center gap-2"><Code2 className="w-4 h-4" /> {session?.language}</h2>
            <div className="flex items-center gap-1.5">
              <Button variant="ghost" size="sm" onClick={() => setCode(STARTER_CODE[session?.language ?? 'javascript'] ?? '')} className="text-xs h-7">
                <RotateCcw className="w-3 h-3 mr-1" /> Reset
              </Button>
              <Button variant="outline" size="sm" onClick={handleRun} disabled={runStatus === 'running'} className="text-xs h-7">
                {runStatus === 'running' ? <Loader2 className="w-3 h-3 animate-spin mr-1" /> : <Play className="w-3 h-3 mr-1" />} Run
              </Button>
              <Button size="sm" onClick={handleSubmit} disabled={runStatus === 'running'} className="text-xs h-7">
                {runStatus === 'running' ? <Loader2 className="w-3 h-3 animate-spin mr-1" /> : <CheckCircle2 className="w-3 h-3 mr-1" />} Submit
              </Button>
            </div>
          </div>
          <div className="flex-1 min-h-0">
            <MonacoEditor height="100%" language={session?.language === 'cpp' ? 'cpp' : session?.language ?? 'javascript'}
              value={code} onChange={(v) => setCode(v ?? '')} theme="vs-dark"
              options={{ fontSize: 13, minimap: { enabled: false }, scrollBeyondLastLine: false, padding: { top: 8, bottom: 8 }, tabSize: 2, automaticLayout: true }} />
          </div>
          <div className="h-32 border-t border-border/50 bg-black/40 overflow-auto">
            <div className="px-3 py-1.5 text-xs text-muted-foreground border-b border-border/50 flex items-center gap-2">
              {runStatus === 'passed' && <CheckCircle2 className="w-3 h-3 text-success" />}
              {runStatus === 'failed' && <XCircle className="w-3 h-3 text-destructive" />}
              Output
            </div>
            <pre className="px-3 py-2 text-xs font-mono whitespace-pre-wrap">{output || 'Run code to see output...'}</pre>
          </div>
        </div>
      )}
    </div>
  );
}
