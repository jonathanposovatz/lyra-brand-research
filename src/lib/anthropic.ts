import Anthropic from "@anthropic-ai/sdk";
import type { ClaudeModel } from "./types";

export function createAnthropicClient(apiKey: string) {
  return new Anthropic({ apiKey, timeout: 5 * 60 * 1000 });
}

export async function synthesizeWithClaude(
  client: Anthropic,
  model: ClaudeModel,
  systemPrompt: string,
  userMessage: string,
  maxTokens: number = 16384,
): Promise<string> {
  const message = await client.messages.create({
    model,
    max_tokens: maxTokens,
    system: systemPrompt,
    messages: [{ role: "user", content: userMessage }],
  });

  return message.content
    .filter((block): block is Anthropic.TextBlock => block.type === "text")
    .map((block) => block.text)
    .join("");
}
