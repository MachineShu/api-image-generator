import {
  getModelConfig,
  getProviderConfig,
  type ModelConfig,
  type ProviderId,
} from "@/lib/catalog";

const REQUEST_TIMEOUT_MS = 180_000;
const TASK_POLL_INTERVAL_MS = 2_500;

export type GenerateImageInput = {
  apiKey: string;
  providerId: ProviderId;
  modelId: string;
  prompt: string;
  imageUrls?: string[];
};

export type GenerateImageOutput = {
  imageUrl: string;
  elapsedMs: number;
  warning?: string;
};

type JsonRecord = Record<string, unknown>;

export async function generateImage(
  input: GenerateImageInput,
): Promise<GenerateImageOutput> {
  const provider = getProviderConfig(input.providerId);
  const model = getModelConfig(input.providerId, input.modelId);

  if (!input.apiKey) {
    throw new Error(`Missing API key for ${provider.label}.`);
  }

  const startedAt = Date.now();

  let prompt = input.prompt;
  const sourceImageUrls = input.imageUrls ?? [];

  // For compatibility-url mode with img2img, embed source image URLs in prompt
  if (
    model.imageInputMode === "compatibility-url" &&
    sourceImageUrls.length > 0
  ) {
    const urlList = sourceImageUrls
      .map((u) => `Reference image: ${u}`)
      .join("\n");
    prompt = `${prompt}\n\n${urlList}`;
  }

  const imageUrl =
    model.responseMode === "async-task"
      ? await createAsyncTask({
          baseUrl: provider.baseUrl,
          apiKey: input.apiKey,
          model,
          sourceImageUrls:
            model.imageInputMode === "documented-image" ? sourceImageUrls : [],
          prompt,
        })
      : await createDirectImage({
          baseUrl: provider.baseUrl,
          apiKey: input.apiKey,
          model,
          sourceImageUrls: [],
          prompt,
        });

  return {
    imageUrl,
    elapsedMs: Date.now() - startedAt,
    warning: model.note,
  };
}

async function createAsyncTask({
  baseUrl,
  apiKey,
  model,
  sourceImageUrls,
  prompt,
}: {
  baseUrl: string;
  apiKey: string;
  model: ModelConfig;
  sourceImageUrls: string[];
  prompt: string;
}) {
  const payload: JsonRecord = {
    model: model.id,
    prompt,
    n: 1,
  };

  if (model.defaultSize) {
    payload.size = model.defaultSize;
  }

  if (sourceImageUrls.length > 0) {
    payload.image_urls = sourceImageUrls;
  }

  const created = await fetchJson<JsonRecord>(
    `${baseUrl}/v1/images/generations`,
    {
      method: "POST",
      headers: buildHeaders(apiKey),
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      cache: "no-store",
    },
  );

  const taskId = extractTaskId(created);

  if (!taskId) {
    const directImage = extractFirstImageUrl(created, sourceImageUrls);
    if (directImage) {
      return directImage;
    }
    throw new Error("Provider did not return a task id or a direct image URL.");
  }

  console.info(
    `[generate] task submitted model=${model.id} taskId=${taskId}`,
  );

  return pollTaskForImage({
    baseUrl,
    apiKey,
    taskId,
    ignoredUrls: sourceImageUrls,
  });
}

async function pollTaskForImage({
  baseUrl,
  apiKey,
  taskId,
  ignoredUrls,
}: {
  baseUrl: string;
  apiKey: string;
  taskId: string;
  ignoredUrls: string[];
}) {
  const timeoutAt = Date.now() + REQUEST_TIMEOUT_MS;

  while (Date.now() < timeoutAt) {
    const payload = await fetchJson<JsonRecord>(
      `${baseUrl}/v1/tasks/${taskId}`,
      {
        method: "GET",
        headers: { Authorization: `Bearer ${apiKey}` },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
        cache: "no-store",
      },
    );

    const status = extractStatus(payload)?.toLowerCase();
    const firstImageUrl = extractFirstImageUrl(payload, ignoredUrls);

    if (firstImageUrl && (!status || isSuccessStatus(status))) {
      console.info(
        `[generate] task completed taskId=${taskId} status=${status ?? "unknown"}`,
      );
      return firstImageUrl;
    }

    if (status && isFailureStatus(status)) {
      console.error(
        `[generate] task failed taskId=${taskId} status=${status}`,
      );
      throw new Error(
        extractErrorMessage(payload) ?? `Task failed with status: ${status}`,
      );
    }

    await sleep(TASK_POLL_INTERVAL_MS);
  }

  throw new Error(`Timed out while polling task ${taskId}.`);
}

async function createDirectImage({
  baseUrl,
  apiKey,
  model,
  sourceImageUrls,
  prompt,
}: {
  baseUrl: string;
  apiKey: string;
  model: ModelConfig;
  sourceImageUrls: string[];
  prompt: string;
}) {
  const payload: JsonRecord = {
    model: model.id,
    prompt,
    n: 1,
  };

  if (model.defaultSize) {
    payload.size = model.defaultSize;
  }

  if (sourceImageUrls.length > 0) {
    payload.image_urls = sourceImageUrls;
  }

  const response = await fetchJson<JsonRecord>(
    `${baseUrl}/v1/images/generations`,
    {
      method: "POST",
      headers: buildHeaders(apiKey),
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      cache: "no-store",
    },
  );

  const directImage = extractFirstImageUrl(response, sourceImageUrls);
  if (directImage) {
    return directImage;
  }

  const taskId = extractTaskId(response);
  if (taskId) {
    console.info(
      `[generate] direct provider returned taskId=${taskId} model=${model.id}`,
    );
    return pollTaskForImage({
      baseUrl,
      apiKey,
      taskId,
      ignoredUrls: sourceImageUrls,
    });
  }

  throw new Error(
    extractErrorMessage(response) ??
      "Provider returned successfully but no image URL could be extracted.",
  );
}

function buildHeaders(apiKey: string) {
  return {
    Authorization: `Bearer ${apiKey}`,
    "Content-Type": "application/json",
    Accept: "application/json",
  };
}

async function fetchJson<T>(input: string, init: RequestInit): Promise<T> {
  const response = await fetch(input, init);
  const text = await response.text();
  const payload = tryParseJson(text);

  if (!response.ok) {
    const message =
      extractErrorMessage(payload) ??
      `Request failed with ${response.status}${text ? `: ${text}` : ""}`;
    throw new Error(message);
  }

  return (payload ?? {}) as T;
}

function extractTaskId(payload: unknown) {
  if (!payload || typeof payload !== "object") return undefined;
  const record = payload as JsonRecord;
  return (
    getStringFromRecord(record, "task_id") ??
    getStringFromNestedArray(record, "data", "task_id") ??
    undefined
  );
}

function extractFirstImageUrl(
  payload: unknown,
  ignoredUrls: string[] = [],
) {
  const results = new Set<string>();
  collectImageValues(payload, results);
  return [...results].find((item) => !ignoredUrls.includes(item));
}

function collectImageValues(value: unknown, results: Set<string>) {
  if (typeof value === "string") {
    if (looksLikeUrl(value)) results.add(value);
    return;
  }
  if (Array.isArray(value)) {
    for (const item of value) collectImageValues(item, results);
    return;
  }
  if (!value || typeof value !== "object") return;
  const record = value as JsonRecord;
  for (const [key, entry] of Object.entries(record)) {
    if (typeof entry === "string") {
      if (key === "b64_json" && entry.trim()) {
        results.add(`data:image/png;base64,${entry}`);
      }
      if ((key === "url" || key === "image_url") && looksLikeUrl(entry)) {
        results.add(entry);
      }
    }
    collectImageValues(entry, results);
  }
}

function extractStatus(payload: unknown): string | undefined {
  if (!payload || typeof payload !== "object") return undefined;
  const record = payload as JsonRecord;
  if (typeof record.status === "string") return record.status;
  for (const value of Object.values(record)) {
    if (Array.isArray(value)) {
      for (const item of value) {
        const s = extractStatus(item);
        if (s) return s;
      }
    }
    if (value && typeof value === "object") {
      const s = extractStatus(value);
      if (s) return s;
    }
  }
  return undefined;
}

function extractErrorMessage(payload: unknown): string | undefined {
  if (!payload) return undefined;
  if (typeof payload === "string") return payload;
  if (typeof payload !== "object") return undefined;
  const record = payload as JsonRecord;
  return (
    getStringFromRecord(record, "message") ??
    getStringFromRecord(record, "detail") ??
    (record.error && typeof record.error === "object"
      ? getStringFromRecord(record.error as JsonRecord, "message")
      : undefined)
  );
}

function getStringFromRecord(record: JsonRecord, key: string) {
  const value = record[key];
  return typeof value === "string" ? value : undefined;
}

function getStringFromNestedArray(
  record: JsonRecord,
  arrayKey: string,
  childKey: string,
) {
  const value = record[arrayKey];
  if (!Array.isArray(value)) return undefined;
  for (const item of value) {
    if (item && typeof item === "object") {
      const childValue = (item as JsonRecord)[childKey];
      if (typeof childValue === "string") return childValue;
    }
  }
  return undefined;
}

function isSuccessStatus(status: string) {
  return ["success", "succeeded", "completed", "done", "finished"].includes(
    status,
  );
}

function isFailureStatus(status: string) {
  return [
    "failed",
    "error",
    "cancelled",
    "canceled",
    "rejected",
    "expired",
  ].includes(status);
}

function looksLikeUrl(value: string) {
  return (
    value.startsWith("https://") ||
    value.startsWith("http://") ||
    value.startsWith("data:image/")
  );
}

function tryParseJson(value: string) {
  if (!value) return undefined;
  try {
    return JSON.parse(value) as unknown;
  } catch {
    return undefined;
  }
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
