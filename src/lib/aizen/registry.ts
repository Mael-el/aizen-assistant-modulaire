import type { ModelInfo, TaskInfo, PluginManifest, ModelResponse, TaskResult } from "./types";

type ModelFactory = () => Promise<{
  generate: (prompt: string, opts?: Record<string, unknown>) => Promise<ModelResponse>;
  name: string;
}>;
type TaskRunner = (params: Record<string, unknown>) => Promise<TaskResult>;

interface RegisteredModel extends ModelInfo {
  factory: ModelFactory;
}
interface RegisteredTask extends TaskInfo {
  runner: TaskRunner;
}

class Registry {
  private models = new Map<string, RegisteredModel>();
  private tasks = new Map<string, RegisteredTask>();
  private plugins = new Map<string, PluginManifest>();

  registerModel(info: ModelInfo, factory: ModelFactory) {
    this.models.set(info.name, { ...info, factory });
  }
  getModel(name: string): RegisteredModel | undefined {
    return this.models.get(name);
  }
  listModels(): ModelInfo[] {
    return Array.from(this.models.values()).map(({ factory, ...info }) => info);
  }
  async instantiateModel(name: string) {
    const m = this.models.get(name);
    if (!m) throw new Error(`Modèle inconnu: ${name}`);
    return m.factory();
  }

  registerTask(info: TaskInfo, runner: TaskRunner) {
    this.tasks.set(info.name, { ...info, runner });
  }
  getTask(name: string): RegisteredTask | undefined {
    return this.tasks.get(name);
  }
  listTasks(): TaskInfo[] {
    return Array.from(this.tasks.values()).map(({ runner, ...info }) => info);
  }
  async runTask(name: string, params: Record<string, unknown>): Promise<TaskResult> {
    const t = this.tasks.get(name);
    if (!t) throw new Error(`Tâche inconnue: ${name}`);
    return t.runner(params);
  }

  registerPlugin(manifest: PluginManifest) {
    this.plugins.set(manifest.name, manifest);
  }
  listPlugins(): PluginManifest[] {
    return Array.from(this.plugins.values());
  }
}

export const REGISTRY = new Registry();
