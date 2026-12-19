import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { useReducedMotion } from "motion/react";
import {
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogClose,
  Skeleton,
} from "./index";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "./ui/carousel";
import { ImageOff, ArrowUpRight, X, Maximize2 } from "lucide-react";
import { Hint } from "./hints";
import { resolveImage } from "../media";
const Viewer = createContext(null);
export const useGallery = () => useContext(Viewer);
export function GalleryProvider({ children }) {
  const [album, set] = useState(null);
  const open = useCallback((items, index = 0, title = "Скриншоты", origin) => {
    if (items[index]) set({ items, index, title, origin });
  }, []);
  return (
    <Viewer.Provider value={open}>
      {children}
      {album && (
        <Gallery
          {...album}
          close={() => {
            set(null);
            requestAnimationFrame(() =>
              album.origin?.focus({ preventScroll: true }),
            );
          }}
        />
      )}
    </Viewer.Provider>
  );
}
export function Poster({ src, href }) {
  const [state, set] = useState("loading");
  const open = useGallery();
  const item = resolveImage(src, href);
  if (!item) return null;
  return (
    <Button
      variant="ghost"
      className={"poster poster-" + state}
      aria-label="Открыть постер"
      aria-busy={state === "loading"}
      onClick={(e) => open([item], 0, "Постер", e.currentTarget)}
    >
      {state === "loading" && <Skeleton className="poster-placeholder" />}
      {state === "error" ? (
        <span>
          <ImageOff />
          Постер недоступен
        </span>
      ) : (
        <img
          src={src}
          alt="Постер"
          decoding="async"
          onLoad={() => set("ready")}
          onError={() => set("error")}
        />
      )}
      <Maximize2 className="maximize" />
    </Button>
  );
}
export function Preview({ items, index }) {
  const open = useGallery();
  const [failed, set] = useState(false);
  return (
    <Button
      variant="ghost"
      className="shot"
      aria-label={"Открыть скриншот " + (index + 1)}
      onClick={(e) => open(items, index, "Скриншоты", e.currentTarget)}
    >
      {failed ? (
        <ImageOff />
      ) : (
        <img
          alt=""
          loading="lazy"
          src={items[index].thumb}
          onError={() => set(true)}
        />
      )}
      <Maximize2 className="maximize" />
    </Button>
  );
}
function Slide({ item, index, onFail }) {
  const [status, set] = useState("loading");
  const [thumbFailed, failThumb] = useState(false);
  const fallback = item.full !== item.thumb;
  return (
    <div className="picture">
      {status === "loading" && <Skeleton className="slide-placeholder" />}
      {fallback && status !== "ready" && !thumbFailed && (
        <img
          className="low-res"
          src={item.thumb}
          alt=""
          onError={() => failThumb(true)}
        />
      )}
      {status !== "error" && (
        <img
          decoding="async"
          draggable={false}
          src={item.full}
          alt={"Изображение " + (index + 1)}
          onLoad={() => set("ready")}
          onError={() => {
            set("error");
            onFail(index);
          }}
        />
      )}
      {status === "error" && (
        <div role="status" className="preview-notice">
          {fallback && !thumbFailed
            ? "Доступно только превью"
            : "Изображение недоступно"}
        </div>
      )}
    </div>
  );
}
function Gallery({ items, index, title, close }) {
  const [api, bind] = useState();
  const [active, select] = useState(index);
  const [failed, mark] = useState({});
  const thumbs = useRef(null);
  const reduced = useReducedMotion();
  const multiple = items.length > 1;
  const current = items[active];
  useEffect(() => {
    if (!api) return;
    const sync = () => select(api.selectedScrollSnap());
    api.on("select", sync);
    return () => {
      api.off("select", sync);
    };
  }, [api]);
  useEffect(() => {
    const rail = thumbs.current;
    const button = rail?.children[active];
    if (button)
      rail.scrollTo({
        left: button.offsetLeft - (rail.clientWidth - button.offsetWidth) / 2,
        behavior: reduced ? "instant" : "smooth",
      });
  }, [active, reduced]);
  function keys(event) {
    if (!api || !["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key))
      return;
    event.preventDefault();
    event.stopPropagation();
    if (event.key === "Home" || event.key === "End")
      api.scrollTo(event.key === "Home" ? 0 : items.length - 1, !!reduced);
    else if (event.key === "ArrowRight") api.scrollNext(!!reduced);
    else api.scrollPrev(!!reduced);
  }
  return (
    <Dialog
      open
      onOpenChange={(v) => {
        if (!v) close();
      }}
    >
      <DialogContent
        className="gallery left-0 top-0 translate-x-0 translate-y-0"
        showCloseButton={false}
        onKeyDownCapture={keys}
      >
        <div className="gallery-bar">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription
            className={multiple ? "" : "sr-only"}
            aria-live="polite"
          >
            {active + 1} из {items.length}
          </DialogDescription>
          <Button
            nativeButton={false}
            render={
              <a
                href={
                  failed[active] || current.thumb === current.full
                    ? current.original
                    : current.full
                }
                rel="noreferrer"
              />
            }
            variant="ghost"
            size="sm"
            className="original"
            aria-label="Открыть оригинал"
          >
            <span>Открыть оригинал</span>
            <ArrowUpRight />
          </Button>
          <Hint side="bottom" label="Закрыть · Esc">
            <DialogClose
              render={
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label="Закрыть галерею"
                />
              }
            >
              <X />
            </DialogClose>
          </Hint>
        </div>
        <Carousel
          className="viewer"
          opts={{
            startIndex: index,
            loop: multiple,
            duration: reduced ? 0 : 20,
          }}
          setApi={bind}
        >
          <CarouselContent>
            {items.map((item, i) => (
              <CarouselItem key={i}>
                {(Math.abs(i - active) <= 1 ||
                  Math.abs(i - active) === items.length - 1) && (
                  <Slide
                    item={item}
                    index={i}
                    onFail={(id) => mark((old) => ({ ...old, [id]: true }))}
                  />
                )}
              </CarouselItem>
            ))}
          </CarouselContent>
          {multiple && (
            <>
              <CarouselPrevious aria-label="Предыдущее изображение" />
              <CarouselNext aria-label="Следующее изображение" />
            </>
          )}
        </Carousel>
        {multiple && (
          <div className="thumbs" ref={thumbs}>
            {items.map(({ thumb }, i) => (
              <Button
                key={i}
                size="sm"
                variant="ghost"
                aria-label={"Перейти к изображению " + (i + 1)}
                aria-pressed={i === active}
                onClick={() => api?.scrollTo(i, !!reduced)}
              >
                <img alt="" src={thumb} loading="lazy" />
              </Button>
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
