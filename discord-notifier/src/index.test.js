const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

function loadNotifierModule() {
  const filePath = path.join(__dirname, "index.js");
  const source = fs.readFileSync(filePath, "utf8");
  const sandbox = {
    module: { exports: {} },
    exports: {},
    require: (name) => {
      if (name === "http") {
        return {
          createServer: () => ({
            listen: () => {},
          }),
        };
      }

      return require(name);
    },
    process: {
      env: {
        PORT: "3000",
        GITLAB_WEBHOOK_SECRET: "secret",
        DISCORD_WEBHOOK_URL: "https://discord.example/webhook",
        MATTERMOST_WEBHOOK_URL: "https://mattermost.example/webhook",
      },
    },
    console,
    fetch: async () => ({ ok: true, text: async () => "" }),
    __dirname,
    __filename: filePath,
    AbortSignal,
    setTimeout,
    clearTimeout,
  };

  vm.runInNewContext(
    `${source}
module.exports = {
  formatActionLabel,
  formatMattermostMergeRequestMessage,
  formatMattermostPipelineMessage
};`,
    sandbox,
    { filename: filePath },
  );

  return sandbox.module.exports;
}

test("formats action labels for notifications", () => {
  const notifier = loadNotifierModule();

  assert.equal(notifier.formatActionLabel("open"), "OPEN");
  assert.equal(notifier.formatActionLabel("update"), "UPDATED");
  assert.equal(notifier.formatActionLabel("merge"), "MERGED");
  assert.equal(notifier.formatActionLabel("close"), "CLOSED");
  assert.equal(notifier.formatActionLabel("reopen"), "REOPEN");
});

test("formats merge request message for Mattermost", () => {
  const notifier = loadNotifierModule();
  const message = notifier.formatMattermostMergeRequestMessage({
    project: { path_with_namespace: "group/project" },
    user: { name: "Alice" },
    object_attributes: {
      action: "open",
      title: "Add webhook relay",
      source_branch: "feature/mattermost",
      target_branch: "dev",
      url: "https://gitlab.example/mr/1",
    },
  });

  assert.equal(
    message,
    [
      "#### GitLab Merge Request",
      "",
      "Project: group/project",
      "Action: OPEN",
      "Title: Add webhook relay",
      "Author: Alice",
      "Branch: feature/mattermost -> dev",
      "URL: https://gitlab.example/mr/1",
    ].join("\n"),
  );
});

test("formats failed pipeline message for Mattermost", () => {
  const notifier = loadNotifierModule();
  const message = notifier.formatMattermostPipelineMessage({
    project: { path_with_namespace: "group/project" },
    object_attributes: {
      ref: "dev",
      status: "failed",
      url: "https://gitlab.example/pipelines/99",
    },
  });

  assert.equal(
    message,
    [
      "#### GitLab Pipeline Failed",
      "",
      "Project: group/project",
      "Branch: dev",
      "Status: failed",
      "URL: https://gitlab.example/pipelines/99",
    ].join("\n"),
  );
});
