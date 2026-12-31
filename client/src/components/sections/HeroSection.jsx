import React, { useEffect, useState } from 'react';
import { getImageUrl } from '../../utils/getImageUrl.js';

export default function HeroSection({ content = {} }) {
  const slides = Array.isArray(content.items) ? content.items.filter((item) => item.image) : [];
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    setActiveIndex(0);
  }, [slides.length]);

  useEffect(() => {
    if (slides.length < 2) return undefined;
    const timer = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % slides.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [slides.length]);

  const showSlide = (index) => setActiveIndex((index + slides.length) % slides.length);

  if (slides.length === 0) return null;

  return (
    <section className="relative overflow-hidden bg-gray-100" aria-label="Featured images">
      <img
        src={getImageUrl(slides[activeIndex]?.image)}
        alt=""
        className="block h-[220px] w-full object-cover sm:h-[340px] lg:h-[460px]"
      />
      {slides.length > 1 && (
        <>
          <button
            type="button"
            onClick={() => showSlide(activeIndex - 1)}
            aria-label="Previous image"
            className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-black/40 px-3 py-2 text-white hover:bg-black/60"
          >
            &#8592;
          </button>
          {slides.map((item, index) => (
            <button
              key={`${item.image}-${index}`}
              type="button"
              onClick={() => showSlide(index)}
              aria-label={`Show image ${index + 1}`}
              aria-current={index === activeIndex ? 'true' : undefined}
              className={`absolute bottom-4 h-2.5 rounded-full transition-all ${index === activeIndex ? 'w-7 bg-white' : 'w-2.5 bg-white/70'}`}
              style={{ left: `calc(50% + ${(index - (slides.length - 1) / 2) * 18}px)` }}
            />
          ))}
          <button
            type="button"
            onClick={() => showSlide(activeIndex + 1)}
            aria-label="Next image"
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-black/40 px-3 py-2 text-white hover:bg-black/60"
          >
            &#8594;
          </button>
        </>
      )}
    </section>
  );
}
