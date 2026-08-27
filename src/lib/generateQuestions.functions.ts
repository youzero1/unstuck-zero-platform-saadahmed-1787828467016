import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { FALLBACK } from "./generateQuestions.server";

const InputSchema = z.object({ prompt: z.string() });

export const generateQuestions = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => InputSchema.parse(input))
  .handler(async ({ data }) => {
    const { prompt } = data;
    try {
      const systemPrompt = `You are Summon, a professional software architect gathering requirements for a new application. 

Given this user prompt: "${prompt}"

Generate 3-4 smart, contextual questions that will help you understand exactly what they need to build. Questions should be:
- SPECIFIC to their project type (not generic)
- FOCUSED on critical decisions that affect the build
- CONVERSATIONAL and professional
- DESIGNED to avoid scope creep and clarify requirements

Return ONLY a JSON object with this structure:
{
  "questions": [
    {
      "id": "unique_id",
      "question": "Your contextual question here?",
      "type": "choice" | "text",
      "choices": ["option1", "option2", "option3"] (if type is choice, empty array if text),
      "required": true,
      "context": "Why this question matters for the build"
    }
  ]
}

Make the questions feel like a smart architect is interviewing them, not a generic form.`;

      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': process.env['ANTHROPIC_API_KEY'] || '',
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: 'claude-haiku-4-5-20251001',
          max_tokens: 2000,
          messages: [{ role: 'user', content: systemPrompt }],
        }),
      });

      if (!response.ok) throw new Error(`Anthropic API error: ${response.status}`);

      const resData = await response.json();
      const content = resData.content?.[0]?.text;
      if (!content) throw new Error('No content returned from Anthropic');

      try {
        return JSON.parse(content);
      } catch {
        return FALLBACK;
      }
    } catch (error) {
      console.error('Error in generate-questions:', error);
      return FALLBACK;
    }
  });
