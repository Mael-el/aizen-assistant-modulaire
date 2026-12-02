import { REGISTRY } from "./registry";
import { registerModels } from "./models";
import { registerTasks } from "./tasks";
import { pluginManager } from "./plugins/manager";

let bootstrapped = false;

export async function bootstrap() {
  if (bootstrapped) return;
  bootstrapped = true;
  registerModels();
  registerTasks();
  await pluginManager.syncBuiltin();
}

export { REGISTRY };
