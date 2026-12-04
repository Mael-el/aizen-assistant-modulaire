import type { ModelResponse } from "../types";

function countWords(s: string): number {
  return s.trim().split(/\s+/).filter(Boolean).length;
}

function mockReply(prompt: string): string {
  const p = prompt.toLowerCase();
  if (p.includes("bonjour") || p.includes("salut") || p.includes("hello") || p.includes("hi ")) {
    return "Bonjour. Je suis AIZEN en mode Mock (hors-ligne). Je peux simuler une conversation, exécuter des tâches automatisées et analyser des fichiers. Pour des réponses IA réelles, sélectionnez le modèle ZAI.";
  }
  if (p.includes("aide") || p.includes("help") || p.includes(" Que peux-tu")) {
    return "AIZEN peut : (1) discuter via plusieurs modèles IA, (2) exécuter des tâches (summarize, translate, classify, csv_stats...), (3) analyser des fichiers texte/CSV/JSON/code, (4) gérer des permissions par politique, (5) journaliser chaque action avec hash SHA-256 chaîné. Utilisez les onglets pour explorer.";
  }
  if (p.includes("modulaire") || p.includes("architecture")) {
    return "L'architecture AIZEN repose sur un registre central (models + tasks + plugins), un orchestrateur Assistant, et un journal d'audit chaîné par SHA-256. Chaque brique — modèle, tâche, plugin — s'enregistre dynamiquement, ce qui rend le système extensible sans modifier le cœur.";
  }
  if (p.includes("audit") || p.includes("journal")) {
    return "Chaque action AIZEN est journalisée dans la table AuditLog. Chaque entrée contient : horodatage, niveau, action hiérarchique, détails, et un hash SHA-256 chaîné (16 cars) calculé sur (hash_précédent + contenu). Cela garantit l'intégrité : modifier une entrée casse toute la chaîne suivante.";
  }
  const words = countWords(prompt);
  return `[MOCK] Prompt reçu (${words} mots, ${prompt.length} cars). Modèle hors-ligne — réponse simulée. Le modèle ZAI (via z-ai-web-dev-sdk) fournit une génération réelle. Sélectionnez-le dans le sélecteur de modèle pour activer l'IA générative.`;
}

export async function createMockModel() {
  return {
    name: "mock",
    async generate(prompt: string, opts?: Record<string, unknown>): Promise<ModelResponse> {
      const start = Date.now();
      await new Promise((r) => setTimeout(r, 80 + Math.random() * 120));
      const text = mockReply(prompt);
      return { text, model: "mock", tokensIn: Math.ceil(prompt.length / 4), tokensOut: Math.ceil(text.length / 4), elapsedMs: Date.now() - start, meta: { offline: true, ...opts } };
    },
  };
}
