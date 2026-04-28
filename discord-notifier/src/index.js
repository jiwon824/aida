const http = require("http");

const port = Number.parseInt(process.env.PORT || "3000", 10);
const webhookSecret = process.env.GITLAB_WEBHOOK_SECRET;
const discordWebhookUrl = process.env.DISCORD_WEBHOOK_URL;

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

function createDiscordEmbed({ title, description, url, color, fields }) {
  return {
    username: "AIDA GitLab",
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
          text: "GitLab Notification",
        },
        timestamp: new Date().toISOString(),
      },
    ],
  };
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

function formatMergeRequestMessage(payload) {
  const attributes = payload.object_attributes || {};
  const action = attributes.action || payload.object_kind || "update";
  const projectName = payload.project?.path_with_namespace || payload.project?.name || "Unknown project";
  const title = attributes.title || "Untitled merge request";
  const author = payload.user?.name || payload.user?.username || "Unknown user";
  const sourceBranch = attributes.source_branch || "?";
  const targetBranch = attributes.target_branch || "?";
  const url = attributes.url || payload.object_attributes?.url || payload.project?.web_url || "";

  return createDiscordEmbed({
    title,
    description: url ? `[Merge Request 바로가기](${url})` : "Merge Request 링크가 제공되지 않았습니다.",
    url,
    color: getMergeRequestColor(action),
    fields: [
      {
        name: "Project",
        value: projectName,
        inline: true,
      },
      {
        name: "Author",
        value: author,
        inline: true,
      },
      {
        name: "Branch",
        value: `${sourceBranch} → ${targetBranch}`,
        inline: false,
      },
      {
        name: "Action",
        value: action,
        inline: true,
      },
    ],
  });
}

function formatPipelineMessage(payload) {
  const attributes = payload.object_attributes || {};
  const projectName = payload.project?.path_with_namespace || payload.project?.name || "Unknown project";
  const ref = attributes.ref || payload.ref || "unknown";
  const status = attributes.status || "unknown";
  const author = payload.user?.name || payload.user?.username || "Unknown user";
  const commitTitle =
    payload.commit?.title ||
    payload.commit?.message?.split("\n")[0] ||
    attributes.detailed_status ||
    "No commit title";
  const url =
    attributes.url ||
    payload.project?.web_url ||
    payload.commit?.url ||
    "";

  return createDiscordEmbed({
    title: "Pipeline Failed",
    description: url ? `[Pipeline 확인하기](${url})` : "Pipeline 링크가 제공되지 않았습니다.",
    url,
    color: 15158332,
    fields: [
      {
        name: "Project",
        value: projectName,
        inline: true,
      },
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
        name: "Triggered by",
        value: author,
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

async function sendDiscordMessage(message) {
  const response = await fetch(discordWebhookUrl, {
    method: "POST",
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

function sendJson(res, statusCode, body) {
  res.writeHead(statusCode, { "Content-Type": "application/json" });
  res.end(JSON.stringify(body));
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

    if (!discordPayload) {
      sendJson(res, 200, { forwarded: false, reason: "Ignored event" });
      return;
    }

    await sendDiscordMessage(discordPayload);
    sendJson(res, 200, { forwarded: true });
  } catch (error) {
    console.error("Webhook handling failed:", error);
    sendJson(res, 500, { error: "Webhook processing failed" });
  }
});

server.listen(port, "0.0.0.0", () => {
  console.log(`discord-notifier listening on port ${port}`);
});
