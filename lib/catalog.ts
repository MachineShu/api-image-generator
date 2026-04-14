export const MAX_IMAGES = 5;
export const MAX_CONCURRENCY = 5;
export const MAX_TARGET_LANGUAGES = 10;

export type GenerationMode = "text2img" | "img2img";
export type SceneId = "general" | "translation";

export const GENERATION_MODES = [
  { id: "text2img" as const, label: "文生图", description: "通过文字描述生成图像" },
  { id: "img2img" as const, label: "图生图", description: "基于参考图像生成新图像" },
] as const;

export const SCENES = [
  { id: "general" as const, label: "通用", description: "自由输入提示词" },
  { id: "translation" as const, label: "图像翻译", description: "翻译图像中的文字", requiresImg2Img: true },
] as const;

export const LANGUAGE_OPTIONS = [
  { code: "zh", label: "中文", englishName: "Chinese" },
  { code: "en", label: "英语", englishName: "English" },
  { code: "ja", label: "日语", englishName: "Japanese" },
  { code: "ko", label: "韩语", englishName: "Korean" },
  { code: "es", label: "西班牙语", englishName: "Spanish" },
  { code: "fr", label: "法语", englishName: "French" },
  { code: "de", label: "德语", englishName: "German" },
  { code: "ru", label: "俄语", englishName: "Russian" },
  { code: "pt", label: "葡萄牙语", englishName: "Portuguese" },
  { code: "it", label: "意大利语", englishName: "Italian" },
  { code: "ar", label: "阿拉伯语", englishName: "Arabic" },
  { code: "hi", label: "印地语", englishName: "Hindi" },
  { code: "bn", label: "孟加拉语", englishName: "Bengali" },
  { code: "vi", label: "越南语", englishName: "Vietnamese" },
  { code: "th", label: "泰语", englishName: "Thai" },
  { code: "tr", label: "土耳其语", englishName: "Turkish" },
  { code: "pl", label: "波兰语", englishName: "Polish" },
  { code: "nl", label: "荷兰语", englishName: "Dutch" },
  { code: "sv", label: "瑞典语", englishName: "Swedish" },
  { code: "da", label: "丹麦语", englishName: "Danish" },
  { code: "fi", label: "芬兰语", englishName: "Finnish" },
  { code: "no", label: "挪威语", englishName: "Norwegian" },
  { code: "el", label: "希腊语", englishName: "Greek" },
  { code: "cs", label: "捷克语", englishName: "Czech" },
  { code: "hu", label: "匈牙利语", englishName: "Hungarian" },
  { code: "ro", label: "罗马尼亚语", englishName: "Romanian" },
  { code: "uk", label: "乌克兰语", englishName: "Ukrainian" },
  { code: "id", label: "印尼语", englishName: "Indonesian" },
  { code: "ms", label: "马来语", englishName: "Malay" },
  { code: "tl", label: "菲律宾语", englishName: "Filipino" },
  { code: "sk", label: "斯洛伐克语", englishName: "Slovak" },
  { code: "bg", label: "保加利亚语", englishName: "Bulgarian" },
  { code: "hr", label: "克罗地亚语", englishName: "Croatian" },
  { code: "sr", label: "塞尔维亚语", englishName: "Serbian" },
  { code: "sl", label: "斯洛文尼亚语", englishName: "Slovenian" },
  { code: "lt", label: "立陶宛语", englishName: "Lithuanian" },
  { code: "lv", label: "拉脱维亚语", englishName: "Latvian" },
  { code: "et", label: "爱沙尼亚语", englishName: "Estonian" },
  { code: "fa", label: "波斯语", englishName: "Persian" },
  { code: "he", label: "希伯来语", englishName: "Hebrew" },
  { code: "sw", label: "斯瓦希里语", englishName: "Swahili" },
  { code: "af", label: "南非荷兰语", englishName: "Afrikaans" },
  { code: "sq", label: "阿尔巴尼亚语", englishName: "Albanian" },
  { code: "am", label: "阿姆哈拉语", englishName: "Amharic" },
  { code: "hy", label: "亚美尼亚语", englishName: "Armenian" },
  { code: "az", label: "阿塞拜疆语", englishName: "Azerbaijani" },
  { code: "eu", label: "巴斯克语", englishName: "Basque" },
  { code: "be", label: "白俄罗斯语", englishName: "Belarusian" },
  { code: "bs", label: "波斯尼亚语", englishName: "Bosnian" },
  { code: "my", label: "缅甸语", englishName: "Burmese" },
  { code: "ca", label: "加泰罗尼亚语", englishName: "Catalan" },
  { code: "ceb", label: "宿务语", englishName: "Cebuano" },
  { code: "co", label: "科西嘉语", englishName: "Corsican" },
  { code: "cy", label: "威尔士语", englishName: "Welsh" },
  { code: "eo", label: "世界语", englishName: "Esperanto" },
  { code: "fy", label: "弗里斯兰语", englishName: "Frisian" },
  { code: "ga", label: "爱尔兰语", englishName: "Irish" },
  { code: "gd", label: "苏格兰盖尔语", englishName: "Scottish Gaelic" },
  { code: "gl", label: "加利西亚语", englishName: "Galician" },
  { code: "ka", label: "格鲁吉亚语", englishName: "Georgian" },
  { code: "gu", label: "古吉拉特语", englishName: "Gujarati" },
  { code: "ha", label: "豪萨语", englishName: "Hausa" },
  { code: "haw", label: "夏威夷语", englishName: "Hawaiian" },
  { code: "hmn", label: "苗语", englishName: "Hmong" },
  { code: "ig", label: "伊博语", englishName: "Igbo" },
  { code: "is", label: "冰岛语", englishName: "Icelandic" },
  { code: "jv", label: "爪哇语", englishName: "Javanese" },
  { code: "kk", label: "哈萨克语", englishName: "Kazakh" },
  { code: "km", label: "高棉语", englishName: "Khmer" },
  { code: "kn", label: "卡纳达语", englishName: "Kannada" },
  { code: "ku", label: "库尔德语", englishName: "Kurdish" },
  { code: "ky", label: "吉尔吉斯语", englishName: "Kyrgyz" },
  { code: "la", label: "拉丁语", englishName: "Latin" },
  { code: "lb", label: "卢森堡语", englishName: "Luxembourgish" },
  { code: "lo", label: "老挝语", englishName: "Lao" },
  { code: "mg", label: "马达加斯加语", englishName: "Malagasy" },
  { code: "mi", label: "毛利语", englishName: "Maori" },
  { code: "mk", label: "马其顿语", englishName: "Macedonian" },
  { code: "ml", label: "马拉雅拉姆语", englishName: "Malayalam" },
  { code: "mn", label: "蒙古语", englishName: "Mongolian" },
  { code: "mr", label: "马拉地语", englishName: "Marathi" },
  { code: "mt", label: "马耳他语", englishName: "Maltese" },
  { code: "ne", label: "尼泊尔语", englishName: "Nepali" },
  { code: "ny", label: "齐切瓦语", englishName: "Chichewa" },
  { code: "pa", label: "旁遮普语", englishName: "Punjabi" },
  { code: "ps", label: "普什图语", englishName: "Pashto" },
  { code: "sd", label: "信德语", englishName: "Sindhi" },
  { code: "si", label: "僧伽罗语", englishName: "Sinhala" },
  { code: "sm", label: "萨摩亚语", englishName: "Samoan" },
  { code: "sn", label: "修纳语", englishName: "Shona" },
  { code: "so", label: "索马里语", englishName: "Somali" },
  { code: "su", label: "巽他语", englishName: "Sundanese" },
  { code: "ta", label: "泰米尔语", englishName: "Tamil" },
  { code: "te", label: "泰卢固语", englishName: "Telugu" },
  { code: "tg", label: "塔吉克语", englishName: "Tajik" },
  { code: "tk", label: "土库曼语", englishName: "Turkmen" },
  { code: "ur", label: "乌尔都语", englishName: "Urdu" },
  { code: "uz", label: "乌兹别克语", englishName: "Uzbek" },
  { code: "xh", label: "科萨语", englishName: "Xhosa" },
  { code: "yo", label: "约鲁巴语", englishName: "Yoruba" },
  { code: "zu", label: "祖鲁语", englishName: "Zulu" },
] as const;

export type LanguageCode = (typeof LANGUAGE_OPTIONS)[number]["code"];
export type ProviderId = "apiMart" | "guiJi";
export type ImageInputMode = "documented-image" | "compatibility-url";
export type ProviderResponseMode = "async-task" | "sync-direct";

export type ModelConfig = {
  id: string;
  label: string;
  providerId: ProviderId;
  responseMode: ProviderResponseMode;
  imageInputMode: ImageInputMode;
  supportedModes: readonly GenerationMode[];
  defaultSize?: string;
  note?: string;
};

export type ProviderConfig = {
  id: ProviderId;
  label: string;
  baseUrl: string;
  models: readonly ModelConfig[];
};

const apiMartModels: readonly ModelConfig[] = [
  {
    id: "gemini-3.1-flash-image-preview",
    label: "Gemini 3.1 Flash Image Preview",
    providerId: "apiMart",
    responseMode: "async-task",
    imageInputMode: "documented-image",
    supportedModes: ["text2img", "img2img"],
  },
  {
    id: "gemini-3-pro-image-preview",
    label: "Gemini 3 Pro Image Preview",
    providerId: "apiMart",
    responseMode: "async-task",
    imageInputMode: "documented-image",
    supportedModes: ["text2img", "img2img"],
  },
  {
    id: "gpt-4o-image",
    label: "GPT-4o Image",
    providerId: "apiMart",
    responseMode: "async-task",
    imageInputMode: "documented-image",
    supportedModes: ["text2img", "img2img"],
    defaultSize: "1:1",
  },
  {
    id: "doubao-seedance-4-0",
    label: "Seedream 4.0",
    providerId: "apiMart",
    responseMode: "async-task",
    imageInputMode: "documented-image",
    supportedModes: ["text2img", "img2img"],
  },
  {
    id: "doubao-seedance-4-5",
    label: "Seedream 4.5",
    providerId: "apiMart",
    responseMode: "async-task",
    imageInputMode: "documented-image",
    supportedModes: ["text2img", "img2img"],
  },
  {
    id: "doubao-seedream-5-0-lite",
    label: "Seedream 5.0 Lite",
    providerId: "apiMart",
    responseMode: "async-task",
    imageInputMode: "documented-image",
    supportedModes: ["text2img", "img2img"],
  },
  {
    id: "flux-kontext-pro",
    label: "Flux Kontext Pro",
    providerId: "apiMart",
    responseMode: "async-task",
    imageInputMode: "documented-image",
    supportedModes: ["text2img", "img2img"],
  },
  {
    id: "flux-kontext-max",
    label: "Flux Kontext Max",
    providerId: "apiMart",
    responseMode: "async-task",
    imageInputMode: "documented-image",
    supportedModes: ["text2img", "img2img"],
  },
  {
    id: "flux-2-pro",
    label: "Flux 2 Pro",
    providerId: "apiMart",
    responseMode: "async-task",
    imageInputMode: "documented-image",
    supportedModes: ["text2img", "img2img"],
  },
  {
    id: "flux-2-flex",
    label: "Flux 2 Flex",
    providerId: "apiMart",
    responseMode: "async-task",
    imageInputMode: "documented-image",
    supportedModes: ["text2img", "img2img"],
  },
  {
    id: "qwen-image-2.0",
    label: "Qwen Image 2.0",
    providerId: "apiMart",
    responseMode: "async-task",
    imageInputMode: "documented-image",
    supportedModes: ["text2img", "img2img"],
  },
  {
    id: "qwen-image-2.0-pro",
    label: "Qwen Image 2.0 Pro",
    providerId: "apiMart",
    responseMode: "async-task",
    imageInputMode: "documented-image",
    supportedModes: ["text2img", "img2img"],
  },
  {
    id: "z-image-turbo",
    label: "Z-Image Turbo",
    providerId: "apiMart",
    responseMode: "async-task",
    imageInputMode: "compatibility-url",
    supportedModes: ["text2img"],
    note: "仅支持文生图，不支持参考图输入。",
  },
  {
    id: "grok-imagine-1.0-apimart",
    label: "Grok Imagine 1.0",
    providerId: "apiMart",
    responseMode: "async-task",
    imageInputMode: "compatibility-url",
    supportedModes: ["text2img"],
    note: "仅支持文生图，不支持参考图输入。",
  },
];

const guiJiModels: readonly ModelConfig[] = [
  {
    id: "gpt-image-1",
    label: "GPT Image 1",
    providerId: "guiJi",
    responseMode: "sync-direct",
    imageInputMode: "compatibility-url",
    supportedModes: ["text2img", "img2img"],
    defaultSize: "auto",
    note: "图生图通过提示词嵌入参考图 URL 实现。",
  },
  {
    id: "gpt-4o-image-vip",
    label: "GPT-4o Image VIP",
    providerId: "guiJi",
    responseMode: "sync-direct",
    imageInputMode: "compatibility-url",
    supportedModes: ["text2img", "img2img"],
    defaultSize: "auto",
    note: "图生图通过提示词嵌入参考图 URL 实现。",
  },
  {
    id: "gpt-image-1.5",
    label: "GPT Image 1.5",
    providerId: "guiJi",
    responseMode: "sync-direct",
    imageInputMode: "compatibility-url",
    supportedModes: ["text2img", "img2img"],
    defaultSize: "auto",
    note: "图生图通过提示词嵌入参考图 URL 实现。",
  },
  {
    id: "grok-4.2-image",
    label: "Grok 4.2 Image",
    providerId: "guiJi",
    responseMode: "sync-direct",
    imageInputMode: "compatibility-url",
    supportedModes: ["text2img"],
    defaultSize: "960x960",
  },
  {
    id: "grok-4.1-image",
    label: "Grok 4.1 Image",
    providerId: "guiJi",
    responseMode: "sync-direct",
    imageInputMode: "compatibility-url",
    supportedModes: ["text2img"],
    defaultSize: "960x960",
  },
  {
    id: "grok-4-image",
    label: "Grok 4 Image",
    providerId: "guiJi",
    responseMode: "sync-direct",
    imageInputMode: "compatibility-url",
    supportedModes: ["text2img"],
    defaultSize: "960x960",
  },
  {
    id: "grok-3-image",
    label: "Grok 3 Image",
    providerId: "guiJi",
    responseMode: "sync-direct",
    imageInputMode: "compatibility-url",
    supportedModes: ["text2img"],
    defaultSize: "960x960",
  },
];

export const PROVIDERS: readonly ProviderConfig[] = [
  {
    id: "apiMart",
    label: "API Mart",
    baseUrl: "https://api.apimart.ai",
    models: apiMartModels,
  },
  {
    id: "guiJi",
    label: "GuiJi (硅基)",
    baseUrl: "https://api.guijiapi.net",
    models: guiJiModels,
  },
];

export function getProviderConfig(providerId: ProviderId): ProviderConfig {
  const provider = PROVIDERS.find((item) => item.id === providerId);
  if (!provider) {
    throw new Error(`Unsupported provider: ${providerId}`);
  }
  return provider;
}

export function getModelConfig(providerId: ProviderId, modelId: string): ModelConfig {
  const provider = getProviderConfig(providerId);
  const model = provider.models.find((item) => item.id === modelId);
  if (!model) {
    throw new Error(`Unsupported model "${modelId}" for provider "${providerId}".`);
  }
  return model;
}

export function getModelsForMode(providerId: ProviderId, mode: GenerationMode): readonly ModelConfig[] {
  const provider = getProviderConfig(providerId);
  return provider.models.filter((m) => m.supportedModes.includes(mode));
}

export function getLanguageOption(languageCode: LanguageCode) {
  const option = LANGUAGE_OPTIONS.find((item) => item.code === languageCode);
  if (!option) {
    throw new Error(`Unsupported target language: ${languageCode}`);
  }
  return option;
}
