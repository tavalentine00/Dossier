import { action } from "./_generated/server";
import { api } from "./_generated/api";
import type { Doc } from "./_generated/dataModel";

type GroqChatCompletionResponse = {
  choices?: Array<{ message?: { content?: string } }>;
};

export const summarizeNotes = action({
  args: {},
  handler: async (ctx): Promise<string> => {
    const notes: Doc<"notes">[] = await ctx.runQuery(api.notes.get, {});

    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      throw new Error("GROQ_API_KEY is not set");
    }

    const texts = notes.map((n) => n.text).join("\n\n---\n\n");
    const userMessage =
      notes.length === 0
        ? "There are no notes. Reply with one short sentence that there is nothing to summarize."
        : `Summarize the following notes clearly and concisely.\n\n${texts}`;

    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [{ role: "user", content: userMessage }],
      }),
    });

    if (!res.ok) {
      const errBody = await res.text();
      throw new Error(`Groq API error ${res.status}: ${errBody}`);
    }

    const data = (await res.json()) as GroqChatCompletionResponse;
    const content = data.choices?.[0]?.message?.content;
    if (!content) {
      throw new Error("Groq returned no message content");
    }
    return content;
  },
});
