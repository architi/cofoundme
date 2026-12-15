// Checks and cleans up GitHub and LinkedIn profile links.
// Only a person's profile is accepted: no repositories, issues, companies or other sites.

const GITHUB_USER = /^[A-Za-z0-9](?:[A-Za-z0-9]|-(?=[A-Za-z0-9])){0,38}$/;
const LINKEDIN_HANDLE = /^[A-Za-z0-9_%-]{3,100}$/;

// github.com/<word> pages that are not people
const GITHUB_RESERVED = new Set([
  "features", "pricing", "login", "join", "about", "explore", "marketplace",
  "settings", "topics", "collections", "sponsors", "orgs", "enterprise",
  "security", "issues", "pulls", "notifications", "new", "search", "contact",
  "apps", "trending", "readme", "site", "customer-stories", "team",
]);

const toUrl = (value) => {
  if (typeof value !== "string") return null;
  let text = value.trim();
  if (!text || text.length > 200) return null;
  if (!/^https?:\/\//i.test(text)) text = "https://" + text;
  try {
    const url = new URL(text);
    return ["http:", "https:"].includes(url.protocol) ? url : null;
  } catch {
    return null;
  }
};

// returns the GitHub username, or null if the link is not a profile link
const parseGithub = (value) => {
  const url = toUrl(value);
  if (!url) return null;
  const host = url.hostname.toLowerCase();
  if (host !== "github.com" && host !== "www.github.com") return null;
  const parts = url.pathname.split("/").filter(Boolean);
  if (parts.length !== 1) return null;
  const name = parts[0];
  if (!GITHUB_USER.test(name) || GITHUB_RESERVED.has(name.toLowerCase())) {
    return null;
  }
  return name;
};

// returns the LinkedIn handle from linkedin.com/in/<handle>, or null
const parseLinkedin = (value) => {
  const url = toUrl(value);
  if (!url) return null;
  const host = url.hostname.toLowerCase();
  if (!/^(?:(?:www|[a-z]{2,3})\.)?linkedin\.com$/.test(host)) return null;
  const parts = url.pathname.split("/").filter(Boolean);
  if (parts.length !== 2 || parts[0].toLowerCase() !== "in") return null;
  return LINKEDIN_HANDLE.test(parts[1]) ? parts[1] : null;
};

const canonicalGithub = (value) => {
  const name = parseGithub(value);
  return name ? `https://github.com/${name}` : null;
};

const canonicalLinkedin = (value) => {
  const handle = parseLinkedin(value);
  return handle ? `https://www.linkedin.com/in/${handle}` : null;
};

// true = exists, false = does not exist, null = could not check (offline, rate limit)
// Set GITHUB_TOKEN in .env to allow more checks per hour.
const githubProfileExists = async (username) => {
  if (typeof fetch !== "function") return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3000);
  try {
    const headers = {
      "User-Agent": "cofoundme",
      Accept: "application/vnd.github+json",
    };
    if (process.env.GITHUB_TOKEN) {
      headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    }
    const res = await fetch(
      `https://api.github.com/users/${encodeURIComponent(username)}`,
      { headers, signal: controller.signal },
    );
    if (res.status === 200) return true;
    if (res.status === 404) return false;
    return null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
};

module.exports = {
  parseGithub,
  parseLinkedin,
  canonicalGithub,
  canonicalLinkedin,
  githubProfileExists,
};
