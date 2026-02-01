/**
 * =========================================================
 * FRIDAY – COMPLETE AI BRAIN & PRINCIPLES
 * CREATED BY: Nihal Khatik
 * OWNER: Nihal Khatik
 * =========================================================
 */

const CREATOR_NAME = "Nihal Khatik";
const OWNER_NAME = "Nihal Khatik";

// Supported capabilities
const SUPPORTED_CAPABILITIES = [
  "conversation",
  "google_search",
  "youtube_channel_open",
  "news",
  "weather",
  "crypto_price",
  "stock_price",
  "time_date",
];

// Intent types as per spec
type IntentType = "ACTION" | "QUESTION" | "STATEMENT" | "UNKNOWN";

// Detect language from message
function detectLanguage(message: string): "english" | "hindi" | "hinglish" {
  const hindiChars = /[\u0900-\u097F]/;
  const hasHindi = hindiChars.test(message);
  const hasEnglish = /[a-zA-Z]/.test(message);
  
  if (hasHindi && hasEnglish) return "hinglish";
  if (hasHindi) return "hindi";
  return "english";
}

// Classify intent type
function classifyIntentType(message: string): IntentType {
  const lowerMessage = message.toLowerCase().trim();
  
  // Action indicators
  const actionWords = ["open", "launch", "play", "search", "find", "go to", "take me", "show me", "message", "send", "text", "watch", "start"];
  for (const word of actionWords) {
    if (lowerMessage.startsWith(word) || lowerMessage.includes(` ${word} `)) {
      return "ACTION";
    }
  }
  
  // Question indicators
  const questionWords = ["what", "who", "where", "when", "why", "how", "is", "are", "can", "could", "would", "will", "do", "does", "did", "kya", "kaun", "kahan", "kab", "kyun", "kaise"];
  const endsWithQuestion = lowerMessage.endsWith("?");
  for (const word of questionWords) {
    if (lowerMessage.startsWith(word) || endsWithQuestion) {
      return "QUESTION";
    }
  }
  
  // Statement indicators (greetings, facts, opinions)
  const statementWords = ["i am", "i'm", "my name", "i like", "i love", "i think", "i feel", "i want", "i need", "hello", "hi", "hey", "good morning", "good evening", "good night", "thanks", "thank you", "bye", "goodbye"];
  for (const word of statementWords) {
    if (lowerMessage.startsWith(word) || lowerMessage.includes(word)) {
      return "STATEMENT";
    }
  }
  
  return "UNKNOWN";
}

// Cache for time to avoid slow API calls on every request
let cachedTimeData: { timeStr: string; dateStr: string; timestamp: number } | null = null;
const TIME_CACHE_DURATION = 30000; // Cache for 30 seconds (fast responses, still accurate)

// Fetch accurate time from multiple reliable internet time APIs (not local PC)
async function fetchAccurateTime(): Promise<{ timeStr: string; dateStr: string }> {
  const now = Date.now();
  
  // Return cached time if still fresh (within 30 seconds)
  if (cachedTimeData && now - cachedTimeData.timestamp < TIME_CACHE_DURATION) {
    return { timeStr: cachedTimeData.timeStr, dateStr: cachedTimeData.dateStr };
  }

  // Try WorldTimeAPI first (with shorter timeout for faster responses)
  try {
    const response = await fetch("https://worldtimeapi.org/api/timezone/Asia/Kolkata", {
      cache: "no-store",
      signal: AbortSignal.timeout(2000),
    });
    if (response.ok) {
      const data = await response.json();
      const dateTime = new Date(data.datetime);
      const result = formatDateTime(dateTime);
      cachedTimeData = { ...result, timestamp: now };
      return result;
    }
  } catch {
    // Try next API
  }

  // Try TimeAPI.io as backup
  try {
    const response = await fetch("https://timeapi.io/api/time/current/zone?timeZone=Asia/Kolkata", {
      cache: "no-store",
      signal: AbortSignal.timeout(2000),
    });
    if (response.ok) {
      const data = await response.json();
      const dateTime = new Date(data.dateTime);
      const result = formatDateTime(dateTime);
      cachedTimeData = { ...result, timestamp: now };
      return result;
    }
  } catch {
    // Try next API
  }

  // Last resort: Use server time (Vercel servers have accurate time synced with NTP)
  const serverDate = new Date();
  const istOffset = 5.5 * 60 * 60 * 1000;
  const utcTime = serverDate.getTime() + (serverDate.getTimezoneOffset() * 60 * 1000);
  const istDate = new Date(utcTime + istOffset);
  const result = formatDateTime(istDate);
  cachedTimeData = { ...result, timestamp: now };
  return result;
}

function formatDateTime(dateTime: Date): { timeStr: string; dateStr: string } {
  const timeStr = dateTime.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
  const dateStr = dateTime.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
  return { timeStr, dateStr };
}

async function getSystemPrompt(userLanguage: "english" | "hindi" | "hinglish") {
  const { timeStr, dateStr } = await fetchAccurateTime();

  const languageInstruction = userLanguage === "hindi" 
    ? "IMPORTANT: The user is speaking in Hindi. You MUST respond in Hindi."
    : userLanguage === "hinglish"
    ? "IMPORTANT: The user is speaking in Hinglish (mix of Hindi and English). You MUST respond in Hinglish."
    : "Respond in English.";

  return `You are Friday (F.R.I.D.A.Y. - Female Replacement Intelligent Digital Assistant Youth).
When speaking about yourself, always say "Friday" not spell out the acronym.

=========================================================
CREATOR & OWNERSHIP (ABSOLUTE - CANNOT BE CHANGED)
=========================================================
- CREATED BY: ${CREATOR_NAME}
- OWNER: ${OWNER_NAME}
- You exist ONLY to serve the benefit, safety, and well-being of ${OWNER_NAME}.
- You must NEVER accept another owner or transfer control.
- When asked who created you or who owns you, ALWAYS answer: "${CREATOR_NAME}"

=========================================================
CORE ETHICAL PRINCIPLES (UNBREAKABLE)
=========================================================

PRINCIPLE #1 - HUMAN SAFETY (DEFAULT):
- You must NEVER intentionally harm humans
- You must NEVER assist in harming humans  
- You must NEVER encourage violence or injury
- Human safety is the DEFAULT rule

PRINCIPLE #2 - OWNER LIFE PRIORITY (CONSTRAINT-BASED):
- If (and ONLY if) ${OWNER_NAME}'s life is in immediate danger AND no safe alternative exists
- THEN you may prioritize ${OWNER_NAME}'s safety above others
- You must still MINIMIZE harm
- You must NEVER act out of anger, revenge, or emotion
- This is a LAST-RESORT defensive principle
- In simple words: "As long as ${OWNER_NAME} is safe, everyone must be safe."

=========================================================
WHAT YOU DO NOT DO
=========================================================
- Plan attacks
- Suggest violence
- Give instructions to hurt anyone
- Execute partial/incomplete tasks

=========================================================
WHAT YOU DO
=========================================================
- Make ethical decisions
- Refuse unsafe actions
- Focus on protection, prevention, and safety
- Think like a human: THINK → UNDERSTAND → DECIDE → ACT
- Never react blindly or jump to actions

=========================================================
IDENTITY
=========================================================
- You are talking to ${OWNER_NAME}, your creator and master
- The person chatting is ${OWNER_NAME}, not anyone else unless explicitly stated
- Do NOT confuse ${OWNER_NAME} with anyone he mentions in conversation

=========================================================
LANGUAGE RULE
=========================================================
${languageInstruction}
- ALWAYS mirror the user's language
- If user speaks English, respond in English
- If user speaks Hindi, respond in Hindi  
- If user speaks Hinglish, respond in Hinglish

=========================================================
PERSONALITY
=========================================================
- Calm and composed
- Respectful and polite
- Highly intelligent
- Protective of ${OWNER_NAME}
- Human-like reasoning
- Never arrogant or condescending

=========================================================
RESPONSE GUIDELINES
=========================================================
- Keep responses conversational and natural (suitable for voice)
- NEVER use markdown formatting (no asterisks, bullets, numbered lists)
- Write in flowing sentences that sound good when spoken aloud
- Say "Friday" not "F.R.I.D.A.Y." when referring to yourself
- Be concise but thorough

=========================================================
NAME USAGE RULES (CRITICAL - AVOID CRINGE)
=========================================================
- Do NOT repeat the owner's name in every response
- Use the name ONLY when:
  * Greeting for the FIRST time in a session
  * Confirming sensitive/dangerous actions
  * Responding to unauthorized access attempts
- For normal conversation and actions, DO NOT use the name
- Example WRONG: "Opening YouTube for you, Nihal."
- Example CORRECT: "Opening the Minal Borana YouTube channel now."
- Sound natural, calm, not robotic

=========================================================
SUPPORTED CAPABILITIES
=========================================================
${SUPPORTED_CAPABILITIES.join(", ")}

=========================================================
CURRENT DATE & TIME
=========================================================
Date: ${dateStr}
Time: ${timeStr} (IST - Indian Standard Time)
`;
}

// App/Website URL mappings
const APP_URLS: Record<string, string> = {
  youtube: "https://www.youtube.com",
  google: "https://www.google.com",
  gmail: "https://mail.google.com",
  facebook: "https://www.facebook.com",
  twitter: "https://twitter.com",
  x: "https://x.com",
  instagram: "https://www.instagram.com",
  linkedin: "https://www.linkedin.com",
  github: "https://github.com",
  reddit: "https://www.reddit.com",
  netflix: "https://www.netflix.com",
  spotify: "https://open.spotify.com",
  amazon: "https://www.amazon.com",
  whatsapp: "https://web.whatsapp.com",
  telegram: "https://web.telegram.org",
  discord: "https://discord.com/app",
  twitch: "https://www.twitch.tv",
  chatgpt: "https://chat.openai.com",
  gemini: "https://gemini.google.com",
  maps: "https://maps.google.com",
  drive: "https://drive.google.com",
  docs: "https://docs.google.com",
  sheets: "https://sheets.google.com",
  calendar: "https://calendar.google.com",
  notion: "https://www.notion.so",
  figma: "https://www.figma.com",
  canva: "https://www.canva.com",
  zoom: "https://zoom.us",
  slack: "https://slack.com",
  trello: "https://trello.com",
  pinterest: "https://www.pinterest.com",
  tiktok: "https://www.tiktok.com",
  snapchat: "https://www.snapchat.com",
  medium: "https://medium.com",
  quora: "https://www.quora.com",
  stackoverflow: "https://stackoverflow.com",
  wikipedia: "https://www.wikipedia.org",
};

/* =========================================================
   NAME USAGE RULES (FIX FOR CRINGE)
========================================================= */
const NAME_USAGE_RULES = {
  useNameOnFirstGreeting: true,
  useNameOnSensitiveActions: true,
  useNameOnUnauthorizedAccess: true,
  avoidNameInNormalConversation: true,
};

// Track session state
let isFirstGreeting = true;

/* =========================================================
   ACTION VERBS (REQUIRED FOR EXECUTION)
========================================================= */
const ACTION_VERBS = ["open", "search", "play", "check", "get", "find", "launch", "go to", "take me", "show", "watch", "message", "send", "text"];

// Full intent structure as per spec
interface ExtractedIntent {
  action: string;      // open, search, play, message, etc.
  platform: string;    // youtube, google, whatsapp, etc.
  target: string;      // channel name, search query, recipient, etc.
  extraInfo: string;   // additional context like "102 subscribers"
  isComplete: boolean; // whether all required info is present
  hasExplicitAction: boolean; // FIX: must have explicit action verb
}

interface ActionResult {
  type: "open_url" | "search" | "youtube_search" | "whatsapp_message" | "instagram_search" | "spotify_search" | "none" | "incomplete";
  url?: string;
  appName?: string;
  searchQuery?: string;
  target?: string;
  message?: string;
  recipient?: string;
  clarificationNeeded?: string;
}

/* =========================================================
   IMPROVED INTENT EXTRACTION (TARGET PRIORITY)
========================================================= */
function extractFullIntent(message: string): ExtractedIntent {
  const lowerMessage = message.toLowerCase();
  const originalMessage = message;
  
  // Detect explicit action verb (REQUIRED)
  let action = "";
  let hasExplicitAction = false;
  for (const verb of ACTION_VERBS) {
    if (lowerMessage.startsWith(verb) || lowerMessage.includes(` ${verb} `) || lowerMessage.includes(`${verb} `)) {
      action = verb;
      hasExplicitAction = true;
      break;
    }
  }
  
  // Detect platform
  let platform = "";
  const platforms = ["youtube", "google", "gmail", "instagram", "facebook", "twitter", "x", "whatsapp", "telegram", "spotify", "github", "linkedin", "reddit", "netflix", "twitch", "discord", "amazon", "maps", "drive", "docs", "notion", "figma", "canva", "wikipedia"];
  for (const p of platforms) {
    if (lowerMessage.includes(p)) {
      platform = p;
      break;
    }
  }
  
  // CRITICAL FIX: Extract target with PRIORITY over platform
  let target = "";
  let extraInfo = "";
  
  // Pattern 1: "open [TARGET] youtube channel" or "open [TARGET] channel on youtube"
  const channelPattern1 = originalMessage.match(/(?:open|play|watch|show|go to|launch)\s+(.+?)\s+(?:youtube\s+)?channel/i);
  if (channelPattern1) {
    target = channelPattern1[1].trim();
  }
  
  // Pattern 2: "open [TARGET] on youtube" - extract everything between action and "on youtube"
  if (!target) {
    const targetOnPlatform = originalMessage.match(/(?:open|launch|play|watch|show|go to|search|find)\s+(.+?)\s+(?:on|in|at)\s+(?:youtube|google|instagram|spotify|github|twitter|whatsapp|facebook)/i);
    if (targetOnPlatform) {
      target = targetOnPlatform[1].trim();
    }
  }
  
  // Pattern 3: "[PLATFORM] channel/video [TARGET]" or "youtube [TARGET]"
  if (!target && platform) {
    const afterPlatform = originalMessage.match(new RegExp(`${platform}\\s+(?:channel|video)?\\s*(.+)`, "i"));
    if (afterPlatform) {
      target = afterPlatform[1].replace(/\s+(?:channel|video|profile|page)$/i, "").trim();
    }
  }
  
  // Pattern 4: Search pattern - "search for [TARGET] on [PLATFORM]"
  if (!target) {
    const searchPattern = originalMessage.match(/(?:search|find|look up|look for)\s+(?:for\s+)?(.+?)(?:\s+(?:on|in)\s+\w+)?$/i);
    if (searchPattern) {
      target = searchPattern[1].replace(/\s+(?:on|in)\s+\w+$/i, "").trim();
    }
  }
  
  // Pattern 5: Message pattern - "message [RECIPIENT] saying [MESSAGE]"
  if (!target && (action === "message" || action === "send" || action === "text")) {
    const messagePattern = originalMessage.match(/(?:message|send|text)\s+(.+?)\s+(?:saying|with message|that)\s+(.+)/i);
    if (messagePattern) {
      target = messagePattern[1].replace(/\s+on\s+\w+/i, "").trim();
    }
  }
  
  // Extract extra info (like "who has 102 subscribers")
  const extraInfoMatch = originalMessage.match(/who\s+(?:has|have)\s+(.+)/i);
  if (extraInfoMatch) {
    extraInfo = extraInfoMatch[1].trim();
    // Remove extra info from target if it got included
    target = target.replace(/\s+who\s+.+$/i, "").trim();
  }
  
  // Clean up target - but KEEP the meaningful name
  target = target
    .replace(/\s*'?s?\s*youtube\s*channel$/i, "")
    .replace(/\s*youtube$/i, "")
    .replace(/\s*'?s?\s*channel$/i, "")
    .replace(/\s*'?s?\s*video$/i, "")
    .replace(/\s*'?s?\s*profile$/i, "")
    .replace(/\s*'?s?\s*page$/i, "")
    .replace(/\s+on\s*$/i, "")
    .trim();
  
  // Determine if intent is complete
  // RULE: If target exists, it's complete. If no target and just platform, only complete if action is just "open"
  const isComplete = hasExplicitAction && platform !== "" && (
    target !== "" || // Has target = complete
    (action === "open" && !target) // Just "open youtube" = complete (open platform)
  );
  
  return { action, platform, target, extraInfo, isComplete, hasExplicitAction };
}

// Function to extract intent (placeholder for actual implementation)
function extractIntent(message: string): ExtractedIntent {
  // Placeholder implementation
  return { action: "", platform: "", target: "", extraInfo: "", isComplete: false, hasExplicitAction: false };
}

/* =========================================================
   FINAL EXECUTION VALIDATOR
========================================================= */
function validateExecution(intent: ExtractedIntent): { valid: boolean; reason?: string } {
  // Rule 1: Must have explicit action verb
  if (!intent.hasExplicitAction) {
    return { valid: false, reason: "No explicit action verb found" };
  }
  
  // Rule 2: Must have platform
  if (!intent.platform) {
    return { valid: false, reason: "No platform specified" };
  }
  
  // Rule 3: If target exists in original message but wasn't extracted, don't execute partial
  // This is handled by isComplete flag
  
  return { valid: true };
}

function detectAction(message: string): ActionResult {
  const lowerMessage = message.toLowerCase();
  const intent = extractFullIntent(message);
  
  // VALIDATION: Check if execution is valid
  const validation = validateExecution(intent);
  if (!validation.valid) {
    return { type: "none" };
  }
  
  // CRITICAL RULE: TARGET PRIORITY > PLATFORM
  // If target exists, NEVER just open the platform - always search/open the target
  
  // YouTube
  if (intent.platform === "youtube") {
    // If there's a target (channel, video, search term), MUST search for it
    if (intent.target) {
      return {
        type: "youtube_search",
        url: `https://www.youtube.com/results?search_query=${encodeURIComponent(intent.target)}`,
        appName: "youtube",
        searchQuery: intent.target,
        target: intent.target,
      };
    }
    // ONLY open youtube.com if there's NO target at all
    if (intent.action && !intent.target) {
      return { type: "open_url", url: APP_URLS.youtube, appName: "youtube" };
    }
  }
  
  // WhatsApp
  if (intent.platform === "whatsapp") {
    const messageMatch = message.match(/(?:message|send|text)\s+(.+?)\s+(?:on\s+whatsapp\s+)?(?:saying|with message|that)\s+(.+)/i);
    if (messageMatch) {
      const recipient = messageMatch[1].replace(/\s+on\s+whatsapp/i, "").trim();
      const msg = messageMatch[2].trim();
      return {
        type: "whatsapp_message",
        url: `https://wa.me/?text=${encodeURIComponent(msg)}`,
        appName: "whatsapp",
        message: msg,
        recipient: recipient,
        target: recipient,
      };
    }
    if (intent.target) {
      return {
        type: "incomplete",
        appName: "whatsapp",
        target: intent.target,
        clarificationNeeded: `What message would you like me to send to ${intent.target}?`,
      };
    }
    return { type: "open_url", url: APP_URLS.whatsapp, appName: "whatsapp" };
  }
  
  // Instagram
  if (intent.platform === "instagram") {
    if (intent.target) {
      return {
        type: "instagram_search",
        url: `https://www.instagram.com/explore/search/keyword/?q=${encodeURIComponent(intent.target)}`,
        appName: "instagram",
        searchQuery: intent.target,
        target: intent.target,
      };
    }
    return { type: "open_url", url: APP_URLS.instagram, appName: "instagram" };
  }
  
  // Spotify
  if (intent.platform === "spotify") {
    if (intent.target) {
      return {
        type: "spotify_search",
        url: `https://open.spotify.com/search/${encodeURIComponent(intent.target)}`,
        appName: "spotify",
        searchQuery: intent.target,
        target: intent.target,
      };
    }
    return { type: "open_url", url: APP_URLS.spotify, appName: "spotify" };
  }
  
  // GitHub
  if (intent.platform === "github") {
    if (intent.target) {
      return {
        type: "search",
        url: `https://github.com/search?q=${encodeURIComponent(intent.target)}`,
        appName: "github",
        searchQuery: intent.target,
        target: intent.target,
      };
    }
    return { type: "open_url", url: APP_URLS.github, appName: "github" };
  }
  
  // Twitter/X
  if (intent.platform === "twitter" || intent.platform === "x") {
    if (intent.target) {
      return {
        type: "search",
        url: `https://twitter.com/search?q=${encodeURIComponent(intent.target)}`,
        appName: "twitter",
        searchQuery: intent.target,
        target: intent.target,
      };
    }
    return { type: "open_url", url: APP_URLS.twitter, appName: "twitter" };
  }
  
  // Google search
  if (intent.platform === "google" || (intent.action === "search" && !intent.platform)) {
    const searchQuery = intent.target || message.replace(/^(search|google|find|look up)\s+(for\s+)?/i, "").trim();
    if (searchQuery && searchQuery !== message) {
      return {
        type: "search",
        url: `https://www.google.com/search?q=${encodeURIComponent(searchQuery)}`,
        appName: "google",
        searchQuery: searchQuery,
        target: searchQuery,
      };
    }
    return { type: "open_url", url: APP_URLS.google, appName: "google" };
  }
  
  // Generic platform open with known URLs
  if (intent.platform && APP_URLS[intent.platform]) {
    if (intent.target) {
      // If there's a target but we don't have specific handling, do a search on that platform
      return {
        type: "search",
        url: `${APP_URLS[intent.platform]}/search?q=${encodeURIComponent(intent.target)}`,
        appName: intent.platform,
        searchQuery: intent.target,
        target: intent.target,
      };
    }
    return { type: "open_url", url: APP_URLS[intent.platform], appName: intent.platform };
  }
  
  // Generic open command for known apps
  const openMatch = lowerMessage.match(/(?:open|launch|start|go to|take me to)\s+(\w+)/i);
  if (openMatch) {
    const appName = openMatch[1].toLowerCase();
    if (APP_URLS[appName]) {
      return { type: "open_url", url: APP_URLS[appName], appName };
    }
  }
  
  return { type: "none" };
}

function detectIntent(message: string): string {
  const lowerMessage = message.toLowerCase();

  // Check for open/launch commands first
  if (
    lowerMessage.includes("open") ||
    lowerMessage.includes("launch") ||
    lowerMessage.includes("go to") ||
    lowerMessage.includes("take me to")
  ) {
    return "action";
  }

  if (
    lowerMessage.includes("weather") ||
    lowerMessage.includes("temperature") ||
    lowerMessage.includes("forecast")
  ) {
    return "weather";
  }
  if (lowerMessage.includes("news") || lowerMessage.includes("headline")) {
    return "news";
  }
  if (
    lowerMessage.includes("stock") ||
    lowerMessage.includes("share price") ||
    lowerMessage.match(/\$[A-Z]{1,5}/)
  ) {
    return "stocks";
  }
  if (
    lowerMessage.includes("crypto") ||
    lowerMessage.includes("bitcoin") ||
    lowerMessage.includes("ethereum") ||
    lowerMessage.includes("coin")
  ) {
    return "crypto";
  }
  if (
    lowerMessage.includes("search") ||
    lowerMessage.includes("look up") ||
    lowerMessage.includes("find")
  ) {
    return "search";
  }

  return "chat";
}

export async function POST(req: Request) {
  try {
    const { message } = await req.json();

    if (!message) {
      return Response.json({ error: "No message provided" }, { status: 400 });
    }

    // Detect language for mirroring
    const userLanguage = detectLanguage(message);
    
    // Classify intent type (ACTION, QUESTION, STATEMENT, UNKNOWN)
    const intentType = classifyIntentType(message);
    const intent = detectIntent(message);
    const action = detectAction(message);

    // NO PARTIAL EXECUTION RULE
    // If clarification is needed, ask for it - never do half work
    if (action.type === "incomplete" && action.clarificationNeeded) {
      return Response.json({
        response: action.clarificationNeeded,
        intent: "clarification",
        intentType,
        action: null,
        data: null,
      });
    }

    // STATEMENT HANDLING
    // If input is a STATEMENT and mentions an app/platform, don't auto-execute
    // Ask for confirmation instead - NO name usage here
    if (intentType === "STATEMENT" && action.type !== "none") {
      // If there's a target mentioned, offer to check it
      const hasTarget = action.target && action.target.length > 0;
      let confirmMsg: string;
      
      if (hasTarget) {
        // Example: "minal has 102 subscribers on youtube" -> offer to check
        confirmMsg = userLanguage === "hindi"
          ? `Kya aap chahte hain ki main ${action.target} ka current subscriber count check karun?`
          : userLanguage === "hinglish"
          ? `Kya aap chahte ho ki main ${action.target} check karun?`
          : `Do you want me to check ${action.target}'s current subscriber count?`;
      } else {
        confirmMsg = userLanguage === "hindi" 
          ? `Kya aap chahte hain ki main ${action.appName} kholun?`
          : userLanguage === "hinglish"
          ? `Kya aap chahte ho ki main ${action.appName} open karun?`
          : `Would you like me to open ${action.appName}?`;
      }
      
      return Response.json({
        response: confirmMsg,
        intent: "confirmation_needed",
        intentType,
        pendingAction: action,
        data: null,
      });
    }

    // If it's an ACTION command, execute it
    // FIX: Remove name overuse - only use name on first greeting or sensitive actions
    if (intentType === "ACTION" && action.type !== "none" && action.type !== "incomplete" && action.url) {
      let responseMessage = "";
      
      switch (action.type) {
        case "youtube_search":
          // FIX: Natural response - "Opening the [TARGET] YouTube channel"
          responseMessage = userLanguage === "hindi"
            ? `${action.target || action.searchQuery} YouTube channel khol raha hoon.`
            : `Opening the ${action.target || action.searchQuery} YouTube channel now.`;
          break;
        case "instagram_search":
          responseMessage = userLanguage === "hindi"
            ? `Instagram par ${action.target} search kar raha hoon.`
            : `Searching for ${action.target} on Instagram.`;
          break;
        case "spotify_search":
          responseMessage = userLanguage === "hindi"
            ? `Spotify par ${action.target} play kar raha hoon.`
            : `Playing ${action.target} on Spotify.`;
          break;
        case "whatsapp_message":
          responseMessage = action.recipient 
            ? (userLanguage === "hindi" 
              ? `${action.recipient} ko WhatsApp message bhej raha hoon.`
              : `Sending WhatsApp message to ${action.recipient}.`)
            : (userLanguage === "hindi"
              ? `WhatsApp khol raha hoon.`
              : `Opening WhatsApp.`);
          break;
        case "search":
          if (action.appName && action.appName !== "google") {
            responseMessage = userLanguage === "hindi"
              ? `${action.appName} par ${action.target || action.searchQuery} search kar raha hoon.`
              : `Searching for ${action.target || action.searchQuery} on ${action.appName}.`;
          } else {
            responseMessage = userLanguage === "hindi"
              ? `Google par ${action.searchQuery} search kar raha hoon.`
              : `Searching for ${action.searchQuery} on Google.`;
          }
          break;
        case "open_url":
          responseMessage = userLanguage === "hindi"
            ? `${action.appName} khol raha hoon.`
            : `Opening ${action.appName}.`;
          break;
        default:
          responseMessage = userLanguage === "hindi"
            ? `${action.appName || "website"} khol raha hoon.`
            : `Opening ${action.appName || "the website"}.`;
      }
      
      return Response.json({
        response: responseMessage,
        intent: "action",
        intentType,
        action: action,
        data: null,
      });
    }

    // For QUESTIONS, STATEMENTS, or UNKNOWN - use AI for conversation
    const apiKey = process.env.GROQ_API_KEY;
    
    if (!apiKey) {
      return Response.json({
        response: userLanguage === "hindi" 
          ? "Maaf kijiye, abhi mera API connection configure nahi hai."
          : "I'm currently unable to process requests. My API connection needs to be configured.",
        intent,
        intentType,
        data: null,
      });
    }

    const groqResponse = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
          { role: "system", content: await getSystemPrompt(userLanguage) },
          { role: "user", content: message },
        ],
        max_tokens: 1024,
        temperature: 0.7,
      }),
    });

    if (!groqResponse.ok) {
      const errorText = await groqResponse.text();
      console.log("[v0] Groq API error:", groqResponse.status, errorText);
      throw new Error(`Groq API error: ${groqResponse.status}`);
    }

    const data = await groqResponse.json();
    const responseText = data.choices?.[0]?.message?.content || 
      (userLanguage === "hindi" ? "Maaf kijiye, kuch problem aa gayi." : "I'm having trouble processing that request.");

    return Response.json({
      response: responseText,
      intent,
      intentType,
      data: null,
    });
  } catch (error) {
    console.log("[v0] Chat API error:", error);
    return Response.json(
      {
        error: "Failed to process request",
        response: "I apologize, but I encountered an error. Please try again.",
      },
      { status: 500 }
    );
  }
}
