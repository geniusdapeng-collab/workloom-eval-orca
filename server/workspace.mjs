import { MODEL_REGISTRY } from "./model.mjs";

export function initializeWorkspace(store, workspace = "default") {
  return store.transaction(() => {
    const [existing] = store.list("settings", workspace);
    if (existing) return existing;
    const settings = store.create(
      "settings",
      {
        id: "workspace-settings",
        name: "秀吉评测工作区",
        defaultBudgetTokens: 1000000,
        concurrency: 2,
        autoKnowledgeRegression: false,
        defaultModelId: "model-deepseek",
        defaultJudgeModelId: "model-deepseek",
        mode: "real-model-simulated-business",
        holdoutEnabled: true,
        autoDeploy: false,
      },
      workspace,
    );
    if (
      !store
        .list("models", workspace)
        .some((model) => model.id === "model-deepseek")
    )
      store.create(
        "models",
        {
          id: "model-deepseek",
          name: "DeepSeek V4.1 Flash 1017",
          provider: "deepseek",
          baseUrl: MODEL_REGISTRY.baseUrl,
          model: MODEL_REGISTRY.model,
          contextTokens: MODEL_REGISTRY.contextTokens,
          maxOutputTokens: MODEL_REGISTRY.maxOutputTokens,
          thinking: "enabled",
          search: true,
          secretRef: "env:DEEPSEEK_API_KEY",
          status: "configured",
          verifiedVersion: MODEL_REGISTRY.displayVersion,
          verifiedAt: MODEL_REGISTRY.verifiedAt,
          pricing: MODEL_REGISTRY.pricing,
        },
        workspace,
      );
    return settings;
  });
}
