import Anthropic from "@anthropic-ai/sdk";

let client: Anthropic | null = null;

function getClient(): Anthropic {
  if (!client) {
    client = new Anthropic();
  }
  return client;
}

export interface StreamCallbacks {
  onText: (text: string) => void;
  onToolUse: (name: string, input: Record<string, unknown>) => void;
  onDone: () => void;
}

export async function streamChat(
  systemPrompt: string,
  messages: Array<{ role: "user" | "assistant"; content: string }>,
  tools: Anthropic.Messages.Tool[],
  callbacks: StreamCallbacks
): Promise<string> {
  const c = getClient();

  const stream = c.messages.stream({
    model: "claude-sonnet-4-6",
    max_tokens: 2048,
    system: systemPrompt,
    messages,
    tools,
  });

  let fullText = "";

  stream.on("text", (text) => {
    fullText += text;
    callbacks.onText(text);
  });

  const finalMessage = await stream.finalMessage();

  for (const block of finalMessage.content) {
    if (block.type === "tool_use") {
      callbacks.onToolUse(block.name, block.input as Record<string, unknown>);
    }
  }

  callbacks.onDone();
  return fullText;
}
