import React, { useCallback, useEffect, useState } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface EditorialCarouselProps {
  children: React.ReactNode[];
  slidesClassName?: string;
  loop?: boolean;
  showArrows?: boolean;
}

export const EditorialCarousel: React.FC<EditorialCarouselProps> = ({
  children,
  slidesClassName = 'flex-[0_0_72%] sm:flex-[0_0_42%] lg:flex-[0_0_24%]',
  loop = false,
  showArrows = true,
}) => {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: 'start',
    loop,
    dragFree: true,
    containScroll: 'trimSnaps',
  });

  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);

  const updateScrollButtons = useCallback(() => {
    if (!emblaApi) return;
    setCanPrev(emblaApi.canScrollPrev());
    setCanNext(emblaApi.canScrollNext());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    updateScrollButtons();
    emblaApi.on('select', updateScrollButtons);
    emblaApi.on('reInit', updateScrollButtons);
  }, [emblaApi, updateScrollButtons]);

  return (
    <div className="relative group/carousel">
      <div className="overflow-hidden" ref={emblaRef}>
        <div className="flex gap-5">
          {children.map((child, idx) => (
            <div key={idx} className={`${slidesClassName} min-w-0`}>
              {child}
            </div>
          ))}
        </div>
      </div>

      {showArrows && (
        <>
          <button
            type="button"
            disabled={!canPrev}
            onClick={() => emblaApi?.scrollPrev()}
            aria-label="Previous slide"
            className="hidden md:flex absolute -left-4 top-[38%] -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white border border-[#F1E3E6] shadow-sm items-center justify-center text-[#1A1A1A] hover:border-[#B76E79] hover:text-[#B76E79] disabled:opacity-0 transition-all"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            disabled={!canNext}
            onClick={() => emblaApi?.scrollNext()}
            aria-label="Next slide"
            className="hidden md:flex absolute -right-4 top-[38%] -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white border border-[#F1E3E6] shadow-sm items-center justify-center text-[#1A1A1A] hover:border-[#B76E79] hover:text-[#B76E79] disabled:opacity-0 transition-all"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </>
      )}
    </div>
  );
};
