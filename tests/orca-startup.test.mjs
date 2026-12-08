import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createApplication } from "../server/index.mjs";

test("clean SQLite startup does not seed business data and preserves subsequent writes", async () => {
  const dir = mkdtempSync(join(tmpdir(), "workloom-eval-orca-"));
  const env = { HOST: "127.0.0.1", EVAL_DB_PATH: join(dir, "eval.sqlite") };
  let app;
  try {
    app = createApplication({ env, disableWorker: true });
    const response = await app.app.request("http://localhost/api/bootstrap");
    assert.equal(response.status, 200);
    const bootstrap = await response.json();
    for (const kind of [
      "employees",
      "knowledge",
      "tools",
      "skills",
      "datasets",
      "cases",
      "runs",
      "reports",
      "teams",
    ]) {
      assert.deepEqual(bootstrap[kind], [], kind);
    }
    assert.equal(bootstrap.overview.score, null);
    assert.equal(bootstrap.models.length, 1);
    assert.equal(bootstrap.models[0].secretConfigured, false);
    assert.equal(app.port, 4417);
    const saved = app.store.create("knowledge", {
      name: "Owned asset",
      content: "Provided by the operator",
    });
    app.close();
    app.store.close();
    app = createApplication({ env, disableWorker: true });
    assert.deepEqual(
      app.store.list("knowledge").map(({ id }) => id),
      [saved.id],
    );
    assert.equal(app.store.list("settings").length, 1);
    assert.equal(app.store.list("employees").length, 0);
    assert.equal(app.store.verifyEvents(), true);
  } finally {
    app?.close();
    app?.store.close();
    rmSync(dir, { recursive: true, force: true });
  }
});
