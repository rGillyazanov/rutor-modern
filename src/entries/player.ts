import Hls from "hls.js";
import { loadStream } from "@/core/trailers/load-stream";

const video = document.querySelector("video");
const player = new Hls({
  enableWorker: false,
  capLevelToPlayerSize: true,
  maxBufferLength: 20,
});
const notify = (state: "ready" | "failed") =>
  window.parent.postMessage({ type: "rutor-trailer", state }, "*");

player.on(Hls.Events.ERROR, (_, error) => {
  if (error.fatal) notify("failed");
});
video.addEventListener("canplay", () => notify("ready"), { once: true });
window.addEventListener("pagehide", () => player.destroy(), { once: true });
void loadStream(location.hash)
  .then((url) => {
    player.attachMedia(video);
    player.loadSource(url);
  })
  .catch(() => notify("failed"));
