const http = require("http");

const port = Number.parseInt(process.env.PORT || "3000", 10);
const webhookSecret = process.env.GITLAB_WEBHOOK_SECRET;
const discordWebhookUrl = process.env.DISCORD_WEBHOOK_URL;
const mattermostWebhookUrl = process.env.MATTERMOST_WEBHOOK_URL;
const webhookTimeoutMs = Number.parseInt(process.env.WEBHOOK_TIMEOUT_MS || "3000", 10);

if (!webhookSecret) {
  throw new Error("GITLAB_WEBHOOK_SECRET is required");
}

if (!discordWebhookUrl) {
  throw new Error("DISCORD_WEBHOOK_URL is required");
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let rawBody = "";

    req.on("data", (chunk) => {
      rawBody += chunk;

      if (rawBody.length > 1024 * 1024) {
        reject(new Error("Request body too large"));
        req.destroy();
      }
    });

    req.on("end", () => {
      if (!rawBody) {
        resolve({});
        return;
      }

      try {
        resolve(JSON.parse(rawBody));
      } catch (error) {
        reject(new Error("Invalid JSON body"));
      }
    });

    req.on("error", reject);
  });
}

function truncate(value, maxLength = 1800) {
  if (!value) {
    return "";
  }

  return value.length > maxLength ? `${value.slice(0, maxLength - 3)}...` : value;
}

function createDiscordEmbed({ title, description, url, color, fields, footerText, footerIconUrl }) {
  return {
    embeds: [
      {
        title: truncate(title, 256),
        description: truncate(description, 4096),
        url,
        color,
        fields: fields
          .filter((field) => field.value)
          .map((field) => ({
            name: truncate(field.name, 256),
            value: truncate(field.value, 1024),
            inline: Boolean(field.inline),
          })),
        footer: {
          text: truncate(footerText || "GitLab Notification", 2048),
          icon_url: footerIconUrl || undefined,
        },
        timestamp: new Date().toISOString(),
      },
    ],
  };
}

function getDisplayName(user, fallback = "Unknown user") {
  return user?.name || user?.username || fallback;
}

function getMergeRequestColor(action) {
  const colorMap = {
    open: 3447003,
    update: 10181046,
    merge: 5763719,
    close: 15158332,
  };

  return colorMap[action] || 3447003;
}

function formatActionLabel(action) {
  const actionLabelMap = {
    open: "OPEN",
    update: "UPDATED",
    merge: "MERGED",
    close: "CLOSED",
  };

  return actionLabelMap[action] || String(action || "update").toUpperCase();
}

function formatMergeRequestMessage(payload) {
  const attributes = payload.object_attributes || {};
  const action = attributes.action || payload.object_kind || "update";
  const title = attributes.title || "Untitled merge request";
  const author = getDisplayName(payload.user);
  const authorAvatarUrl = payload.user?.avatar_url || "";
  const sourceBranch = attributes.source_branch || "?";
  const targetBranch = attributes.target_branch || "?";
  const url = attributes.url || payload.project?.web_url || "";

  return createDiscordEmbed({
    title,
    description: url ? `[Merge Request Link](${url})` : "Merge Request notification",
    url,
    color: getMergeRequestColor(action),
    footerText: author,
    footerIconUrl: authorAvatarUrl,
    fields: [
      {
        name: "Branch",
        value: `${sourceBranch} -> ${targetBranch}`,
        inline: false,
      },
      {
        name: "Action",
        value: formatActionLabel(action),
        inline: true,
      },
    ],
  });
}

function formatPipelineMessage(payload) {
  const attributes = payload.object_attributes || {};
  const ref = attributes.ref || payload.ref || "unknown";
  const status = attributes.status || "unknown";
  const author = getDisplayName(payload.user);
  const authorAvatarUrl = payload.user?.avatar_url || "";
  const commitTitle =
    payload.commit?.title ||
    payload.commit?.message?.split("\n")[0] ||
    attributes.detailed_status ||
    "No commit title";
  const url = attributes.url || payload.project?.web_url || payload.commit?.url || "";

  return createDiscordEmbed({
    title: "Pipeline Failed",
    description: url ? `[Pipeline Link](${url})` : "Pipeline failure notification",
    url,
    color: 15158332,
    footerText: author,
    footerIconUrl: authorAvatarUrl,
    fields: [
      {
        name: "Branch",
        value: ref,
        inline: true,
      },
      {
        name: "Status",
        value: status,
        inline: true,
      },
      {
        name: "Commit",
        value: commitTitle,
        inline: false,
      },
    ],
  });
}

function formatMattermostMergeRequestMessage(payload) {
  const attributes = payload.object_attributes || {};
  const projectPath = payload.project?.path_with_namespace || "unknown";
  const author = getDisplayName(payload.user);

  return [
    "#### GitLab Merge Request",
    "",
    `Project: ${projectPath}`,
    `Action: ${formatActionLabel(attributes.action || "update")}`,
    `Title: ${attributes.title || "Untitled merge request"}`,
    `Author: ${author}`,
    `Branch: ${attributes.source_branch || "?"} -> ${attributes.target_branch || "?"}`,
    `URL: ${attributes.url || payload.project?.web_url || ""}`,
  ].join("\n");
}

function formatMattermostPipelineMessage(payload) {
  const attributes = payload.object_attributes || {};
  const projectPath = payload.project?.path_with_namespace || "unknown";

  return [
    "#### GitLab Pipeline Failed",
    "",
    `Project: ${projectPath}`,
    `Branch: ${attributes.ref || payload.ref || "unknown"}`,
    `Status: ${attributes.status || "unknown"}`,
    `URL: ${attributes.url || payload.project?.web_url || ""}`,
  ].join("\n");
}

function getDiscordPayload(payload) {
  const objectKind = payload.object_kind;
  const attributes = payload.object_attributes || {};

  if (objectKind === "merge_request") {
    const action = attributes.action;
    if (action === "open" || action === "update") {
      return formatMergeRequestMessage(payload);
    }
    return null;
  }

  if (objectKind === "pipeline") {
    if (attributes.status === "failed") {
      return formatPipelineMessage(payload);
    }
    return null;
  }

  return null;
}

function getMattermostMessage(payload) {
  const objectKind = payload.object_kind;
  const attributes = payload.object_attributes || {};

  if (objectKind === "merge_request") {
    const action = attributes.action;
    if (action === "open" || action === "update") {
      return formatMattermostMergeRequestMessage(payload);
    }
    return null;
  }

  if (objectKind === "pipeline") {
    if (attributes.status === "failed") {
      return formatMattermostPipelineMessage(payload);
    }
    return null;
  }

  return null;
}

async function sendDiscordMessage(message) {
  const response = await fetch(discordWebhookUrl, {
    method: "POST",
    signal: AbortSignal.timeout(webhookTimeoutMs),
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(message),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Discord webhook failed: ${response.status} ${body}`);
  }
}

async function sendMattermostMessage(text) {
  if (!mattermostWebhookUrl) {
    return;
  }

  const response = await fetch(mattermostWebhookUrl, {
    method: "POST",
    signal: AbortSignal.timeout(webhookTimeoutMs),
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      text,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Mattermost webhook failed: ${response.status} ${errorText}`);
  }
}

function sendJson(res, statusCode, body) {
  res.writeHead(statusCode, { "Content-Type": "application/json" });
  res.end(JSON.stringify(body));
}

async function sendNotificationSafely(sender, message, label) {
  if (!message) {
    return false;
  }

  try {
    await sender(message);
    return true;
  } catch (error) {
    console.error(`${label} send failed:`, error);
    return false;
  }
}

const server = http.createServer(async (req, res) => {
  if (req.url === "/health" && req.method === "GET") {
    sendJson(res, 200, { ok: true });
    return;
  }

  if (req.url !== "/gitlab-webhook") {
    sendJson(res, 404, { error: "Not found" });
    return;
  }

  if (req.method !== "POST") {
    sendJson(res, 405, { error: "Method not allowed" });
    return;
  }

  const token = req.headers["x-gitlab-token"];
  if (token !== webhookSecret) {
    sendJson(res, 401, { error: "Unauthorized" });
    return;
  }

  try {
    const payload = await readJsonBody(req);
    const discordPayload = getDiscordPayload(payload);
    const mattermostMessage = getMattermostMessage(payload);

    if (!discordPayload && !mattermostMessage) {
      sendJson(res, 200, { forwarded: false, reason: "Ignored event" });
      return;
    }

    const discordForwarded = await sendNotificationSafely(sendDiscordMessage, discordPayload, "Discord");
    const mattermostForwarded = await sendNotificationSafely(sendMattermostMessage, mattermostMessage, "Mattermost");

    sendJson(res, 200, { forwarded: discordForwarded || mattermostForwarded });
  } catch (error) {
    console.error("Webhook handling failed:", error);
    sendJson(res, 200, { forwarded: false, error: "Webhook processing failed" });
  }
});

server.listen(port, "0.0.0.0", () => {
  console.log(`discord-notifier listening on port ${port}`);
});
