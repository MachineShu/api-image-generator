import { NextResponse } from "next/server";

import {
  getLanguageOption,
  getModelConfig,
  LANGUAGE_OPTIONS,
  type GenerationMode,
  type LanguageCode,
  type ProviderId,
  type SceneId,
} from "@/lib/catalog";
import { generateImage } from "@/lib/image-generation";

export const runtime = "nodejs";

type GenerateRequestBody = {
  apiKey?: string;
  providerId?: ProviderId;
  modelId?: string;
  mode?: GenerationMode;
  scene?: SceneId;
  prompt?: string;
  imageUrls?: string[];
  targetLanguageCode?: LanguageCode;
  personalNote?: string;
};

function buildTranslationPrompt(
  targetLanguageCode: LanguageCode,
  personalNote?: string,
): string {
  const language = getLanguageOption(targetLanguageCode);

  const lines = [
    `You are a professional image translator.`,
    `Your task is to recreate this image with all visible text translated into ${language.englishName} (${language.label}).`,
    ``,
    `Rules:`,
    `- Translate EVERY piece of visible text in the image.`,
    `- Preserve the original layout, colors, fonts, and design as closely as possible.`,
    `- Do NOT add any new text or remove any non-text elements.`,
    `- If a word is already in the target language, keep it unchanged.`,
    `- Ensure the translated text fits naturally within the original design.`,
  ];

  if (personalNote && personalNote.trim()) {
    lines.push(``, `Additional instructions from user: ${personalNote.trim()}`);
  }

  return lines.join("\n");
}

export async function POST(request: Request) {
  let requestMeta: GenerateRequestBody = {};

  try {
    const body = (await request.json()) as GenerateRequestBody;
    requestMeta = body;

    if (!body.apiKey || typeof body.apiKey !== "string") {
      return NextResponse.json(
        { error: "Missing API key. Please enter your API key." },
        { status: 400 },
      );
    }

    if (!body.providerId || !["apiMart", "guiJi"].includes(body.providerId)) {
      return NextResponse.json(
        { error: "Unsupported provider." },
        { status: 400 },
      );
    }

    if (!body.modelId || typeof body.modelId !== "string") {
      return NextResponse.json(
        { error: "Missing modelId." },
        { status: 400 },
      );
    }

    const mode = body.mode ?? "text2img";
    const scene = body.scene ?? "general";

    let prompt = "";

    if (scene === "translation") {
      const targetLanguageCode = body.targetLanguageCode;

      if (
        !targetLanguageCode ||
        !LANGUAGE_OPTIONS.some((item) => item.code === targetLanguageCode)
      ) {
        return NextResponse.json(
          { error: "Unsupported target language." },
          { status: 400 },
        );
      }

      prompt = buildTranslationPrompt(targetLanguageCode, body.personalNote);
    } else {
      if (!body.prompt || typeof body.prompt !== "string" || !body.prompt.trim()) {
        return NextResponse.json(
          { error: "Missing prompt for general generation." },
          { status: 400 },
        );
      }

      prompt = body.prompt.trim();
    }

    const imageUrls =
      mode === "img2img" && Array.isArray(body.imageUrls)
        ? body.imageUrls.filter(
            (u): u is string => typeof u === "string" && u.trim().length > 0,
          )
        : [];

    console.info(
      `[route] generate start provider=${body.providerId} model=${body.modelId} mode=${mode} scene=${scene}`,
    );

    const result = await generateImage({
      apiKey: body.apiKey,
      providerId: body.providerId,
      modelId: body.modelId,
      prompt,
      imageUrls: imageUrls.length > 0 ? imageUrls : undefined,
    });

    console.info(
      `[route] generate success provider=${body.providerId} model=${body.modelId} mode=${mode} scene=${scene} elapsedMs=${result.elapsedMs}`,
    );

    return NextResponse.json({
      imageUrl: result.imageUrl,
      elapsedMs: result.elapsedMs,
      warning: result.warning,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown generation error.";

    console.error(
      `[route] generate failure provider=${requestMeta.providerId ?? "unknown"} model=${requestMeta.modelId ?? "unknown"} message=${message}`,
    );

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
