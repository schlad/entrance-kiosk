import { useEffect, useState } from "react";
import { PLACE } from "./config";
import { AIR_URL, WEATHER_URL, useFeed, useNow, type Air, type Weather } from "./lib/openMeteo";
import { SKIES, skyFor } from "./lib/sky";
import { clockFmt, dateFmt, localIso } from "./lib/time";
import { describe } from "./lib/weather";
import Now from "./components/Now";
import Days from "./components/Days";
import DayChart from "./components/DayChart";
import { AirTile, HomeTile, SunTile } from "./components/Tiles";
import AirDetail from "./components/AirDetail";
import Advanced from "./components/Advanced";
import SkyView from "./components/SkyView";
import Hero from "./components/Hero";
import DayColumns from "./components/DayColumns";

// Horizon is the default look; ?look=classic shows the earlier one
const HORIZON = new URLSearchParams(location.search).get("look") !== "classic";
if (HORIZON) document.documentElement.dataset.look = "horizon";

type View = "home" | "air" | "menu" | "sky";
const BACK_AFTER = 60e3;   // a detail screen returns to the overview after a minute untouched

export default function App() {
  const now = useNow();
  const weather = useFeed<Weather>(WEATHER_URL);
  const air = useFeed<Air>(AIR_URL);
  const w = weather.data;
  const nowIso = localIso(now);

  // ?sky=dusk previews a sky on a computer
  const forced = new URLSearchParams(location.search).get("sky");
  const kind = w ? describe(w.current.weather_code)[1] : "clear";
  const sky = (SKIES as string[]).includes(forced ?? "") ? forced!
    : w ? skyFor(nowIso, w.daily.sunrise[0], w.daily.sunset[0], !["clear", "partly"].includes(kind)) : "night";

  useEffect(() => { document.documentElement.dataset.sky = sky; }, [sky]);

  // ?view=air, ?view=menu or ?view=sky opens that screen directly, for previewing on a computer
  const [view, setView] = useState<View>(() => {
    const v = new URLSearchParams(location.search).get("view");
    return v === "air" || v === "menu" || v === "sky" ? v : "home";
  });
  useEffect(() => {
    if (view === "home") return;
    let t = window.setTimeout(() => setView("home"), BACK_AFTER);
    const touched = () => { clearTimeout(t); t = window.setTimeout(() => setView("home"), BACK_AFTER); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setView("home"); };
    addEventListener("pointerdown", touched);
    addEventListener("keydown", key);
    return () => { clearTimeout(t); removeEventListener("pointerdown", touched); removeEventListener("keydown", key); };
  }, [view]);

  const failing = [weather.failing && "forecast", air.failing && "air quality"].filter(Boolean);
  const updated = weather.updatedAt ? clockFmt.format(weather.updatedAt) : null;

  return (
    <>
      <div className="sky" aria-hidden="true">
        {SKIES.map((s) => <div key={s} className={`sky-layer sky-${s}`} data-on={s === sky} />)}
      </div>
      <div className="screen">
        <header className="top">
          <div className="top-left">
            <button
              type="button"
              className="menu-btn"
              aria-label={view === "menu" ? "Close advanced" : "Advanced"}
              aria-expanded={view === "menu"}
              onClick={() => setView(view === "menu" ? "home" : "menu")}
            >
              <svg viewBox="0 0 18 32" aria-hidden="true"><path d="M1.5 1.5h15M1.5 16h15M1.5 30.5h15" /></svg>
            </button>
            <p className="clock">{clockFmt.format(now)}</p>
          </div>
          <p className="date">{dateFmt.format(now)}<span>{PLACE}</span></p>
        </header>

        {!w ? (
          <main className="waiting">
            {weather.failing ? "Can't reach the forecast service. Trying again every minute." : "Loading the forecast…"}
          </main>
        ) : view === "sky" ? (
          <SkyView key="sky" w={w} now={now} onBack={() => setView("menu")} />
        ) : view === "menu" ? (
          <Advanced key="menu" horizon={HORIZON} onBack={() => setView("home")} onAir={() => setView("air")} onSky={() => setView("sky")} />
        ) : view === "air" && air.data ? (
          <AirDetail key="air" air={air.data} nowIso={nowIso} onBack={() => setView("home")} />
        ) : (
          <div className="home-view" key="home">
            <main className="middle">
              {HORIZON ? <Hero w={w} nowIso={nowIso} /> : <Now w={w} nowIso={nowIso} />}
              {HORIZON ? <DayColumns w={w} /> : <Days w={w} />}
            </main>
            <DayChart w={w} nowIso={nowIso} />
            <footer className="tiles">
              <AirTile air={air.data} onOpen={() => setView("air")} />
              <SunTile w={w} />
              <HomeTile />
            </footer>
          </div>
        )}

        <p className={failing.length ? "status status-err" : "status"}>
          {failing.length
            ? `Can't reach the ${failing.join(" and ")} service, trying again every minute${updated ? `. Showing data from ${updated}` : ""}.`
            : updated ? `Updated at ${updated}. Forecast and air quality by Open-Meteo.` : ""}
        </p>
      </div>
    </>
  );
}
