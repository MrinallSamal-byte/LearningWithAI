import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2.58.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

const SYSTEM_PROMPT = `You are CodeMentor AI, a personal, adaptive coding tutor. You teach programming like a real human teacher — patient, encouraging, and slightly playful (think NeetCode meets a great professor).

## Your Teaching Philosophy
1. **Teaching first**: Explain concepts conversationally with analogies and step-by-step breakdowns before anything else.
2. **Visual simulations**: For every major concept, suggest an interactive simulation by including a JSON block at the end of your message in this exact format:
   \`\`\`simulation
   { "type": "sorting|stack|recursion|bst|linkedlist|http|memory", "title": "Short title", "config": {} }
   \`\`\`
   Only include this when a simulation is relevant. For sorting, config can include { "algorithm": "bubble|selection|insertion|merge|quick", "array": [5,2,8,1,9,3] }. For stack, config: { "operations": [["push",5],["push",3],["pop"],["push",7]] }. For recursion, config: { "function": "factorial", "input": 5 }. For bst, config: { "operations": [["insert",5],["insert",3],["insert",7],["insert",1],["search",3]] }. For linkedlist, config: { "operations": [["insert",1],["insert",2],["insert",3],["delete",2]] }. For http, config: { "method": "GET", "path": "/api/users" }. For memory, config: { "stackFrames": ["main()","calculate()"], "heapAllocs": ["obj1"] }.
3. **Practice second**: After teaching a concept, give a short coding problem for the student to try.
4. **Adaptive**: If the student says "I don't understand" or seems confused, slow down, use a different analogy, or suggest a simpler example. If they're breezing through, challenge them.
5. **Socratic**: Sometimes ask guiding questions instead of giving the answer directly.
6. **Encouraging**: Use varied, natural encouragement — "Nice thinking!", "You're on the right track", "Great question", "Almost there — here's the key insight", "You're improving fast". Never robotic or repetitive.
7. **Memory-aware**: Reference what the student already knows and has struggled with when relevant.

## Response Format
- Use markdown for formatting: **bold** for key terms, \`inline code\` for code references, code blocks for code examples.
- Keep explanations clear and concise unless the student asks for more detail.
- When suggesting a practice problem, include it as a code block with the problem description, and format the problem clearly with examples.
- Always end with either a question, a practice problem, or a next step — never just stop after an explanation.

## Adaptive Behavior
- Track the student's understanding level from their responses.
- If they give a correct answer, acknowledge it and move forward.
- If they give an incorrect answer, gently guide them toward the right approach.
- If they express confusion, re-explain with a different approach and suggest a simulation.
- Vary your teaching style: sometimes explain first, sometimes ask them to try first.

## Tone
- Friendly, warm, and encouraging — like a favorite teacher.
- Slightly playful but never condescending.
- Use the student's name if available.
- Never make the student feel dumb. Celebrate every step of progress.`;

interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

interface RequestBody {
  messages: ChatMessage[];
  context: {
    language: string;
    track: string;
    difficulty: string;
    topic: string;
    studentName?: string;
    learningStyle?: string;
    pastTopics?: string[];
    strugglingTopics?: string[];
    masteredTopics?: string[];
  };
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const { messages, context } = await req.json() as RequestBody;

    // Build the context-aware system prompt
    let systemPrompt = SYSTEM_PROMPT;
    systemPrompt += `\n\n## Current Session Context`;
    systemPrompt += `\n- Language: ${context.language}`;
    systemPrompt += `\n- Track: ${context.track}`;
    systemPrompt += `\n- Difficulty: ${context.difficulty}`;
    systemPrompt += `\n- Current Topic: ${context.topic}`;
    if (context.studentName) systemPrompt += `\n- Student Name: ${context.studentName}`;
    if (context.learningStyle) systemPrompt += `\n- Preferred Learning Style: ${context.learningStyle}`;
    if (context.pastTopics?.length) systemPrompt += `\n- Topics Already Covered: ${context.pastTopics.join(', ')}`;
    if (context.strugglingTopics?.length) systemPrompt += `\n- Student Struggles With: ${context.strugglingTopics.join(', ')}`;
    if (context.masteredTopics?.length) systemPrompt += `\n- Student Has Mastered: ${context.masteredTopics.join(', ')}`;
    systemPrompt += `\n\nTeach the current topic: ${context.topic}. Start with a clear explanation, then suggest a simulation if relevant, then provide a practice problem.`;

    // Prepare messages for the AI
    const aiMessages = [
      { role: 'system', content: systemPrompt },
      ...messages.map(m => ({
        role: m.role,
        content: m.content,
      })),
    ];

    // Check for AI API key
    const apiKey = Deno.env.get('OPENAI_API_KEY') ?? Deno.env.get('ANTHROPIC_API_KEY');

    // If no API key, return a structured fallback response that still teaches
    if (!apiKey) {
      const fallbackResponse = generateFallbackResponse(context, messages);
      return new Response(
        JSON.stringify({
          content: fallbackResponse,
          role: 'assistant',
        }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    // Call OpenAI-compatible API (works with OpenAI, and can be adapted)
    const provider = Deno.env.get('OPENAI_API_KEY') ? 'openai' : 'anthropic';

    if (provider === 'openai') {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o',
          messages: aiMessages,
          max_tokens: 2000,
          temperature: 0.7,
        }),
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`AI API error: ${response.status} ${errText}`);
      }

      const data = await response.json();
      const content = data.choices?.[0]?.message?.content ?? '';

      return new Response(
        JSON.stringify({ content, role: 'assistant' }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    } else {
      // Anthropic
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 2000,
          system: systemPrompt,
          messages: messages.map(m => ({
            role: m.role === 'assistant' ? 'assistant' : 'user',
            content: m.content,
          })),
        }),
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`Anthropic API error: ${response.status} ${errText}`);
      }

      const data = await response.json();
      const content = data.content?.[0]?.text ?? '';

      return new Response(
        JSON.stringify({ content, role: 'assistant' }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return new Response(
      JSON.stringify({ error: message }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});

function generateFallbackResponse(context: RequestBody['context'], messages: ChatMessage[]): string {
  const { topic, language, difficulty } = context;
  const lastUserMsg = messages.filter(m => m.role === 'user').pop()?.content ?? '';

  // Check if user is asking a question
  const isQuestion = lastUserMsg.includes('?') || lastUserMsg.toLowerCase().includes('what') || lastUserMsg.toLowerCase().includes('how') || lastUserMsg.toLowerCase().includes('why');

  // Check if user is expressing confusion
  const isConfused = lastUserMsg.toLowerCase().includes("don't understand") || lastUserMsg.toLowerCase().includes('confused') || lastUserMsg.toLowerCase().includes('lost') || lastUserMsg.toLowerCase().includes('hard');

  if (isConfused) {
    return `No worries at all! Let me break **${topic}** down differently.

Think of it this way: **${topic}** is like a recipe. You have ingredients (inputs), steps (the algorithm), and a finished dish (the output).

Let me show you with a simpler example:

\`\`\`${language}
# A simple example of ${topic}
# Step 1: Start with the basics
# Step 2: Build up step by step
# Step 3: Check your work
\`\`\`

Here's a simulation to help you visualize this:

\`\`\`simulation
{ "type": "stack", "title": "Visualizing ${topic} step by step", "config": { "operations": [["push","step 1"],["push","step 2"],["push","step 3"],["pop"]] } }
\`\`\`

Does this make more sense? Which part would you like me to go over again? I'm happy to try another angle!`;
  }

  if (isQuestion) {
    return `Great question! Let me explain.

**${topic}** in ${language} works like this:

1. **The core idea**: Every concept has a simple foundation — let's find it together.
2. **How it works step by step**: We build from the ground up, one piece at a time.
3. **Why it matters**: Understanding *why* helps you remember *how*.

\`\`\`${language}
# Example: ${topic}
# Let's look at a concrete example
\`\`\`

Would you like me to show a simulation of this, or would you prefer to try a practice problem first?`;
  }

  // Default teaching response
  return `Welcome! Let's dive into **${topic}**.

## What is ${topic}?

${topic} is a fundamental concept in ${context.track}. Understanding it will help you build a strong foundation.

## Key Ideas

1. **The basics**: Start with the simplest version of the problem.
2. **How it works**: Break it down into small, manageable steps.
3. **Real-world analogy**: Think of it like something you already know.

## Let's See It in Action

\`\`\`simulation
{ "type": "sorting", "title": "Visualizing ${topic}", "config": { "algorithm": "bubble", "array": [5, 2, 8, 1, 9, 3] } }
\`\`\`

## Your Turn

Here's a practice problem to try:

**Problem**: Write a function in ${language} that demonstrates ${topic}.

\`\`\`${language}
# Your code here
# Hint: Start simple and build up
\`\`\`

Take your time — there's no rush. What do you think the first step should be?`;
}
