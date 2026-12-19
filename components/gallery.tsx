import { viewerAddress } from "../metadata";
import { useQuery } from "@tanstack/react-query";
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
  Badge,
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogClose,
  Skeleton,
} from "./index";
import {
  type CarouselApi,
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "./ui/carousel";
import { ImageOff, ArrowUpRight, X, Maximize2 } from "lucide-react";
import { Hint } from "./hints";
import { resolveImage, type Picture } from "../media";

type Album = {
  items: Picture[];
  index: number;
  title: string;
  origin?: HTMLElement;
};
type OpenGallery = (
  items: Picture[],
  index: number,
  title: string,
  origin?: HTMLElement,
) => void;
const Viewer = createContext<OpenGallery>(null);
export const useGallery = () => useContext(Viewer);
export function GalleryProvider({ children }: React.PropsWithChildren) {
  const [album, set] = useState<Album>(null);
  const open = useCallback<OpenGallery>(
    (items, index = 0, title = "Скриншоты", origin) => {
      if (items[index]) set({ items, index, title, origin });
    },
    [],
  );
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
export function Poster({ src, href }: { src: string; href?: string }) {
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
          fetchPriority="high"
          decoding="async"
          onLoad={() => set("ready")}
          onError={() => set("error")}
        />
      )}
      <Maximize2 className="maximize" />
    </Button>
  );
}
export function Preview({ items, index }: Pick<Album, "items" | "index">) {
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

function Slide({
  item,
  index,
  onReady,
  active,
}: {
  item: Picture;
  index: number;
  active: boolean;
  onReady: (index: number, src: string) => void;
}) {
  const [failed, setFailed] = useState<string[]>([]);
  const [loaded, setLoaded] = useState("");
  const [thumbFailed, failThumb] = useState(false);
  const viewer = viewerAddress(item.original);
  const direct =
    item.full !== item.thumb ||
    item.thumb === item.original ||
    (!viewer && !/\/thumbs?\//.test(item.thumb));
  const lookup = useQuery({
    queryKey: ["viewer-original", viewer],
    queryFn: async () => {
      const result = await chrome.runtime.sendMessage({
        type: "viewer-original",
        viewer,
      });
      return result || null;
    },
    enabled: !!viewer && active && (!direct || failed.includes(item.full)),
    retry: false,
    staleTime: viewer?.startsWith("https://fastpic.org/") ? 0 : Infinity,
    refetchOnWindowFocus: false,
  });
  const src =
    direct && !failed.includes(item.full)
      ? item.full
      : lookup.data && !failed.includes(lookup.data)
        ? lookup.data
        : null;
  const pending = (!!src && loaded !== src) || lookup.isFetching;
  const showThumb =
    (!src || pending) &&
    src !== item.thumb &&
    !failed.includes(item.thumb) &&
    !thumbFailed;
  return (
    <div className="picture">
      {pending && !showThumb && <Skeleton className="slide-placeholder" />}
      {showThumb && (
        <img
          className="low-res"
          fetchPriority={active ? undefined : "low"}
          src={item.thumb}
          alt=""
          draggable={false}
          onError={() => failThumb(true)}
        />
      )}
      {src && (
        <img
          key={src}
          fetchPriority={active ? "high" : "low"}
          decoding="async"
          draggable={false}
          src={src}
          alt={"Изображение " + (index + 1)}
          onLoad={() => {
            setLoaded(src);
            onReady(index, src);
          }}
          onError={() => setFailed((old) => [...old, src])}
        />
      )}
      {!src && active && (
        <div role="status" className="preview-notice">
          {lookup.isFetching
            ? "Загружаем оригинал…"
            : showThumb
              ? "Доступно только превью"
              : "Изображение недоступно"}
        </div>
      )}
    </div>
  );
}
function Gallery({
  items,
  index,
  title,
  close,
}: Album & { close: () => void }) {
  const [shown, show] = useState(true);
  const [api, bind] = useState<CarouselApi>();
  const [active, select] = useState(index);
  const [originals, mark] = useState<Record<number, string>>({});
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
  function keys(event: React.KeyboardEvent) {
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
      open={shown}
      onOpenChange={show}
      onOpenChangeComplete={(opened) => {
        if (!opened) close();
      }}
    >
      <DialogContent
        className="gallery left-0 top-0 translate-x-0 translate-y-0"
        overlayClassName="gallery-backdrop"
        data-poster={title === "Постер" || undefined}
        showCloseButton={false}
        onKeyDownCapture={keys}
      >
        <div className="gallery-bar">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription
            className={multiple ? "" : "sr-only"}
            aria-live="polite"
          >
            <Badge variant="outline" className="slide-count">
              {active + 1} из {items.length}
            </Badge>
          </DialogDescription>
          <Button
            nativeButton={false}
            render={
              <a
                href={originals[active] || current.original}
                target="_blank"
                rel="noopener noreferrer"
                data-rm-original=""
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
            duration: reduced ? 0 : 36,
          }}
          setApi={bind}
        >
          <CarouselContent>
            {items.map((item, i) => (
              <CarouselItem key={item.original}>
                {(Math.abs(i - active) <= 1 ||
                  Math.abs(i - active) === items.length - 1) && (
                  <Slide
                    item={item}
                    index={i}
                    active={i === active}
                    onReady={(id, src) =>
                      mark((old) =>
                        old[id] === src ? old : { ...old, [id]: src },
                      )
                    }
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
                key={thumb}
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
