const rules = [
  "Write like a human, not a marketer.",
  "Lead with insight, story, or tension.",
  "Use soft CTAs only.",
  "Match platform culture precisely.",
  "Optimize for conversation.",
  "Use emojis only when useful.",
  "No hard selling or fake urgency.",
  "Disclose promotion when required."
];

const platformProfiles = {
  reddit: {
    label: "Reddit",
    style: "conversational, specific, no pitch energy, no hashtags",
    hookWhy: "Reddit rewards earned context and lived-in details, so the hook starts with tension before the app appears.",
    bestTime: "Tuesday to Thursday, late morning in the target community's time zone.",
    format: "A plain-language community post that feels useful even if nobody clicks.",
    draft: buildRedditDraft
  },
  linkedin: {
    label: "LinkedIn",
    style: "short paragraphs, concrete work stakes, practical takeaway",
    hookWhy: "LinkedIn performs when the first line names a familiar work problem and gives people a reason to add their own take.",
    bestTime: "Tuesday to Thursday, 8-10 AM local time.",
    format: "Punchy paragraphs with a point of view and a soft question.",
    draft: buildLinkedInDraft
  },
  reel: {
    label: "Instagram Reel",
    style: "visual beats, tight script, on-screen text cues, minimal caption",
    hookWhy: "Reels need instant recognition, so the opening frames make the pain visible before the product is named.",
    bestTime: "Tuesday or Wednesday, 11 AM-1 PM or 7-9 PM local time.",
    format: "45-60 second script with on-screen text and caption.",
    draft: buildReelDraft
  },
  tiktok: {
    label: "TikTok",
    style: "native, fast, candid, visual proof over polished claims",
    hookWhy: "TikTok favors direct pattern interrupts and credible specifics over brand-safe explanation.",
    bestTime: "Tuesday to Thursday, evening local time.",
    format: "30-45 second script with quick cuts and a comment prompt.",
    draft: buildTikTokDraft
  },
  x: {
    label: "X Thread",
    style: "sharp opening, compressed insight, threadable steps",
    hookWhy: "X needs a dense first line that can stand alone and still invite replies.",
    bestTime: "Monday to Thursday, 9 AM-12 PM local time.",
    format: "Short thread with one idea per post.",
    draft: buildXDraft
  },
  threads: {
    label: "Threads",
    style: "casual, conversational, lighter than LinkedIn, less combative than X",
    hookWhy: "Threads works best when the post sounds like a real observation someone would reply to from experience.",
    bestTime: "Weekdays, late morning or early evening local time.",
    format: "Short post with a gentle debate starter.",
    draft: buildThreadsDraft
  }
};

const platformDestinations = {
  reddit: {
    home: "https://www.reddit.com/",
    compose: "https://www.reddit.com/submit"
  },
  linkedin: {
    home: "https://www.linkedin.com/feed/"
  },
  reel: {
    home: "https://www.instagram.com/"
  },
  tiktok: {
    home: "https://www.tiktok.com/upload"
  },
  x: {
    home: "https://twitter.com/compose/tweet",
    compose: "https://twitter.com/intent/tweet"
  },
  threads: {
    home: "https://www.threads.net/"
  }
};

const sampleState = {
  appName: "ContextPilot",
  description: "ContextPilot helps solo founders and tiny SaaS teams turn scattered product updates, customer notes, and wins into platform-native social content without opening six different tools.",
  features: [
    { feature: "Signal inbox", benefit: "turns customer quotes and product wins into usable post angles" },
    { feature: "Platform brief builder", benefit: "keeps Reddit, LinkedIn, and Reels from sounding like the same ad" },
    { feature: "Voice guardrails", benefit: "keeps posts direct, warm, and free of AI hype" }
  ],
  audience: "Solo founders and 2-5 person remote SaaS teams, aged 28-42, drowning in context switching between product, support, and content. They value speed, simplicity, and ROI. They are skeptical of AI hype but respond to concrete saved time and sharper messaging.",
  voice: "Direct, warm, and slightly witty, like a sharp colleague who skips the fluff. Never corporate. Never hype. Sounds like someone who uses the product daily.",
  contextLinks: "https://contextpilot.example.com\nhttps://contextpilot.example.com/changelog",
  linkContext: "Homepage notes: turns scattered product updates, customer notes, and wins into platform-native content. Changelog notes: added signal inbox, voice guardrails, and platform brief builder.",
  platforms: ["reddit", "linkedin", "reel"],
  goal: "Show how the app saves 10 hours a week by turning existing work into useful content, and make the claim feel real and earned.",
  angle: "Tell it as the story of a founder who almost quit posting because every platform punished copy-paste content.",
  format: "Reddit: conversational post, no headers. LinkedIn: short punchy paragraphs, no bullet walls. Reel: 45-60 sec script with on-screen text cues.",
  cta: "what is your take?",
  promo: true,
  enabledRules: [...rules],
  llmEndpoint: "",
  llmModel: "",
  llmTemperature: 0.7,
  llmStatus: "Idle",
  generatedBriefs: {},
  generatedDrafts: {},
  publishPlatform: "linkedin",
  publishAction: "post",
  targetUrl: "",
  targetContext: "A founder is asking whether small SaaS teams should post daily or focus on fewer, stronger updates.",
  publishText: "",
  publishTextEdited: false,
  webhookUrl: "",
  webhookStatus: "Not sent",
  publishQueue: []
};

const emptyState = {
  appName: "",
  description: "",
  features: [],
  audience: "",
  voice: "",
  contextLinks: "",
  linkContext: "",
  platforms: ["reddit", "linkedin", "reel"],
  goal: "",
  angle: "",
  format: "",
  cta: "what is your take?",
  promo: false,
  enabledRules: [...rules],
  llmEndpoint: "",
  llmModel: "",
  llmTemperature: 0.7,
  llmStatus: "Idle",
  generatedBriefs: {},
  generatedDrafts: {},
  publishPlatform: "linkedin",
  publishAction: "post",
  targetUrl: "",
  targetContext: "",
  publishText: "",
  publishTextEdited: false,
  webhookUrl: "",
  webhookStatus: "Not sent",
  publishQueue: []
};

const storageKey = "socialGrowthPromptStudio:v1";
const apiKeyStorageKey = "socialGrowthPromptStudio:llmApiKey";
const form = document.querySelector("#briefForm");
const featureList = document.querySelector("#featureList");
const rulesGrid = document.querySelector("#rulesGrid");
const promptOutput = document.querySelector("#promptOutput");
const briefGrid = document.querySelector("#briefGrid");
const draftStack = document.querySelector("#draftStack");
const contextLinks = document.querySelector("#contextLinks");
const linkContext = document.querySelector("#linkContext");
const llmEndpoint = document.querySelector("#llmEndpoint");
const llmModel = document.querySelector("#llmModel");
const llmApiKey = document.querySelector("#llmApiKey");
const llmTemperature = document.querySelector("#llmTemperature");
const llmStatus = document.querySelector("#llmStatus");
const publishPlatform = document.querySelector("#publishPlatform");
const publishAction = document.querySelector("#publishAction");
const targetUrl = document.querySelector("#targetUrl");
const targetContext = document.querySelector("#targetContext");
const publishText = document.querySelector("#publishText");
const webhookUrl = document.querySelector("#webhookUrl");
const webhookStatus = document.querySelector("#webhookStatus");
const publishQueue = document.querySelector("#publishQueue");
const toast = document.querySelector("#toast");
const outputTitle = document.querySelector("#outputTitle");

let state = loadState();
let activeTab = "prompt";

init();

function init() {
  renderRules();
  renderPublishPlatformOptions();
  applyState(state);
  renderFeatures();
  generate();
  bindEvents();
}

function bindEvents() {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    syncStateFromForm();
    generate();
    showToast("Brief generated");
  });

  form.addEventListener("input", () => {
    syncStateFromForm();
    saveState();
  });

  document.querySelector("#addFeatureBtn").addEventListener("click", addFeature);
  document.querySelector("#sampleBtn").addEventListener("click", () => {
    state = structuredClone(sampleState);
    applyState(state);
    renderFeatures();
    generate();
    saveState();
    showToast("Sample loaded");
  });

  document.querySelector("#resetBtn").addEventListener("click", () => {
    state = structuredClone(emptyState);
    applyState(state);
    renderFeatures();
    generate();
    saveState();
    showToast("Form reset");
  });

  document.querySelectorAll(".platform-chip").forEach((button) => {
    button.addEventListener("click", () => {
      button.classList.toggle("is-selected");
      syncStateFromForm();
      generate();
      saveState();
    });
  });

  document.querySelectorAll(".tab").forEach((button) => {
    button.addEventListener("click", () => setActiveTab(button.dataset.tab));
  });

  document.querySelector("#copyBtn").addEventListener("click", copyCurrentOutput);
  document.querySelector("#downloadBtn").addEventListener("click", downloadMarkdown);
  document.querySelector("#fetchLinksBtn").addEventListener("click", fetchContextLinks);
  document.querySelector("#llmGenerateBtn").addEventListener("click", generateWithLLM);
  publishPlatform.addEventListener("change", () => updatePublishControls(true));
  publishAction.addEventListener("change", () => updatePublishControls(true));
  targetUrl.addEventListener("input", () => updatePublishControls(false));
  targetContext.addEventListener("input", () => updatePublishControls(!state.publishTextEdited));
  webhookUrl.addEventListener("input", () => updatePublishControls(false));
  publishText.addEventListener("input", () => {
    state.publishText = publishText.value;
    state.publishTextEdited = true;
    saveState();
  });
  document.querySelector("#refreshPublishBtn").addEventListener("click", refreshPublishText);
  document.querySelector("#copyPublishBtn").addEventListener("click", copyPublishText);
  document.querySelector("#openTargetBtn").addEventListener("click", openTargetPage);
  document.querySelector("#openComposeBtn").addEventListener("click", openComposePage);
  document.querySelector("#sendWebhookBtn").addEventListener("click", sendWebhook);
  document.querySelector("#addQueueBtn").addEventListener("click", addQueueItem);
  publishQueue.addEventListener("click", handleQueueClick);
}

function renderRules() {
  rulesGrid.innerHTML = "";
  rules.forEach((rule) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "rule-chip is-selected";
    button.textContent = rule.replace(/\.$/, "");
    button.dataset.rule = rule;
    button.addEventListener("click", () => {
      button.classList.toggle("is-selected");
      syncStateFromForm();
      generate();
      saveState();
    });
    rulesGrid.appendChild(button);
  });
}

function renderPublishPlatformOptions() {
  publishPlatform.innerHTML = "";
  Object.entries(platformProfiles).forEach(([key, profile]) => {
    const option = document.createElement("option");
    option.value = key;
    option.textContent = profile.label;
    publishPlatform.appendChild(option);
  });
}

function applyState(nextState) {
  document.querySelector("#appName").value = nextState.appName || "";
  document.querySelector("#description").value = nextState.description || "";
  document.querySelector("#audience").value = nextState.audience || "";
  document.querySelector("#voice").value = nextState.voice || "";
  contextLinks.value = nextState.contextLinks || "";
  linkContext.value = nextState.linkContext || "";
  document.querySelector("#goal").value = nextState.goal || "";
  document.querySelector("#angle").value = nextState.angle || "";
  document.querySelector("#format").value = nextState.format || "";
  document.querySelector("#cta").value = nextState.cta || emptyState.cta;
  document.querySelector("#promo").checked = Boolean(nextState.promo);
  llmEndpoint.value = nextState.llmEndpoint || "";
  llmModel.value = nextState.llmModel || "";
  llmTemperature.value = nextState.llmTemperature ?? emptyState.llmTemperature;
  llmApiKey.value = sessionStorage.getItem(apiKeyStorageKey) || "";
  llmStatus.textContent = nextState.llmStatus || emptyState.llmStatus;
  document.querySelector("#featureSeed").value = "";
  document.querySelector("#benefitSeed").value = "";
  publishPlatform.value = platformProfiles[nextState.publishPlatform] ? nextState.publishPlatform : emptyState.publishPlatform;
  publishAction.value = nextState.publishAction || emptyState.publishAction;
  targetUrl.value = nextState.targetUrl || "";
  targetContext.value = nextState.targetContext || "";
  webhookUrl.value = nextState.webhookUrl || "";
  webhookStatus.textContent = nextState.webhookStatus || emptyState.webhookStatus;

  document.querySelectorAll(".platform-chip").forEach((button) => {
    button.classList.toggle("is-selected", nextState.platforms.includes(button.dataset.platform));
  });

  document.querySelectorAll(".rule-chip").forEach((button) => {
    button.classList.toggle("is-selected", nextState.enabledRules.includes(button.dataset.rule));
  });
}

function renderFeatures() {
  featureList.innerHTML = "";

  if (!state.features.length) {
    const empty = document.createElement("p");
    empty.className = "feature-item";
    empty.textContent = "Add 2-3 feature and benefit pairs.";
    featureList.appendChild(empty);
    return;
  }

  state.features.forEach((item, index) => {
    const row = document.createElement("div");
    row.className = "feature-item";

    const text = document.createElement("span");
    text.textContent = `${item.feature}: ${item.benefit}`;

    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "icon-btn remove-btn";
    remove.title = "Remove feature";
    remove.setAttribute("aria-label", "Remove feature");
    remove.innerHTML = `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 12h14" /></svg>`;
    remove.addEventListener("click", () => {
      state.features.splice(index, 1);
      renderFeatures();
      generate();
      saveState();
    });

    row.append(text, remove);
    featureList.appendChild(row);
  });
}

function addFeature() {
  const feature = document.querySelector("#featureSeed").value.trim();
  const benefit = document.querySelector("#benefitSeed").value.trim();

  if (!feature || !benefit) {
    showToast("Add both a feature and a benefit");
    return;
  }

  syncStateFromForm();
  state.features.push({ feature, benefit });
  document.querySelector("#featureSeed").value = "";
  document.querySelector("#benefitSeed").value = "";
  renderFeatures();
  generate();
  saveState();
}

function syncStateFromForm() {
  state.appName = document.querySelector("#appName").value.trim();
  state.description = document.querySelector("#description").value.trim();
  state.audience = document.querySelector("#audience").value.trim();
  state.voice = document.querySelector("#voice").value.trim();
  state.contextLinks = contextLinks.value.trim();
  state.linkContext = linkContext.value.trim();
  state.goal = document.querySelector("#goal").value.trim();
  state.angle = document.querySelector("#angle").value.trim();
  state.format = document.querySelector("#format").value.trim();
  state.cta = document.querySelector("#cta").value;
  state.promo = document.querySelector("#promo").checked;
  state.llmEndpoint = llmEndpoint.value.trim();
  state.llmModel = llmModel.value.trim();
  state.llmTemperature = Number(llmTemperature.value || emptyState.llmTemperature);
  sessionStorage.setItem(apiKeyStorageKey, llmApiKey.value.trim());
  state.platforms = [...document.querySelectorAll(".platform-chip.is-selected")].map((button) => button.dataset.platform);
  state.enabledRules = [...document.querySelectorAll(".rule-chip.is-selected")].map((button) => button.dataset.rule);

  if (!state.platforms.length) {
    state.platforms = ["linkedin"];
    document.querySelector('[data-platform="linkedin"]').classList.add("is-selected");
  }
}

function generate() {
  syncStateFromForm();
  const prompt = buildPrompt(state);
  promptOutput.value = prompt;
  renderBrief(state);
  renderDrafts(state);
  if (!state.publishText || !state.publishTextEdited) {
    state.publishText = buildPublishText(state);
  }
  renderPublish(state);
}

function buildPrompt(data) {
  const appName = data.appName || "[App Name]";
  const featureLines = data.features.length
    ? data.features.map((item) => `  - ${item.feature}: ${item.benefit}`).join("\n")
    : "  - [Feature 1 + user benefit]\n  - [Feature 2 + user benefit]\n  - [Feature 3 + user benefit]";

  const ruleLines = data.enabledRules.map((rule, index) => `${index + 1}. ${rule}`).join("\n");
  const platforms = data.platforms.map((key) => platformProfiles[key].label).join(" + ") || "[Platform(s)]";
  const disclosure = data.promo ? "\nDisclosure: Treat this as promotional content where platform rules require it." : "";

  return `You are an expert Organic Social Media Growth Strategist and Copywriter with 10+ years of experience marketing SaaS products and consumer apps. You specialize in platform-native, human-first content that builds genuine engagement, not vanity metrics.

---

APP CONTEXT
Name: ${appName}
Description: ${data.description || "[1-2 sentences. What it does, who it is for, and the core problem it solves.]"}

Key Features/Benefits:
${featureLines}

---

TARGET AUDIENCE
${data.audience || "[Be specific. Include frustrations, what they value, what signals resonate, and what they are skeptical about.]"}

---

SOURCE CONTEXT
Links:
${formatContextLinks(data.contextLinks)}

Notes:
${data.linkContext || "[Paste or fetch product page, docs, changelog, review, or competitor notes.]"}

---

BRAND VOICE
${data.voice || "[Direct, warm, and slightly witty. Never corporate. Never hype. Sounds like a real person who uses the product daily.]"}

---

NON-NEGOTIABLE CONTENT RULES
${ruleLines || "1. Write like a human, not a marketer."}
${disclosure}

---

OUTPUT REQUEST
Platform(s): ${platforms}
Content goal: ${data.goal || "[Content goal]"}
Angle/hook: ${data.angle || "[Optional angle or story]"}
Format requirements: ${data.format || "[Optional platform-specific format requirements]"}
Soft CTA: ${data.cta}

For each piece of content, also provide:
- Why this hook works for this platform
- One A/B variant headline or opening line to test
- Best time/day to post, using general best practice`;
}

function renderBrief(data) {
  briefGrid.innerHTML = "";

  data.platforms.forEach((key) => {
    const profile = platformProfiles[key];
    const generated = data.generatedBriefs?.[key] || {};
    const card = document.createElement("article");
    card.className = "brief-card";

    card.innerHTML = `
      <h3>${profile.label}</h3>
      <dl>
        <div>
          <dt>Native Shape</dt>
          <dd>${escapeHTML(generated.format || profile.format)}</dd>
        </div>
        <div>
          <dt>Hook Logic</dt>
          <dd>${escapeHTML(generated.hookWhy || profile.hookWhy)}</dd>
        </div>
        <div>
          <dt>A/B Opener</dt>
          <dd>${escapeHTML(generated.abVariant || buildABVariant(data, key))}</dd>
        </div>
        <div>
          <dt>Best Time</dt>
          <dd>${escapeHTML(generated.bestTime || profile.bestTime)}</dd>
        </div>
      </dl>
    `;
    briefGrid.appendChild(card);
  });
}

function renderDrafts(data) {
  draftStack.innerHTML = "";

  data.platforms.forEach((key) => {
    const profile = platformProfiles[key];
    const draftText = data.generatedDrafts?.[key] || profile.draft(data);
    const article = document.createElement("article");
    article.className = "draft-card";

    const title = document.createElement("h3");
    title.textContent = `${profile.label} draft starter`;

    const pre = document.createElement("pre");
    pre.textContent = draftText;

    article.append(title, pre);
    draftStack.appendChild(article);
  });
}

async function fetchContextLinks() {
  syncStateFromForm();
  const urls = parseUrls(state.contextLinks);

  if (!urls.length) {
    showToast("Add at least one context link");
    return;
  }

  setLlmStatus("Fetching links");
  const notes = [];

  for (const url of urls.slice(0, 6)) {
    notes.push(await fetchReadableContext(url));
  }

  state.linkContext = notes.join("\n\n");
  linkContext.value = state.linkContext;
  setLlmStatus("Links fetched");
  saveState();
  showToast("Link notes updated");
}

async function fetchReadableContext(url) {
  try {
    const response = await fetch(url, { mode: "cors" });
    if (!response.ok) {
      return `[${url}]\nUnable to fetch: HTTP ${response.status}`;
    }

    const contentType = response.headers.get("content-type") || "";
    const text = await response.text();

    if (contentType.includes("text/html")) {
      return `[${url}]\n${extractReadableHtml(text)}`;
    }

    return `[${url}]\n${shorten(cleanWhitespace(text), 1600)}`;
  } catch {
    return `[${url}]\nUnable to fetch in browser. Paste notes manually or use a CORS-enabled/local proxy.`;
  }
}

function extractReadableHtml(html) {
  const doc = new DOMParser().parseFromString(html, "text/html");
  const title = cleanWhitespace(doc.querySelector("title")?.textContent || "");
  const description = cleanWhitespace(doc.querySelector('meta[name="description"]')?.getAttribute("content") || "");
  const headings = [...doc.querySelectorAll("h1, h2")]
    .map((node) => cleanWhitespace(node.textContent || ""))
    .filter(Boolean)
    .slice(0, 8)
    .join(" | ");
  const paragraphs = [...doc.querySelectorAll("p, li")]
    .map((node) => cleanWhitespace(node.textContent || ""))
    .filter((text) => text.length > 35)
    .slice(0, 12)
    .join("\n");

  return shorten(`Title: ${title}\nDescription: ${description}\nHeadings: ${headings}\nNotes:\n${paragraphs}`, 2200);
}

async function generateWithLLM() {
  syncStateFromForm();

  if (!state.llmEndpoint || !state.llmModel) {
    setLlmStatus("Add endpoint and model");
    showToast("Add endpoint and model");
    return;
  }

  setLlmStatus("Generating");

  try {
    const response = await callChatCompletion(true);
    const result = parseLlmJson(extractAssistantText(response));
    applyLlmResult(result);
    setLlmStatus("Generated");
    showToast("LLM content applied");
  } catch (error) {
    if (error.retryWithoutJsonMode) {
      try {
        const response = await callChatCompletion(false);
        const result = parseLlmJson(extractAssistantText(response));
        applyLlmResult(result);
        setLlmStatus("Generated");
        showToast("LLM content applied");
        return;
      } catch (retryError) {
        setLlmStatus(retryError.message || "LLM failed");
        showToast("LLM failed");
        return;
      }
    }

    setLlmStatus(error.message || "LLM failed");
    showToast("LLM failed");
  }
}

async function callChatCompletion(useJsonMode) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 60000);
  const apiKey = sessionStorage.getItem(apiKeyStorageKey) || "";
  const headers = { "Content-Type": "application/json" };

  if (apiKey) {
    headers.Authorization = `Bearer ${apiKey}`;
  }

  const body = {
    model: state.llmModel,
    messages: buildLlmMessages(state),
    temperature: clamp(Number(state.llmTemperature), 0, 1.5)
  };

  if (useJsonMode) {
    body.response_format = { type: "json_object" };
  }

  try {
    const response = await fetch(state.llmEndpoint, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
      signal: controller.signal
    });
    const text = await response.text();

    if (!response.ok) {
      if (useJsonMode && response.status >= 400 && response.status < 500) {
        const error = new Error("Retrying without JSON mode");
        error.retryWithoutJsonMode = true;
        throw error;
      }

      throw new Error(`LLM error ${response.status}`);
    }

    return JSON.parse(text);
  } catch (error) {
    if (error.retryWithoutJsonMode) {
      throw error;
    }

    if (error.name === "AbortError") {
      throw new Error("LLM timed out");
    }

    throw new Error(error.message || "Endpoint blocked or offline");
  } finally {
    clearTimeout(timeoutId);
  }
}

function buildLlmMessages(data) {
  const platforms = data.platforms.map((key) => platformProfiles[key].label).join(", ");
  return [
    {
      role: "system",
      content: "You are an expert organic social media strategist. Return only valid JSON. No markdown. No code fences."
    },
    {
      role: "user",
      content: `Create platform-native social content from this app brief and source context.

Return JSON with this shape:
{
  "appName": "string",
  "description": "string",
  "features": [{"feature": "string", "benefit": "string"}],
  "audience": "string",
  "voice": "string",
  "goal": "string",
  "angle": "string",
  "format": "string",
  "briefs": {
    "linkedin": {"format": "string", "hookWhy": "string", "abVariant": "string", "bestTime": "string"}
  },
  "drafts": {"linkedin": "string"},
  "publishText": "string"
}

Use these selected platform keys exactly where relevant: ${data.platforms.join(", ")}.
Selected platform labels: ${platforms}.

APP NAME
${data.appName || "[unknown]"}

DESCRIPTION
${data.description || "[unknown]"}

FEATURES
${data.features.map((item) => `- ${item.feature}: ${item.benefit}`).join("\n") || "[none]"}

AUDIENCE
${data.audience || "[unknown]"}

VOICE
${data.voice || "[unknown]"}

GOAL
${data.goal || "[unknown]"}

ANGLE
${data.angle || "[unknown]"}

FORMAT
${data.format || "[unknown]"}

CONTENT RULES
${data.enabledRules.map((rule) => `- ${rule}`).join("\n")}

CONTEXT LINKS
${formatContextLinks(data.contextLinks)}

LINK NOTES
${data.linkContext || "[none]"}`
    }
  ];
}

function extractAssistantText(payload) {
  if (payload.choices?.[0]?.message?.content) {
    return payload.choices[0].message.content;
  }

  if (payload.output_text) {
    return payload.output_text;
  }

  if (Array.isArray(payload.output)) {
    return payload.output
      .flatMap((item) => item.content || [])
      .map((item) => item.text || "")
      .join("\n");
  }

  return JSON.stringify(payload);
}

function parseLlmJson(text) {
  const cleaned = String(text || "")
    .trim()
    .replace(/^```(?:json)?/i, "")
    .replace(/```$/i, "")
    .trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");

  if (start === -1 || end === -1 || end <= start) {
    throw new Error("LLM returned no JSON");
  }

  return JSON.parse(cleaned.slice(start, end + 1));
}

function applyLlmResult(result) {
  state.appName = safeString(result.appName) || state.appName;
  state.description = safeString(result.description) || state.description;
  state.audience = safeString(result.audience) || state.audience;
  state.voice = safeString(result.voice) || state.voice;
  state.goal = safeString(result.goal) || state.goal;
  state.angle = safeString(result.angle) || state.angle;
  state.format = safeString(result.format) || state.format;

  if (Array.isArray(result.features) && result.features.length) {
    state.features = result.features
      .map((item) => ({
        feature: safeString(item.feature),
        benefit: safeString(item.benefit)
      }))
      .filter((item) => item.feature && item.benefit)
      .slice(0, 6);
  }

  state.generatedBriefs = normalizePlatformMap(result.briefs, normalizeBrief);
  state.generatedDrafts = normalizePlatformMap(result.drafts, safeString);

  if (safeString(result.publishText)) {
    state.publishText = safeString(result.publishText);
    state.publishTextEdited = false;
  } else {
    state.publishText = buildPublishText(state);
    state.publishTextEdited = false;
  }

  applyState(state);
  renderFeatures();
  generate();
  saveState();
}

function normalizePlatformMap(value, normalizer) {
  const output = {};
  if (!value || typeof value !== "object") {
    return output;
  }

  Object.keys(platformProfiles).forEach((key) => {
    const normalized = normalizer(value[key]);
    if (normalized && (typeof normalized !== "object" || Object.keys(normalized).length)) {
      output[key] = normalized;
    }
  });

  return output;
}

function normalizeBrief(value) {
  if (!value || typeof value !== "object") {
    return null;
  }

  return {
    format: safeString(value.format),
    hookWhy: safeString(value.hookWhy),
    abVariant: safeString(value.abVariant),
    bestTime: safeString(value.bestTime)
  };
}

function setLlmStatus(message) {
  state.llmStatus = message;
  llmStatus.textContent = message;
  saveState();
}

function renderPublish(data) {
  publishPlatform.value = data.publishPlatform || emptyState.publishPlatform;
  publishAction.value = data.publishAction || emptyState.publishAction;
  targetUrl.value = data.targetUrl || "";
  targetContext.value = data.targetContext || "";
  publishText.value = data.publishText || buildPublishText(data);
  webhookUrl.value = data.webhookUrl || "";
  webhookStatus.textContent = data.webhookStatus || emptyState.webhookStatus;
  renderQueue(data);
}

function updatePublishControls(rebuildText) {
  state.publishPlatform = publishPlatform.value;
  state.publishAction = publishAction.value;
  state.targetUrl = targetUrl.value.trim();
  state.targetContext = targetContext.value.trim();
  state.webhookUrl = webhookUrl.value.trim();

  if (rebuildText) {
    state.publishText = buildPublishText(state);
    state.publishTextEdited = false;
    publishText.value = state.publishText;
  }

  saveState();
}

function refreshPublishText() {
  updatePublishControls(false);
  state.publishText = buildPublishText(state);
  state.publishTextEdited = false;
  publishText.value = state.publishText;
  saveState();
  showToast("Ready copy refreshed");
}

function buildPublishText(data) {
  const platform = data.publishPlatform || data.platforms[0] || "linkedin";
  const action = data.publishAction || "post";

  if (action === "comment") {
    return buildCommentDraft(data, platform);
  }

  if (action === "page-update") {
    return buildPageUpdateDraft(data, platform);
  }

  if (data.generatedDrafts?.[platform]) {
    return data.generatedDrafts[platform];
  }

  return platformProfiles[platform].draft(data);
}

function buildCommentDraft(data, platform) {
  const app = data.appName || "this app";
  const context = data.targetContext ? `\n\nThe part I would add based on this context: ${shorten(data.targetContext, 180)}` : "";
  const platformClose = {
    reddit: "Curious if others have seen the same thing.",
    linkedin: "Curious how other small teams are handling this.",
    reel: "Worth turning this into a quick before/after example.",
    tiktok: "This is the kind of thing I would test with a real workflow clip.",
    x: "Feels like the constraint matters more than the posting volume.",
    threads: "I keep seeing this with small teams too."
  };

  return `This is the part that usually gets missed: the issue is not just writing the post, it is translating the same idea for the room it lands in.${context}

That is why ${app} starts with audience tension, platform norms, and 2-3 useful benefits before any draft gets written.

${platformClose[platform] || data.cta}`;
}

function buildPageUpdateDraft(data, platform) {
  const app = data.appName || "Product update";
  const mainBenefit = data.features[0] ? `${data.features[0].feature}: ${data.features[0].benefit}` : data.goal || "A clearer way to turn product context into useful content.";
  const platformLine = {
    reddit: "Plain-language version for communities that care about specifics:",
    linkedin: "Work-focused version for teams comparing process improvements:",
    reel: "Visual version for a short demo or walkthrough:",
    tiktok: "Fast version for a candid workflow clip:",
    x: "Short version for a thread or launch note:",
    threads: "Conversational version for a quick product update:"
  };

  return `${app} update

${platformLine[platform] || "Platform-native version:"}

${mainBenefit}

Built for ${data.audience ? shorten(data.audience, 160) : "teams that want social content to sound useful instead of pasted everywhere"}.

${data.cta}`;
}

function copyPublishText() {
  updatePublishControls(false);
  copyText(state.publishText || publishText.value).then(() => {
    showToast("Ready copy copied");
  });
}

function openTargetPage() {
  updatePublishControls(false);
  const url = normalizedUrl(state.targetUrl) || platformDestinations[state.publishPlatform].home;
  openBrowserUrl(url);
}

function openComposePage() {
  updatePublishControls(false);
  const text = state.publishText || publishText.value;
  copyText(text).catch(() => undefined);
  openBrowserUrl(buildComposeUrl(state.publishPlatform, state.publishAction, text, state.targetUrl));
  showToast("Copied and opened browser");
}

function buildComposeUrl(platform, action, text, target) {
  const destination = platformDestinations[platform] || platformDestinations.linkedin;
  const cleanTarget = normalizedUrl(target);

  if (platform === "x" && destination.compose) {
    const tweetId = action === "comment" ? extractTweetId(cleanTarget) : "";
    const params = new URLSearchParams({ text });
    if (tweetId) {
      params.set("in_reply_to", tweetId);
    }
    return `${destination.compose}?${params.toString()}`;
  }

  if (platform === "reddit" && action === "post") {
    const params = new URLSearchParams({
      title: firstLine(text, 280),
      text
    });
    if (cleanTarget) {
      params.set("url", cleanTarget);
    }
    return `${destination.compose}?${params.toString()}`;
  }

  if (cleanTarget && action !== "post") {
    return cleanTarget;
  }

  return destination.home;
}

async function sendWebhook() {
  updatePublishControls(false);
  const endpoint = normalizedUrl(state.webhookUrl);

  if (!endpoint) {
    showToast("Add a valid webhook endpoint");
    return;
  }

  webhookStatus.textContent = "Sending";

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(buildPublishPayload())
    });
    state.webhookStatus = response.ok ? `Sent (${response.status})` : `Failed (${response.status})`;
  } catch {
    state.webhookStatus = "Blocked or offline";
  }

  webhookStatus.textContent = state.webhookStatus;
  saveState();
  showToast(state.webhookStatus);
}

function buildPublishPayload(queueItem) {
  const item = queueItem || {
    platform: state.publishPlatform,
    action: state.publishAction,
    targetUrl: state.targetUrl,
    targetContext: state.targetContext,
    text: state.publishText || publishText.value
  };

  return {
    appName: state.appName,
    platform: platformProfiles[item.platform]?.label || item.platform,
    action: item.action,
    targetUrl: item.targetUrl,
    targetContext: item.targetContext,
    text: item.text,
    promotionalDisclosure: state.promo,
    generatedAt: new Date().toISOString()
  };
}

function addQueueItem() {
  updatePublishControls(false);
  const text = (state.publishText || publishText.value).trim();

  if (!text) {
    showToast("Add ready copy first");
    return;
  }

  state.publishQueue.unshift({
    id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    platform: state.publishPlatform,
    action: state.publishAction,
    targetUrl: state.targetUrl,
    targetContext: state.targetContext,
    text,
    createdAt: new Date().toISOString()
  });

  renderQueue(state);
  saveState();
  showToast("Added to queue");
}

function renderQueue(data) {
  publishQueue.innerHTML = "";

  if (!data.publishQueue.length) {
    const empty = document.createElement("p");
    empty.className = "queue-empty";
    empty.textContent = "No queued posts yet.";
    publishQueue.appendChild(empty);
    return;
  }

  data.publishQueue.forEach((item) => {
    const row = document.createElement("article");
    row.className = "queue-item";
    row.dataset.id = item.id;
    row.innerHTML = `
      <div class="queue-meta">
        <span class="queue-pill">${escapeHTML(platformProfiles[item.platform]?.label || item.platform)}</span>
        <span class="queue-pill">${escapeHTML(actionLabel(item.action))}</span>
      </div>
      <p class="queue-text">${escapeHTML(shorten(item.text, 360))}</p>
      <div class="queue-actions">
        <button class="ghost-btn" type="button" data-action="copy">Copy</button>
        <button class="ghost-btn" type="button" data-action="open">Open</button>
        <button class="ghost-btn" type="button" data-action="webhook">Send</button>
        <button class="ghost-btn" type="button" data-action="remove">Remove</button>
      </div>
    `;
    publishQueue.appendChild(row);
  });
}

function handleQueueClick(event) {
  const button = event.target.closest("button[data-action]");
  const row = event.target.closest(".queue-item");
  if (!button || !row) {
    return;
  }

  const item = state.publishQueue.find((entry) => entry.id === row.dataset.id);
  if (!item) {
    return;
  }

  if (button.dataset.action === "copy") {
    copyText(item.text).then(() => showToast("Queued copy copied"));
  }

  if (button.dataset.action === "open") {
    copyText(item.text).catch(() => undefined);
    openBrowserUrl(buildComposeUrl(item.platform, item.action, item.text, item.targetUrl));
  }

  if (button.dataset.action === "webhook") {
    sendQueueWebhook(item);
  }

  if (button.dataset.action === "remove") {
    state.publishQueue = state.publishQueue.filter((entry) => entry.id !== item.id);
    renderQueue(state);
    saveState();
    showToast("Removed from queue");
  }
}

async function sendQueueWebhook(item) {
  const endpoint = normalizedUrl(state.webhookUrl);
  if (!endpoint) {
    showToast("Add a valid webhook endpoint");
    return;
  }

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(buildPublishPayload(item))
    });
    showToast(response.ok ? `Sent (${response.status})` : `Failed (${response.status})`);
  } catch {
    showToast("Blocked or offline");
  }
}

function buildABVariant(data, key) {
  const name = data.appName || "the app";
  const goal = data.goal || "make content feel less forced";

  const variants = {
    reddit: `I thought posting more would fix our growth problem. It mostly made our posts worse.`,
    linkedin: `Most founders do not have a content problem. They have a context-switching problem.`,
    reel: `POV: your best social posts are already hiding in yesterday's customer calls.`,
    tiktok: `Nobody tells solo founders that "just post daily" can quietly wreck your week.`,
    x: `The fastest way to sound generic on social: paste the same post into every platform.`,
    threads: `Small-team content gets easier when you stop treating every post like a campaign.`
  };

  if (data.angle) {
    return `${variants[key]} Test against: "${shorten(data.angle, 96)}"`;
  }

  return `${variants[key]} Test against: "${name} helps teams ${shorten(goal, 86).toLowerCase()}."`;
}

function buildRedditDraft(data) {
  return `I used to think the fix was posting more often.

The actual problem was that every platform wanted a different version of the same idea. A useful LinkedIn post felt too polished for Reddit. A Reddit post had too much context for a Reel. So the team would rewrite everything from scratch, then give up halfway through the week.

${nameLine(data)} helps by turning the messy source material we already have into a platform-specific brief first: audience tension, 2-3 useful benefits, voice guardrails, and a soft CTA.

It is less "make me content" and more "do not let me sound like a marketer."

${data.cta}`;
}

function buildLinkedInDraft(data) {
  return `Most tiny teams do not run out of ideas.

They run out of clean handoffs between the work they are already doing and the content they are trying to publish.

Customer quote in Slack.
Feature win in Linear.
Founder thought in a notes app.
Three platforms asking for three different tones.

${nameLine(data)} gives that mess a shape before anyone writes: audience, tension, platform norms, benefits, and voice rules.

The useful part is not posting more.

It is making each post feel like it belongs where it lands.

${data.cta}`;
}

function buildReelDraft(data) {
  return `0-3 sec on-screen text: "Your content is not missing ideas. It is missing context."

3-12 sec: Show scattered notes, customer quotes, and product updates.
Voiceover: "This is where most small-team content actually starts."

12-28 sec: Show the same idea split into Reddit, LinkedIn, and Reel angles.
Voiceover: "The mistake is pasting one post everywhere and wondering why it feels off."

28-45 sec: Show ${data.appName || "the app"} building a platform-native brief.
Voiceover: "Start with the audience tension, pick 2-3 benefits, then write for the room you are in."

Caption: ${softCaption(data)}`;
}

function buildTikTokDraft(data) {
  return `Hook: "If you are a solo founder, daily posting might be stealing more time than it gives back."

Cut 1: Open the messy source material: notes, support wins, product updates.
Cut 2: Show what happens when one idea gets pasted into every platform.
Cut 3: Show the brief: tension, audience, benefits, voice, CTA.
Cut 4: Name the shift: write for the platform first, product second.

Close: ${data.cta}`;
}

function buildXDraft(data) {
  return `1/ The easiest way to make useful product content sound generic:

Write one post.
Paste it everywhere.

2/ Reddit wants context.
LinkedIn wants a work insight.
Reels want a visible moment.

Same idea, different room.

3/ ${nameLine(data)} starts with the brief:
- audience tension
- 2-3 benefits
- voice rules
- platform format
- soft CTA

4/ Better content does not always start with a better sentence.

Sometimes it starts with a better constraint.

${data.cta}`;
}

function buildThreadsDraft(data) {
  return `The more I work on small-team content, the more I think "post more" is usually the wrong advice.

The better move is: take one real thing that happened this week and reshape it for the room.

Reddit needs context.
LinkedIn needs a work insight.
Reels need something people can see quickly.

That is the job ${data.appName || "this app"} is built around.

${data.cta}`;
}

function nameLine(data) {
  return data.appName ? `${data.appName}` : "The app";
}

function softCaption(data) {
  const app = data.appName || "the app";
  return `${app} turns product context into platform-native content briefs. ${data.cta}`;
}

function parseUrls(value) {
  return [...new Set(String(value || "")
    .split(/\s+/)
    .map((item) => normalizedUrl(item))
    .filter(Boolean))];
}

function formatContextLinks(value) {
  const urls = parseUrls(value);
  return urls.length ? urls.map((url) => `- ${url}`).join("\n") : "[none]";
}

function cleanWhitespace(value) {
  return String(value || "").replace(/\s+/g, " ").trim();
}

function safeString(value) {
  return cleanWhitespace(value);
}

function clamp(value, min, max) {
  if (Number.isNaN(value)) {
    return min;
  }

  return Math.min(max, Math.max(min, value));
}

function shorten(text, maxLength) {
  if (text.length <= maxLength) {
    return text;
  }
  return `${text.slice(0, maxLength - 3).trim()}...`;
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#039;"
  })[character]);
}

function copyText(value) {
  const text = String(value || "");

  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
  }

  return fallbackCopy(text);
}

function fallbackCopy(text) {
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.left = "-9999px";
  document.body.appendChild(area);
  area.select();
  document.execCommand("copy");
  area.remove();
  return Promise.resolve();
}

function normalizedUrl(value) {
  const candidate = String(value || "").trim();

  if (!candidate) {
    return "";
  }

  try {
    const url = new URL(candidate);
    if (url.protocol === "http:" || url.protocol === "https:") {
      return url.href;
    }
  } catch {
    return "";
  }

  return "";
}

function openBrowserUrl(url) {
  const opened = window.open(url, "_blank", "noopener,noreferrer");
  if (!opened) {
    showToast("Allow popups for browser handoff");
  }
}

function extractTweetId(url) {
  if (!url) {
    return "";
  }

  const match = url.match(/(?:twitter\.com|x\.com)\/[^/]+\/status\/(\d+)/i);
  return match ? match[1] : "";
}

function firstLine(text, maxLength) {
  const line = String(text || "").split(/\r?\n/).find(Boolean) || "";
  return shorten(line, maxLength);
}

function actionLabel(action) {
  return {
    post: "New post",
    comment: "Comment or reply",
    "page-update": "Page update"
  }[action] || action;
}

function setActiveTab(tab) {
  activeTab = tab;
  document.querySelectorAll(".tab").forEach((button) => {
    const selected = button.dataset.tab === tab;
    button.classList.toggle("is-active", selected);
    button.setAttribute("aria-selected", String(selected));
  });

  document.querySelectorAll(".output-view").forEach((view) => {
    view.classList.toggle("is-active", view.dataset.view === tab);
  });

  const titles = {
    prompt: "Strategist prompt",
    brief: "Platform brief",
    drafts: "Draft starters",
    publish: "Publishing handoff"
  };
  outputTitle.textContent = titles[tab];
}

function copyCurrentOutput() {
  const output = getCurrentOutput();

  copyText(output).then(() => showToast("Copied to clipboard"));
}

function getCurrentOutput() {
  if (activeTab === "prompt") {
    return promptOutput.value;
  }

  if (activeTab === "brief") {
    return buildBriefMarkdown(state);
  }

  if (activeTab === "publish") {
    return buildPublishMarkdown(state);
  }

  return buildDraftMarkdown(state);
}

function buildBriefMarkdown(data) {
  return data.platforms.map((key) => {
    const profile = platformProfiles[key];
    const generated = data.generatedBriefs?.[key] || {};
    return `## ${profile.label}

Native shape: ${generated.format || profile.format}
Hook logic: ${generated.hookWhy || profile.hookWhy}
A/B opener: ${generated.abVariant || buildABVariant(data, key)}
Best time: ${generated.bestTime || profile.bestTime}`;
  }).join("\n\n");
}

function buildDraftMarkdown(data) {
  return data.platforms.map((key) => {
    const profile = platformProfiles[key];
    const draftText = data.generatedDrafts?.[key] || profile.draft(data);
    return `## ${profile.label} Draft Starter

${draftText}`;
  }).join("\n\n");
}

function buildPublishMarkdown(data) {
  const payload = buildPublishPayload();
  const queue = data.publishQueue.length
    ? data.publishQueue.map((item) => `- ${platformProfiles[item.platform]?.label || item.platform} / ${actionLabel(item.action)}: ${firstLine(item.text, 120)}`).join("\n")
    : "- No queued posts";

  return `## Publishing Handoff

Platform: ${payload.platform}
Action: ${actionLabel(payload.action)}
Target URL: ${payload.targetUrl || "None"}

${payload.text}

## Queue

${queue}`;
}

function downloadMarkdown() {
  const name = (state.appName || "social-growth-brief").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  const markdown = `# ${state.appName || "Social Growth Brief"}

${promptOutput.value}

---

${buildBriefMarkdown(state)}

---

${buildDraftMarkdown(state)}

---

${buildPublishMarkdown(state)}
`;

  const blob = new Blob([markdown], { type: "text/markdown" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${name || "social-growth-brief"}.md`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
  showToast("Markdown downloaded");
}

function saveState() {
  localStorage.setItem(storageKey, JSON.stringify(state));
}

function loadState() {
  try {
    const saved = localStorage.getItem(storageKey);
    if (!saved) {
      return structuredClone(sampleState);
    }

    return { ...structuredClone(sampleState), ...JSON.parse(saved) };
  } catch {
    return structuredClone(sampleState);
  }
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(showToast.timeoutId);
  showToast.timeoutId = setTimeout(() => {
    toast.classList.remove("is-visible");
  }, 2200);
}
