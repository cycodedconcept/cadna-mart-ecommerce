import { useEffect, useState, useSyncExternalStore } from "react";

const motionQuery = "(prefers-reduced-motion: reduce)";
const subscribeMotion = (notify: () => void) => {
  const query = window.matchMedia(motionQuery);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
};
const getReducedMotion = () => window.matchMedia(motionQuery).matches;

const slides = [
  {
    id: "christmas", eyebrow: "THE CMAFRICA CHRISTMAS EDIT",
    title: "A little more joy.", accent: "A lot more giving.",
    description: "Find thoughtful gifts and everyday favourites for everyone on your list. Make this season yours with CMAFRICA.",
    cta: "Explore festive finds", href: "#deals",
    image: "/images/christmas-shopper.png", width: 1391, height: 1131,
    alt: "Our smiling shopper wearing a Christmas cap and holding her shopping bags.",
  },
  {
    id: "giving", eyebrow: "MAKE IT A CHRISTMAS TO REMEMBER",
    title: "Wrapped in love.", accent: "Delivered with joy.",
    description: "Celebrate the season of giving. Discover festive inspiration and great finds to make every moment feel special.",
    cta: "Discover the deals", href: "#deals",
    image: "/images/christmas-hamper-santa.png", width: 1254, height: 1254,
    alt: "Santa and his reindeer flying above a hamper of Christmas gifts and treats.",
  },
  {
    id: "discover", eyebrow: "SOMETHING SPECIAL FOR EVERYONE",
    title: "Their next favourite.", accent: "Your festive find.",
    description: "Explore fashion, beauty, electronics and home essentials. Find a little something for everyone, including yourself.",
    cta: "Shop top categories", href: "#categories",
    image: "/images/christmas-shopper.png", width: 1391, height: 1131,
    alt: "A happy shopper in a Santa cap carrying colourful gift bags.",
  },
] as const;

export default function HeroCarousel() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const reducedMotion = useSyncExternalStore(subscribeMotion, getReducedMotion, () => true);
  const rotating = !paused && !hovered && !reducedMotion;

  useEffect(() => {
    if (!rotating) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setActive((current) => (current + 1) % slides.length);
    }, 7000);
    return () => window.clearInterval(timer);
  }, [rotating]);

  const showSlide = (index: number) => {
    setPaused(true);
    setActive((index + slides.length) % slides.length);
  };

  return (
    <section
      className="hero-carousel"
      aria-label="Christmas highlights"
      aria-roledescription="carousel"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={(event) => {
        if (!event.target.closest(".carousel-play")) setPaused(true);
      }}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          showSlide(active + (event.key === "ArrowLeft" ? -1 : 1));
        }
      }}
    >
      <div className="hero-slides" aria-live={rotating ? "off" : "polite"} aria-atomic="true">
        {slides.map((slide, index) => (
          <div
            key={slide.id}
            className={`hero-slide hero-slide-${slide.id}`}
            hidden={active !== index}
            role="group"
            aria-roledescription="slide"
            aria-label={`${index + 1} of ${slides.length}`}
          >
            <div className="hero-slide-copy">
              <span className="festive-eyebrow">{slide.eyebrow}</span>
              <h2>{slide.title}<br /><em>{slide.accent}</em></h2>
              <p>{slide.description}</p>
              <a className="festive-cta" href={slide.href}>{slide.cta}</a>
              <span className="hero-footnote">Gifts to love. Moments to remember.</span>
            </div>
            <div className="hero-slide-art">
              <img src={slide.image} alt={slide.alt} width={slide.width} height={slide.height} fetchPriority={index === 0 ? "high" : "auto"} />
            </div>
          </div>
        ))}
      </div>
      <div className="carousel-controls" aria-label="Slideshow controls">
        <button onClick={() => showSlide(active - 1)} aria-label="Previous slide">‹</button>
        <div className="carousel-dots">
          {slides.map((slide, index) => (
            <button key={slide.id} aria-label={`Show slide ${index + 1}: ${slide.title}`} aria-current={active === index ? "true" : undefined} onClick={() => showSlide(index)}>
              <span />
            </button>
          ))}
        </div>
        <button onClick={() => showSlide(active + 1)} aria-label="Next slide">›</button>
        {!reducedMotion && <button className="carousel-play" onClick={() => setPaused((value) => !value)} aria-label={paused ? "Play slideshow" : "Pause slideshow"}>{paused ? "Play" : "Pause"}</button>}
      </div>
    </section>
  );
}
