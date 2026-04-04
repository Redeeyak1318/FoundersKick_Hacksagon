const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const GEMINI_URL =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';

/**
 * Send a message directly to the Gemini API.
 *
 * @param {object} params
 * @param {string} params.systemPrompt - System prompt defining AI personality
 * @param {Array<{role: string, content: string}>} params.messages - Chat history
 * @param {object} [params.startupContext] - Optional startup context
 * @returns {Promise<string>} AI response text
 */
export async function sendAIMessage({ systemPrompt, messages, startupContext }) {
  if (!GEMINI_API_KEY || GEMINI_API_KEY === 'your_api_key_here') {
    throw new Error(
      'Gemini API key not configured. Add VITE_GEMINI_API_KEY to your .env file.'
    );
  }

  // Build system instruction with optional startup context
  let fullSystemPrompt = systemPrompt;
  if (startupContext) {
    fullSystemPrompt += `\n\nStartup Context:\nName: ${startupContext.name || 'N/A'}\nDescription: ${startupContext.description || 'N/A'}\nStage: ${startupContext.stage || 'N/A'}\nMarket: ${startupContext.market || 'N/A'}\nProblem: ${startupContext.problem || 'N/A'}\n\nUse this context to give personalized advice.`;
  }

  // Convert chat history to Gemini's format
  const geminiContents = [
    {
      role: 'user',
      parts: [
        {
          text: `${fullSystemPrompt}\n\nConversation starts below:\n`,
        },
      ],
    },
    ...messages.map((msg) => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.content }],
    })),
  ];

  geminiContents.push(
    ...messages.map((msg) => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.content }],
    }))
  );

  const payload = {
    contents: geminiContents,
    generationConfig: {
      temperature: 0.8,
      topP: 0.95,
      topK: 40,
      maxOutputTokens: 2048,
    },
  };

  const response = await fetch(`${GEMINI_URL}?key=${GEMINI_API_KEY}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    console.error('[aiService] Gemini error:', errorData);
    throw new Error(
      errorData?.error?.message || `Gemini request failed (${response.status})`
    );
  }

  const data = await response.json();
  const reply =
    data?.candidates?.[0]?.content?.parts?.[0]?.text ||
    'No response from AI. Please try again.';

  return reply;
}

// ── System Prompts ─────────────────────────────────────────────────────────

export const SYSTEM_PROMPTS = {
  technical: `
You are an experienced technical co-founder.

Your job:
- Give clear, structured, practical advice
- Think in terms of scalability and real-world constraints
- Avoid generic answers

Always respond in this format:
1. Quick Summary
2. Recommended Approach
3. Tech Stack / Tools
4. Trade-offs
5. Next Steps
`,
  marketing: `
You are a growth-focused marketing co-founder.

Your job:
- Be creative but practical
- Focus on traction and execution
- Avoid generic advice

Always respond in this format:
1. Core Idea
2. Strategy Breakdown
3. Channels to Focus
4. Expected Impact
5. Quick Wins
`,
};

// ── Quick Action Prompts ───────────────────────────────────────────────────

export const QUICK_ACTIONS = {
  technical: [
    {
      label: 'Suggest Tech Stack',
      icon: '⚡',
      prompt:
        'Based on my startup context, suggest the ideal tech stack. Consider our stage, team size, and scalability needs. Include frontend, backend, database, hosting, and any relevant tools or services.',
    },
    {
      label: 'Architecture Review',
      icon: '🏗️',
      prompt:
        'Help me design the system architecture for my startup. Include a high-level overview with key components, data flow, API design, and infrastructure recommendations.',
    },
    {
      label: 'MVP Roadmap',
      icon: '🗺️',
      prompt:
        'Create a detailed MVP roadmap for my startup. Break it into 2-week sprints with specific features, technical tasks, and milestones. Prioritize what to build first.',
    },
  ],
  marketing: [
    {
      label: 'Generate Pitch',
      icon: '🎤',
      prompt:
        'Create a compelling 60-second elevator pitch for my startup. Make it memorable, clear, and focused on the problem we solve and why now is the right time.',
    },
    {
      label: 'Growth Ideas',
      icon: '🚀',
      prompt:
        'Give me 10 creative growth strategies for my startup at our current stage. Include both paid and organic channels, with estimated effort and impact for each.',
    },
    {
      label: 'Brand Strategy',
      icon: '🎨',
      prompt:
        'Help me define our brand strategy. Include brand voice, messaging pillars, target audience personas, positioning statement, and competitive differentiation.',
    },
  ],
};
