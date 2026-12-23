import { findRussianTrailer } from "@/core/trailers/find-russian-trailer";
import { findYoutubeTrailer } from "@/core/trailers/find-youtube-trailer";
import type { TrailerRequest } from "@/core/trailers/types/trailer-request.types";

class TrailerCatalog {
  private async lookup({ type, film, season, title, year }: TrailerRequest) {
    const kp = type === "kp-trailer";
    if (kp) {
      if (typeof film !== "string" || !/^[1-9]\d{0,9}$/.test(film)) return null;
    } else if (
      typeof title !== "string" ||
      !title.trim() ||
      title.length > 160 ||
      !/^(19|20)\d{2}$/.test(year)
    )
      return null;
    const url = kp
      ? "https://www.kinopoisk.ru/film/" + film + "/video/"
      : "https://www.youtube.com/results?search_query=" +
        encodeURIComponent([title, year, "русский трейлер"].join(" "));
    const response = await fetch(url, {
      credentials: kp ? "include" : "omit",
      referrerPolicy: "no-referrer",
      redirect: "error",
      signal: AbortSignal.timeout(4200),
    });
    if (
      !response.ok ||
      Number(response.headers.get("content-length")) > 4000000
    )
      return null;
    const data = await response.arrayBuffer();
    const html = new TextDecoder(
      /windows-1251/i.test(response.headers.get("content-type"))
        ? "windows-1251"
        : "utf-8"
    ).decode(data);
    return kp
      ? findRussianTrailer(html, film, season)
      : findYoutubeTrailer(html, title, year);
  }
  handle = (
    message: TrailerRequest,
    sender: chrome.runtime.MessageSender,
    reply: (id: string | null) => void
  ) => {
    if (
      !["kp-trailer", "youtube-trailer"].includes(message?.type) ||
      sender.id !== chrome.runtime.id ||
      !sender.tab ||
      sender.frameId !== 0 ||
      !/^https?:\/\/(?:www\.)?rutor\.(?:info|is)\/torrent\/\d+(?:[/?#]|$)/i.test(
        sender.url ?? ""
      )
    )
      return;
    void this.lookup(message).then(reply, () => reply(null));
    return true;
  };
}
export const trailerCatalog = new TrailerCatalog();
