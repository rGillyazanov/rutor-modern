import { OriginalImageLoader } from "@/core/media/original-image-loader";

import { EpisodeMonitor } from "@/core/series/episode-monitor";
import { trailerCatalog } from "@/core/trailers/trailer-catalog";

chrome.runtime.onMessage.addListener(new OriginalImageLoader().handle);
chrome.runtime.onMessage.addListener(trailerCatalog.handle);
const monitor = new EpisodeMonitor();
const alarm = "rutor-series";

async function schedule() {
  if (!(await chrome.alarms.get(alarm)))
    await chrome.alarms.create(alarm, { periodInMinutes: 60 });
}
chrome.runtime.onInstalled.addListener(schedule);
chrome.runtime.onStartup.addListener(schedule);
chrome.alarms.onAlarm.addListener(({ name }) => {
  if (name === alarm) return monitor.check();
});
chrome.notifications.onClicked.addListener((id) => {
  const release = id.match(/^episode:([1-9]\d{0,11})$/)?.[1];
  if (release)
    void chrome.tabs.create({ url: "https://rutor.info/torrent/" + release });
});
