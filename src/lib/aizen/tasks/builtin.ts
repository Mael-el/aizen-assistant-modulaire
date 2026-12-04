import { REGISTRY } from "../registry";
import type { TaskResult } from "../types";

function countWords(s: string): number { return s.trim().split(/\s+/).filter(Boolean).length; }
function tokenize(s: string): string[] {
  return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter((w) => w.length > 3);
}
function topKeywords(text: string, n = 10): { word: string; count: number }[] {
  const tokens = tokenize(text);
  const freq = new Map<string, number>();
  for (const t of tokens) freq.set(t, (freq.get(t) ?? 0) + 1);
  return Array.from(freq.entries()).map(([word, count]) => ({ word, count })).sort((a, b) => b.count - a.count).slice(0, n);
}
const STOPWORDS = new Set(["le","la","les","un","une","des","de","du","et","ou","mais","donc","or","car","que","qui","quoi","dans","sur","pour","par","avec","sans","sous","the","and","for","with","this","that","have","from","your","vous","nous","sont","etre","comme","plus","moins","tres","leur","ses","ces","mes"]);

async function taskSummarize(params: Record<string, unknown>): Promise<TaskResult> {
  const start = Date.now();
  const text = String(params.text ?? "");
  if (!text) return { success: false, output: {}, error: "Paramètre 'text' requis", elapsedMs: Date.now() - start };
  const sentences = text.split(/(?<=[.!?])\s+/).filter((s) => s.trim().length > 0);
  const words = countWords(text);
  const keywords = topKeywords(text, 5);
  const scored = sentences.map((s, i) => {
    const w = tokenize(s);
    const score = w.reduce((acc, word) => acc + (keywords.find((k) => k.word === word)?.count ?? 0), 0);
    return { i, s, score };
  });
  const top = scored.sort((a, b) => b.score - a.score).slice(0, Math.min(3, scored.length));
  top.sort((a, b) => a.i - b.i);
  const summary = top.map((t) => t.s).join(" ");
  return { success: true, output: { summary, originalWords: words, originalSentences: sentences.length, keywords: keywords.map((k) => k.word), compressionRatio: words > 0 ? Math.round((summary.length / text.length) * 100) : 0 }, elapsedMs: Date.now() - start };
}

async function taskExtractKeywords(params: Record<string, unknown>): Promise<TaskResult> {
  const start = Date.now();
  const text = String(params.text ?? "");
  if (!text) return { success: false, output: {}, error: "Paramètre 'text' requis", elapsedMs: Date.now() - start };
  const n = Number(params.top ?? 10);
  const keywords = topKeywords(text, n).filter((k) => !STOPWORDS.has(k.word));
  return { success: true, output: { keywords, total: keywords.length, wordsAnalyzed: countWords(text) }, elapsedMs: Date.now() - start };
}

async function taskClassify(params: Record<string, unknown>): Promise<TaskResult> {
  const start = Date.now();
  const text = String(params.text ?? "").toLowerCase();
  if (!text) return { success: false, output: {}, error: "Paramètre 'text' requis", elapsedMs: Date.now() - start };
  const categories: Record<string, string[]> = {
    technique: ["code","api","sql","javascript","python","systeme","algorithme","compilation"],
    business: ["vente","client","marketing","strategie","chiffre","roi","commercial"],
    science: ["experience","hypothese","donnees","analyse","statistique","recherche"],
    legal: ["contrat","loi","article","juridique","tribunal"],
    loisir: ["film","musique","voyage","sport","cuisine","jeu"],
  };
  const scores: Record<string, number> = {};
  for (const [cat, kws] of Object.entries(categories)) scores[cat] = kws.reduce((acc, kw) => acc + (text.includes(kw) ? 1 : 0), 0);
  const sorted = Object.entries(scores).sort((a, b) => b[1] - a[1]);
  const top = sorted[0];
  return { success: true, output: { category: top[1] > 0 ? top[0] : "inconnu", confidence: top[1] > 0 ? Math.round((top[1] / Object.values(categories).flat().length) * 100) : 0, scores: Object.fromEntries(sorted) }, elapsedMs: Date.now() - start };
}

async function taskTranslate(params: Record<string, unknown>): Promise<TaskResult> {
  const start = Date.now();
  const text = String(params.text ?? "");
  if (!text) return { success: false, output: {}, error: "Paramètre 'text' requis", elapsedMs: Date.now() - start };
  const target = String(params.target ?? "en");
  const dict: Record<string, [string, string]> = { bonjour: ["fr→en","hello"], merci: ["fr→en","thanks"], oui: ["fr→en","yes"], non: ["fr→en","no"], maison: ["fr→en","house"], chat: ["fr→en","cat"], chien: ["fr→en","dog"], livre: ["fr→en","book"] };
  const words = text.split(/\s+/);
  let translated = 0;
  const out = words.map((w) => {
    const clean = w.toLowerCase().replace(/[^a-zàâçéèêëîïôûùüÿ]/gi, "");
    const entry = dict[clean];
    if (entry && entry[0] === `fr→${target}`) { translated++; return entry[1]; }
    return w;
  }).join(" ");
  return { success: true, output: { translated, target, result: out, coverage: words.length > 0 ? Math.round((translated / words.length) * 100) : 0, note: "Traduction lexicale simulée (dictionnaire intégré). Pour une traduction IA, utilisez le modèle ZAI." }, elapsedMs: Date.now() - start };
}

async function taskCsvStats(params: Record<string, unknown>): Promise<TaskResult> {
  const start = Date.now();
  const csv = String(params.csv ?? params.text ?? "");
  if (!csv) return { success: false, output: {}, error: "Paramètre 'csv' requis", elapsedMs: Date.now() - start };
  const lines = csv.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) return { success: false, output: {}, error: "CSV nécessite au moins un en-tête et une ligne", elapsedMs: Date.now() - start };
  const delim = csv.includes(";") && !csv.includes(",") ? ";" : ",";
  const header = lines[0].split(delim).map((h) => h.trim());
  const rows = lines.slice(1).map((l) => l.split(delim).map((c) => c.trim()));
  const numericCols = header.map((_, i) => i).filter((i) => rows.every((r) => r[i] !== "" && !isNaN(Number(r[i]))));
  const stats: Record<string, { count: number; sum: number; min: number; max: number; avg: number }> = {};
  for (const i of numericCols) {
    const values = rows.map((r) => Number(r[i]));
    stats[header[i]] = { count: values.length, sum: values.reduce((a, b) => a + b, 0), min: Math.min(...values), max: Math.max(...values), avg: values.reduce((a, b) => a + b, 0) / values.length };
  }
  return { success: true, output: { rows: rows.length, cols: header.length, header, numericColumns: numericCols.map((i) => header[i]), stats, sample: rows.slice(0, 3) }, elapsedMs: Date.now() - start };
}

async function taskEnvInfo(): Promise<TaskResult> {
  const start = Date.now();
  return { success: true, output: { platform: process.platform, arch: process.arch, nodeVersion: process.version, cwd: process.cwd(), uptime: Math.round(process.uptime()), memoryMB: Math.round(process.memoryUsage().rss / 1024 / 1024), cpus: process.env.NUMBER_OF_PROCESSORS ?? "n/a", env: Object.keys(process.env).filter((k) => k.startsWith("AIZEN_") || k.startsWith("NEXT_")).reduce((acc, k) => ({ ...acc, [k]: "[set]" }), {}), timestamp: new Date().toISOString() }, elapsedMs: Date.now() - start };
}

async function taskWordFrequency(params: Record<string, unknown>): Promise<TaskResult> {
  const start = Date.now();
  const text = String(params.text ?? "");
  if (!text) return { success: false, output: {}, error: "Paramètre 'text' requis", elapsedMs: Date.now() - start };
  const tokens = text.toLowerCase().split(/\W+/).filter((w) => w.length > 2 && !STOPWORDS.has(w));
  const freq = new Map<string, number>();
  for (const t of tokens) freq.set(t, (freq.get(t) ?? 0) + 1);
  const top = Array.from(freq.entries()).sort((a, b) => b[1] - a[1]).slice(0, 20);
  return { success: true, output: { frequencies: top.map(([word, count]) => ({ word, count })), total: tokens.length }, elapsedMs: Date.now() - start };
}

async function taskHash(params: Record<string, unknown>): Promise<TaskResult> {
  const start = Date.now();
  const text = String(params.text ?? "");
  if (!text) return { success: false, output: {}, error: "Paramètre 'text' requis", elapsedMs: Date.now() - start };
  const algo = String(params.algorithm ?? "sha256");
  const { createHash } = await import("crypto");
  const allowed = ["sha256","sha512","md5","sha1"];
  if (!allowed.includes(algo)) return { success: false, output: {}, error: `Algorithme inconnu: ${algo}`, elapsedMs: Date.now() - start };
  const h = createHash(algo).update(text).digest("hex");
  return { success: true, output: { algorithm: algo, hash: h, inputBytes: Buffer.byteLength(text), inputChars: text.length }, elapsedMs: Date.now() - start };
}

export function registerTasks() {
  REGISTRY.registerTask({ name: "summarize", description: "Résume un texte en sélectionnant les phrases les plus représentatives (scoring par mots-clés).", params: [{ name: "text", type: "string", required: true, description: "Texte à résumer" }], requiresPermission: false, category: "text" }, taskSummarize);
  REGISTRY.registerTask({ name: "extract_keywords", description: "Extrait les mots-clés les plus fréquents d'un texte (top-N, stop-words filtrés).", params: [{ name: "text", type: "string", required: true, description: "Texte source" }, { name: "top", type: "number", required: false, description: "Nombre de mots-clés (défaut 10)" }], requiresPermission: false, category: "text" }, taskExtractKeywords);
  REGISTRY.registerTask({ name: "classify", description: "Classifie un texte par catégorie (technique, business, science, legal, loisir) par scoring lexical.", params: [{ name: "text", type: "string", required: true, description: "Texte à classifier" }], requiresPermission: false, category: "text" }, taskClassify);
  REGISTRY.registerTask({ name: "translate", description: "Traduction lexicale simulée (fr→en). Pour une vraie traduction IA, utilisez le modèle ZAI.", params: [{ name: "text", type: "string", required: true, description: "Texte à traduire" }, { name: "target", type: "string", required: false, description: "Langue cible (défaut: en)" }], requiresPermission: false, category: "text" }, taskTranslate);
  REGISTRY.registerTask({ name: "csv_stats", description: "Statistiques descriptives sur un CSV : colonnes numériques, min/max/avg/sum, échantillon.", params: [{ name: "csv", type: "string", required: true, description: "Contenu CSV" }], requiresPermission: false, category: "data" }, taskCsvStats);
  REGISTRY.registerTask({ name: "env_info", description: "Informations sur l'environnement d'exécution (plateforme, mémoire, variables AIZEN_*).", params: [], requiresPermission: true, category: "system" }, taskEnvInfo);
  REGISTRY.registerTask({ name: "word_frequency", description: "Fréquence des mots d'un texte, top-20, stop-words filtrés.", params: [{ name: "text", type: "string", required: true, description: "Texte source" }], requiresPermission: false, category: "text" }, taskWordFrequency);
  REGISTRY.registerTask({ name: "hash", description: "Calcule un hash cryptographique (sha256, sha512, sha1, md5) d'un texte.", params: [{ name: "text", type: "string", required: true, description: "Texte à hasher" }, { name: "algorithm", type: "string", required: false, description: "Algorithme (défaut: sha256)" }], requiresPermission: false, category: "data" }, taskHash);
}
