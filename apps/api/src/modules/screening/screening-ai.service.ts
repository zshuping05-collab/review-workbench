import { Injectable } from "@nestjs/common";
import Anthropic from "@anthropic-ai/sdk";

@Injectable()
export class ScreeningAiService {
  private client: Anthropic | null = process.env.ANTHROPIC_API_KEY
    ? new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
    : null;

  async suggest(input: { title: string; abstract: string | null }) {
    if (!this.client) {
      return this.fallback(input);
    }

    try {
      const response = await this.client.messages.create({
        model: "claude-opus-4-6",
        max_tokens: 400,
        messages: [
          {
            role: "user",
            content: `请对下面文献做标题摘要初筛建议，输出 JSON，字段只有 decision 和 reason。decision 只能是 include/exclude/maybe。\n\n标题：${input.title}\n\n摘要：${input.abstract ?? "无摘要"}`,
          },
        ],
      });

      const text = response.content.find((block) => block.type === "text");
      if (!text) {
        return this.fallback(input);
      }

      const parsed = JSON.parse(text.text) as { decision: "include" | "exclude" | "maybe"; reason: string };
      return {
        decision: parsed.decision,
        reason: parsed.reason,
      };
    } catch {
      return this.fallback(input);
    }
  }

  private fallback(input: { title: string; abstract: string | null }) {
    const haystack = `${input.title} ${input.abstract ?? ""}`.toLowerCase();

    if (haystack.includes("review") || haystack.includes("protocol")) {
      return {
        decision: "exclude" as const,
        reason: "疑似综述或方案性文章，建议排除。",
      };
    }

    if ((input.abstract ?? "").length > 80) {
      return {
        decision: "include" as const,
        reason: "摘要信息相对完整，建议优先纳入初筛。",
      };
    }

    return {
      decision: "maybe" as const,
      reason: "摘要信息不足，建议人工进一步判断。",
    };
  }
}
