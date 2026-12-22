import { latestRelease } from "@/core/updates/latest-release";
import { releaseUrl } from "@/core/updates/release-url";

export async function checkUpdate() {
  try {
    const { releaseChecked = 0, releaseVersion } =
      await chrome.storage.local.get(["releaseChecked", "releaseVersion"]);
    if (Date.now() - Number(releaseChecked) < 12 * 60 * 60 * 1000) return;
    const version = await latestRelease();
    if (!version) return;
    if (releaseUrl(version) && releaseVersion !== version) {
      await chrome.notifications.create("release:" + version, {
        type: "basic",
        iconUrl: "128.png",
        title: "Rutor Modern v" + version,
        message:
          "Нажмите, чтобы скачать обновление с GitHub. Замените файлы и перезагрузите расширение.",
      });
    }
    await chrome.storage.local.set({
      releaseVersion: version,
      releaseChecked: Date.now(),
    });
  } catch {
    // Retry at the next alarm if GitHub or local storage is unavailable.
  }
}
