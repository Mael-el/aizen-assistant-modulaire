import { createHash } from "crypto";
import type { AnalysisResult } from "../types";
import { auditLogger } from "../audit/logger";

function detectType(content: string, filename?: string): AnalysisResult["type"] {
  if (!content) return "empty";
  const trimmed = content.trim();
  if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
    try { JSON.parse(trimmed); return "json"; } catch { /* not json */ }
  }
  const lines = content.split(/\r?\n/).filter((l) => l.trim());
  if (lines.length >= 2) {
    const delim = content.includes(";") && !content.includes(",") ? ";" : ",";
    const counts = lines.slice(0, 5).map((l) => (l.match(new RegExp(delim, "g"))?.length ?? 0));
    if (counts.every((c) => c > 0 && c === counts[0])) return "csv";
  }
  const ext = filename?.split(".").pop()?.toLowerCase();
  const codeExts = ["js", "ts", "py", "java", "c", "cpp", "go", "rs", "rb", "php", "sh", "sql"];
  if (ext && codeExts.includes(ext)) return "code";
  if (/\b(function|def|class|import|return|const|let|var)\b/.test(content)) return "code";
  const nonPrintable = (content.match(/[\x00-\x08\x0E-\x1F\x80-\xFF]/g) ?? []).length;
  if (nonPrintable > content.length * 0.1) return "binary";
  return "text";
}

function analyzeText(content: string): Record<string, unknown> {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  const lines = content.split(/\r?\n/).length;
  const chars = content.length;
  const sentences = content.split(/(?<=[.!?])\s+/).filter((s) => s.trim().length > 0).length;
  const paragraphs = content.split(/\n\s*\n/).filter((p) => p.trim().length > 0).length;
  return { words, lines, chars, sentences, paragraphs, avgWordsPerSentence: sentences > 0 ? Math.round(words / sentences) : 0 };
}

function analyzeJson(content: string): Record<string, unknown> {
  const data = JSON.parse(content);
  const type = Array.isArray(data) ? "array" : typeof data;
  let keys: string[] = [];
  let size = 0;
  if (Array.isArray(data)) {
    size = data.length;
    if (data.length > 0 && typeof data[0] === "object") keys = Object.keys(data[0]);
  } else if (typeof data === "object" && data !== null) {
    keys = Object.keys(data);
    size = keys.length;
  }
  return { jsonType: type, size, topKeys: keys.slice(0, 20), depth: maxDepth(data) };
}

function maxDepth(obj: unknown, d = 0): number {
  if (typeof obj !== "object" || obj === null) return d;
  let max = d;
  if (Array.isArray(obj)) {
    for (const e of obj) max = Math.max(max, maxDepth(e, d + 1));
  } else {
    for (const v of Object.values(obj as Record<string, unknown>)) max = Math.max(max, maxDepth(v, d + 1));
  }
  return max;
}

function analyzeCsv(content: string): Record<string, unknown> {
  const lines = content.split(/\r?\n/).filter((l) => l.trim().length > 0);
  const delim = content.includes(";") && !content.includes(",") ? ";" : ",";
  const header = lines[0].split(delim).map((h) => h.trim());
  const rows = lines.slice(1);
  const numericCols = header.map((_, i) => i).filter((i) => rows.every((r) => {
    const v = r.split(delim)[i]?.trim();
    return v !== undefined && v !== "" && !isNaN(Number(v));
  }));
  return { rows: rows.length, cols: header.length, header, numericColumnIndices: numericCols, numericColumnNames: numericCols.map((i) => header[i]), firstRow: rows[0]?.split(delim).map((c) => c.trim()) };
}

function analyzeCode(content: string, filename?: string): Record<string, unknown> {
  const lines = content.split(/\r?\n/);
  const codeLines = lines.filter((l) => l.trim() && !l.trim().startsWith("#") && !l.trim().startsWith("//")).length;
  const commentLines = lines.filter((l) => l.trim().startsWith("#") || l.trim().startsWith("//")).length;
  const blankLines = lines.filter((l) => !l.trim()).length;
  const functions = (content.match(/\b(function\s+\w+|def\s+\w+|func\s+\w+|class\s+\w+)\b/g) ?? []).map((s) => s.trim());
  const imports = (content.match(/^\s*(import|from|require|include)\b.*$/gm) ?? []).map((s) => s.trim());
  return { totalLines: lines.length, codeLines, commentLines, blankLines, detectedFunctions: functions.slice(0, 20), detectedImports: imports.slice(0, 20), language: filename?.split(".").pop() ?? "unknown" };
}

export class FileAnalyzer {
  async analyze(content: string, filename?: string): Promise<AnalysisResult> {
    const start = Date.now();
    const type = detectType(content, filename);
    const size = Buffer.byteLength(content, "utf8");
    const hash = createHash("sha256").update(content).digest("hex").slice(0, 16);
    let details: Record<string, unknown> = {};
    let summary = "";
    try {
      switch (type) {
        case "json": details = analyzeJson(content); summary = `JSON ${details.jsonType}, ${details.size} éléments, profondeur ${details.depth}.`; break;
        case "csv": details = analyzeCsv(content); summary = `CSV: ${details.rows} lignes × ${details.cols} colonnes (${details.numericColumnNames?.length} numériques).`; break;
        case "code": details = analyzeCode(content, filename); summary = `Code ${details.language}: ${details.totalLines} lignes (${details.codeLines} code, ${details.commentLines} commentaires, ${details.detectedFunctions?.length} fonctions).`; break;
        case "binary": details = { note: "Contenu binaire détecté", sample: content.slice(0, 32).replace(/[^\x20-\x7E]/g, ".") }; summary = `Binaire: ${size} octets, signature ${(content.slice(0, 8).match(/[\x20-\x7E]+/g) ?? []).join("") || "non lisible"}.`; break;
        case "empty": details = {}; summary = "Fichier vide."; break;
        default: details = analyzeText(content); summary = `Texte: ${details.words} mots, ${details.lines} lignes, ${details.chars} caractères.`;
      }
    } catch (e) {
      details = { error: (e as Error).message };
      summary = `Erreur d'analyse: ${(e as Error).message}`;
    }
    const result: AnalysisResult = { path: filename ?? "(paste)", type, size, summary, details, hash };
    auditLogger.log("analyze.run", { filename, type, size, hash, elapsedMs: Date.now() - start });
    return result;
  }
}

export const fileAnalyzer = new FileAnalyzer();
