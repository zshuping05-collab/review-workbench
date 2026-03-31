import { Injectable } from "@nestjs/common";
import Anthropic from "@anthropic-ai/sdk";

@Injectable()
export class ExtractionAiService {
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
        max_tokens: 600,
        messages: [
          {
            role: "user",
            content: `请根据下面文献信息，输出 JSON，字段包括：studyLabel, designType, sampleSize, outcomeName, preferredEffectSize, arm1Label, arm2Label。没有把握就给空字符串或 null。\n\n标题：${input.title}\n\n摘要：${input.abstract ?? "无摘要"}`,
          },
        ],
      });

      const text = response.content.find((block) => block.type === "text");
      if (!text) {
        return this.fallback(input);
      }

      return JSON.parse(text.text) as {
        studyLabel: string;
        designType: string | null;
        sampleSize: number | null;
        outcomeName: string | null;
        preferredEffectSize: string | null;
        arm1Label: string | null;
        arm2Label: string | null;
      };
    } catch {
      return this.fallback(input);
    }
  }

  private fallback(input: { title: string; abstract: string | null }) {
    return {
      studyLabel: input.title.slice(0, 40),
      designType: input.abstract?.toLowerCase().includes("random") ? "RCT" : "observational",
      sampleSize: null,
      outcomeName: "主要结局",
      preferredEffectSize: input.abstract?.toLowerCase().includes("mean") ? "MD" : "OR",
      arm1Label: "实验组",
      arm2Label: "对照组",
    };
  }
}
