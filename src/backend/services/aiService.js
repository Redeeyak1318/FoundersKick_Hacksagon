import { supabase } from '../../lib/supabase';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;

/**
 * Send a message to the AI Co-Founder via Supabase Edge Function.
 * 
 * @param {object} params
 * @param {string} params.systemPrompt - The system prompt defining AI personality
 * @param {Array<{role: string, content: string}>} params.messages - Chat history
 * @param {object} [params.startupContext] - Startup context (name, description, stage, etc.)
 * @returns {Promise<string>} - AI response text
 */
export async function sendAIMessage({ systemPrompt, messages, startupContext }) {
  if (!supabase || !SUPABASE_URL) {
    throw new Error('Supabase not configured');
  }

  // Get the current session token for the edge function auth
  const { data: { session } } = await supabase.auth.getSession();
  if (!session?.access_token) {
    throw new Error('Not authenticated');
  }

  const response = await fetch(`${SUPABASE_URL}/functions/v1/ai-cofounder`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${session.access_token}`,
    },
    body: JSON.stringify({
      systemPrompt,
      messages,
      startupContext: startupContext || null,
    }),
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.error || `AI request failed (${response.status})`);
  }

  const data = await response.json();
  return data.reply;
}

// ── System Prompts ─────────────────────────────────────────────────────────

export const SYSTEM_PROMPTS = {
  technical: `You give structured technical advice for building a startup.`,
  marketing: `You give creative marketing and growth advice for startups.`,
};

// ── Quick Action Prompts ───────────────────────────────────────────────────

export const QUICK_ACTIONS = {
  technical: [
    {
      label: 'Suggest Tech Stack',
      icon: '⚡',
      prompt: 'Based on my startup context, suggest the ideal tech stack. Consider our stage, team size, and scalability needs. Include frontend, backend, database, hosting, and any relevant tools or services.',
    },
    {
      label: 'Architecture Review',
      icon: '🏗️',
      prompt: 'Help me design the system architecture for my startup. Include a high-level overview with key components, data flow, API design, and infrastructure recommendations.',
    },
    {
      label: 'MVP Roadmap',
      icon: '🗺️',
      prompt: 'Create a detailed MVP roadmap for my startup. Break it into 2-week sprints with specific features, technical tasks, and milestones. Prioritize what to build first.',
    },
  ],
  marketing: [
    {
      label: 'Generate Pitch',
      icon: '🎤',
      prompt: 'Create a compelling 60-second elevator pitch for my startup. Make it memorable, clear, and focused on the problem we solve and why now is the right time.',
    },
    {
      label: 'Growth Ideas',
      icon: '🚀',
      prompt: 'Give me 10 creative growth strategies for my startup at our current stage. Include both paid and organic channels, with estimated effort and impact for each.',
    },
    {
      label: 'Brand Strategy',
      icon: '🎨',
      prompt: 'Help me define our brand strategy. Include brand voice, messaging pillars, target audience personas, positioning statement, and competitive differentiation.',
    },
  ],
};
