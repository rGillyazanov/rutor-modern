import { parseSubscription } from "@/core/series/parse-subscription";
import { readEpisode } from "@/core/series/read-episode";
import type { Subscription } from "@/core/series/types/subscription.types";

const base = "https://rutor.info/torrent/";

async function readPage(url: string) {
  const res = await fetch(url, {
    credentials: "omit",
    referrerPolicy: "no-referrer",
    signal: AbortSignal.timeout(10000),
    cache: "no-cache",
  });
  if (!res.ok) return "";
  return (await res.text())
    .replaceAll("&amp;", "&")
    .replaceAll("&quot;", '"')
    .replaceAll("&#039;", "'")
    .replaceAll("&nbsp;", " ");
}

function later(
  current: ReturnType<typeof readEpisode>,
  next: ReturnType<typeof readEpisode>
) {
  return (
    next &&
    current.name.toLowerCase() === next.name.toLowerCase() &&
    (next.season > current.season ||
      (next.season === current.season &&
        !current.complete &&
        (next.complete || next.episode > current.episode)))
  );
}

export class EpisodeMonitor {
  private running = false;
  async check() {
    if (this.running) return;
    this.running = true;
    try {
      const stored = await chrome.storage.local.get(null);
      const subscriptions = Object.entries(stored)
        .filter(([key]) => key.startsWith("series:"))
        .map(([, value]) => parseSubscription(value))
        .filter(Boolean);
      if (!subscriptions.length) return;

      const recent: Subscription[] = [];
      for (const category of ["seriali", "nashi_seriali", "anime"]) {
        const html = await readPage("https://rutor.info/" + category).catch(
          () => ""
        );
        for (const link of html.matchAll(
          /href=["']\/torrent\/(\d{1,12})(?:\/[^"']*)?["'][^>]*>([^<]+)<\/a>/gi
        )) {
          recent.push({ id: link[1], title: link[2].trim() });
        }
      }
      for (const item of subscriptions) {
        try {
          await this.update(item, recent);
        } catch {
          // Network and notification failures leave progress untouched for the next run.
        }
      }
    } finally {
      this.running = false;
    }
  }
  private async update(item: Subscription, recent: Subscription[]) {
    const html = await readPage(base + item.latest);
    const title = html
      .match(/<title>[^<]*?::\s*([^<]+)<\/title>/i)?.[1]
      ?.trim();
    let best = item;
    for (const candidate of [{ id: item.latest, title }, ...recent]) {
      if (
        candidate.title &&
        later(readEpisode(best.title), readEpisode(candidate.title))
      )
        best = candidate;
    }
    if (best === item) return;
    const key = "series:" + item.id;
    const current = await chrome.storage.local.get(key);
    if (parseSubscription(current[key])?.title !== item.title) return;
    const { season, episode, name } = readEpisode(best.title);
    await chrome.notifications.create("episode:" + best.id, {
      type: "basic",
      iconUrl: "128.png",
      title: name,
      message:
        "Сезон " +
        season +
        (episode ? " · Серия " + episode : " · Сезон целиком"),
    });
    await chrome.storage.local.set({
      [key]: { ...item, title: best.title, latest: best.id },
    });
  }
}
