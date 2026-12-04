import { REGISTRY } from "../registry";
import { createMockModel } from "./mock";
import { createZaiModel } from "./zai";

export function registerModels() {
  REGISTRY.registerModel(
    { name: "mock", displayName: "Mock (hors-ligne)", description: "Modèle simulé déterministe. Aucune clé API requise. Idéal pour tests et démonstrations.", provider: "builtin", online: false, capabilities: ["conversation", "démonstration", "tests"] },
    createMockModel,
  );
  REGISTRY.registerModel(
    { name: "zai", displayName: "ZAI (GLM)", description: "Modèle IA génératif réel via z-ai-web-dev-sdk. Réponses contextuelles en langage naturel.", provider: "z-ai-web-dev-sdk", online: true, capabilities: ["conversation", "raisonnement", "génération", "résumé", "traduction"] },
    createZaiModel,
  );
}
