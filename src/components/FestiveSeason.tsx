import { useEffect, useState, type CSSProperties } from "react";

const santaVisitKey = "cmafrica-santa-seen-v1";

// Public access begins at midnight in Nigeria (WAT, UTC+1).
const launchTime = Date.parse("2026-12-05T00:00:00+01:00");

function shouldShowSanta(): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  if (
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return false;
  }

  try {
    return window.localStorage.getItem(santaVisitKey) !== "true";
  } catch {
    return true;
  }
}

export default function FestiveSeason() {
  const [now, setNow] = useState(Date.now);
  const [snowPaused, setSnowPaused] = useState(false);
  const [santaPaused, setSantaPaused] = useState(false);
  const [showSanta, setShowSanta] = useState(shouldShowSanta);

  useEffect(() => {
    if (typeof window === "undefined" || !showSanta) {
      return;
    }

    try {
      window.localStorage.setItem(santaVisitKey, "true");
    } catch {
      // Storage may be unavailable.
    }
  }, [showSanta]);

  const remaining = Math.max(
    0,
    Math.ceil((launchTime - now) / 1000)
  );

  const launched = remaining === 0;

  useEffect(() => {
    if (typeof window === "undefined" || launched) {
      return;
    }

    const timer = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);

    return () => window.clearInterval(timer);
  }, [launched]);

  const units = [
    ["Days", Math.floor(remaining / 86400)],
    ["Hours", Math.floor((remaining % 86400) / 3600)],
    ["Minutes", Math.floor((remaining % 3600) / 60)],
    ["Seconds", remaining % 60],
  ] as const;

  return (
    <>
      <aside
        className="launch-banner"
        aria-label="Public access announcement"
      >
        <div className="launch-copy">
          <span aria-hidden="true">✦</span>

          <div>
            <strong>
              {remaining
                ? "COUNTDOWN TO PUBLIC ACCESS"
                : "PUBLIC ACCESS IS HERE"}
            </strong>

            <p>
              {remaining
                ? "5 December 2026 · 00:00 WAT · A season of new beginnings"
                : "Welcome to CMAFRICA. Let the festive discoveries begin."}
            </p>
          </div>
        </div>

        {remaining > 0 && (
          <div
            className="launch-timer"
            role="timer"
            aria-label="Time until public access"
          >
            {units.map(([label, value]) => (
              <div key={label}>
                <strong>
                  {String(value).padStart(2, "0")}
                </strong>
                <span>{label}</span>
              </div>
            ))}
          </div>
        )}

        <button
          className="snow-toggle"
          onClick={() => setSnowPaused((previous) => !previous)}
          aria-pressed={snowPaused}
        >
          {snowPaused ? "Resume snow" : "Pause snow"}
        </button>

        {showSanta && (
          <button
            className="snow-toggle"
            onClick={() => setSantaPaused((previous) => !previous)}
            aria-pressed={santaPaused}
          >
            {santaPaused ? "Resume Santa" : "Pause Santa"}
          </button>
        )}
      </aside>

      {showSanta && (
        <div
          className={`santa-flight${
            santaPaused ? " santa-flight-paused" : ""
          }`}
          aria-hidden="true"
        >
          <img
            src="/images/santa-flight.png"
            alt=""
            onAnimationEnd={() => setShowSanta(false)}
          />
        </div>
      )}

      <div
        className={`snowfall${
          snowPaused ? " snowfall-paused" : ""
        }`}
        aria-hidden="true"
      >
        {Array.from({ length: 85 }, (_, i) => (
          <span
            key={i}
            style={
              {
                "--left": `${(i * 37 + 3) % 100}%`,
                "--duration": `${9 + (i % 9) * 1.5}s`,
                "--delay": `${-(i * 1.73 % 22)}s`,
                "--size": `${3 + (i % 7)}px`,
              } as CSSProperties
            }
          />
        ))}
      </div>
    </>
  );
}