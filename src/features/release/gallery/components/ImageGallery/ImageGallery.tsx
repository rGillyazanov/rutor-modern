import { useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import type React from "react";
import type { JSX } from "react";

import { GallerySlide } from "@/features/release/gallery/components/GallerySlide";
import { GalleryToolbar } from "@/features/release/gallery/components/ImageGallery/components/GalleryToolbar";
import type { ImageGalleryProps } from "@/features/release/gallery/components/ImageGallery/types/image-gallery-props.types";
import { Button } from "@/shared/ui/button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/shared/ui/carousel";
import type { CarouselApi } from "@/shared/ui/carousel";
import { Dialog, DialogContent } from "@/shared/ui/dialog";

export function ImageGallery({
  items,
  index,
  title,
  close,
}: ImageGalleryProps): JSX.Element {
  const [shown, setShown] = useState(true);
  const [api, setCarousel] = useState<CarouselApi>();
  const [active, setActive] = useState(index);
  const [originals, setOriginals] = useState<Record<number, string>>({});
  const thumbs = useRef(null);
  const reduced = useReducedMotion();
  const hasMultipleImages = items.length > 1;
  const current = items[active];

  useEffect(() => {
    if (!api) {
      return;
    }

    const syncSelection = (): void => setActive(api.selectedScrollSnap());

    api.on("select", syncSelection);

    return () => {
      api.off("select", syncSelection);
    };
  }, [api]);
  useEffect(() => {
    const rail = thumbs.current;
    const button = rail?.children[active];

    if (button) {
      rail.scrollTo({
        left: button.offsetLeft - (rail.clientWidth - button.offsetWidth) / 2,
        behavior: reduced ? "instant" : "smooth",
      });
    }
  }, [active, reduced]);

  function handleKeyDown(event: React.KeyboardEvent): void {
    if (
      !api ||
      !["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)
    ) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();

    if (event.key === "Home" || event.key === "End") {
      api.scrollTo(event.key === "Home" ? 0 : items.length - 1, !!reduced);
    } else if (event.key === "ArrowRight") {
      api.scrollNext(!!reduced);
    } else {
      api.scrollPrev(!!reduced);
    }
  }

  return (
    <Dialog
      open={shown}
      onOpenChange={setShown}
      onOpenChangeComplete={(opened) => {
        if (!opened) {
          close();
        }
      }}
    >
      <DialogContent
        className="gallery top-0 left-0 translate-x-0 translate-y-0"
        overlayClassName="gallery-backdrop"
        data-poster={title === "Постер" || undefined}
        showCloseButton={false}
        onKeyDownCapture={handleKeyDown}
      >
        <GalleryToolbar
          title={title}
          active={active}
          total={items.length}
          originalUrl={originals[active] || current.original}
        />
        <Carousel
          className="viewer"
          opts={{
            startIndex: index,
            loop: hasMultipleImages,
            duration: reduced ? 0 : 36,
          }}
          setApi={setCarousel}
        >
          <CarouselContent>
            {items.map((item, slideIndex) => (
              <CarouselItem key={item.original}>
                {(Math.abs(slideIndex - active) <= 1 ||
                  Math.abs(slideIndex - active) === items.length - 1) && (
                  <GallerySlide
                    item={item}
                    index={slideIndex}
                    active={slideIndex === active}
                    onReady={(id, src) =>
                      setOriginals((previous) =>
                        previous[id] === src
                          ? previous
                          : {
                              ...previous,
                              [id]: src,
                            }
                      )
                    }
                  />
                )}
              </CarouselItem>
            ))}
          </CarouselContent>
          {hasMultipleImages && (
            <>
              <CarouselPrevious aria-label="Предыдущее изображение" />
              <CarouselNext aria-label="Следующее изображение" />
            </>
          )}
        </Carousel>
        {hasMultipleImages && (
          <div
            className="thumbs"
            ref={thumbs}
          >
            {items.map(({ thumb }, slideIndex) => (
              <Button
                key={thumb}
                size="sm"
                variant="ghost"
                aria-label={"Перейти к изображению " + (slideIndex + 1)}
                aria-pressed={slideIndex === active}
                onClick={() => api?.scrollTo(slideIndex, !!reduced)}
              >
                <img
                  alt=""
                  src={thumb}
                  loading="lazy"
                />
              </Button>
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
