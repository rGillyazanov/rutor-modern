import { checkUpdate } from "@/core/updates/check-update";
import { releaseUrl } from "@/core/updates/release-url";
import { movieCatalog } from "@/core/movies/movie-catalog";
import { OriginalImageLoader } from "@/core/media/original-image-loader";

import { EpisodeMonitor } from "@/core/series/episode-monitor";
import { trailerCatalog } from "@/core/trailers/trailer-catalog";

chrome.runtime.onMessage.addListener(new OriginalImageLoader().handle);
chrome.runtime.onMessage.addListener(trailerCatalog.handle);
chrome.runtime.onMessage.addListener(movieCatalog);
const monitor = new EpisodeMonitor();
const alarm = "rutor-series";

async function schedule() {
  void checkUpdate();
  if (!(await chrome.alarms.get(alarm)))
    await chrome.alarms.create(alarm, { periodInMinutes: 60 });
}
chrome.runtime.onInstalled.addListener(schedule);
chrome.runtime.onStartup.addListener(schedule);
chrome.alarms.onAlarm.addListener(({ name }) => {
  if (name === alarm) return Promise.all([monitor.check(), checkUpdate()]);
});
chrome.notifications.onClicked.addListener((id) => {
  if (id.startsWith("release:")) {
    const url = releaseUrl(id.slice(8));
    if (url) void chrome.tabs.create({ url });
    return;
  }
  const release = id.match(/^episode:([1-9]\d{0,11})$/)?.[1];
  if (release)
    void chrome.tabs.create({ url: "https://rutor.info/torrent/" + release });
});
