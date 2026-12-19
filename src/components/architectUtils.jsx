export const LEVELS = ["Beginner", "Intermediate", "Advanced"];

const storageKey = (userId) => `eluntra-skill-levels:${userId}`;

export function readSavedLevels(userId) {
  try {
    return JSON.parse(localStorage.getItem(storageKey(userId)) || "{}") || {};
  } catch {
    return {};
  }
}

export function saveLevels(userId, skills) {
  try {
    const map = Object.fromEntries(skills.map((skill) => [skill.name, skill.level]));
    localStorage.setItem(storageKey(userId), JSON.stringify(map));
  } catch {
    // Saving levels is only a convenience. Ignore storage errors.
  }
}

export async function readFunctionError(error) {
  try {
    const body = await error.context.json();
    if (body?.error) return body.error;
  } catch {
    // Fall through to the generic message.
  }
  return error?.message || "Something went wrong. Please try again.";
}

export function highestLevel(skills) {
  if (skills.some((skill) => skill.level === "Advanced")) return "Advanced";
  if (skills.some((skill) => skill.level === "Intermediate")) return "Intermediate";
  return "Beginner";
}
