import type { ModelResponse } from "../types";

export async function createZaiModel() {
  const ZAIModule: any = await import("z-ai-web-dev-sdk");
  const ZAI = ZAIModule.default ?? ZAIModule.ZAI ?? ZAIModule;
  const zai = await ZAI.create();
  return {
    name: "zai",
    async generate(prompt: string, opts?: Record<string, unknown>): Promise<ModelResponse> {
      const start = Date.now();
      try {
        const system = (opts?.system as string) ?? "Tu es AIZEN, un assistant IA modulaire français. Réponds en français de façon claire et structurée.";
        const res = await zai.chat.completions.create({
          messages: [
            { role: "system", content: system },
            { role: "user", content: prompt },
          ],
        });
        const text = res.choices[0]?.message?.content ?? "(réponse vide)";
        return { text, model: "zai", tokensIn: Math.ceil(prompt.length / 4), tokensOut: Math.ceil(text.length / 4), elapsedMs: Date.now() - start, meta: { provider: "z-ai-web-dev-sdk" } };
      } catch (e) {
        const err = e as Error;
        return { text: `[ERREUR ZAI] ${err.message}. Vérifiez la configuration du SDK. Basculez sur le modèle Mock pour continuer hors-ligne.`, model: "zai", tokensIn: Math.ceil(prompt.length / 4), tokensOut: 0, elapsedMs: Date.now() - start, meta: { error: err.message } };
      }
    },
  };
}
