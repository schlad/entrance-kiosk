import { useEffect, useState } from "react";
import { PLACE } from "./config";
import { AIR_URL, WEATHER_URL, useFeed, useNow, type Air, type Weather } from "./lib/openMeteo";
import { useHome } from "./lib/homeAssistant";
import { SKIES, skyFor } from "./lib/sky";
import { clockFmt, dateFmt, localIso } from "./lib/time";
import { describe } from "./lib/weather";
import Now from "./components/Now";
import Days from "./components/Days";
import DayChart from "./components/DayChart";
import { AirTile, HomeTile, SunTile } from "./components/Tiles";
import AirDetail from "./components/AirDetail";
import TapLog from "./components/TapLog";
import { press } from "./lib/press";
import Boundary from "./components/Boundary";
import Advanced from "./components/Advanced";
import SkyView from "./components/SkyView";
import Hero from "./components/Hero";
import DayColumns from "./components/DayColumns";

// Horizon is the default look; ?look=classic shows the earlier one
const HORIZON = new URLSearchParams(location.search).get("look") !== "classic";
if (HORIZON) document.documentElement.dataset.look = "horizon";

type View = "home" | "air" | "menu" | "sky" | "log";
const VIEWS: View[] = ["air", "menu", "sky", "log"];
const BACK_AFTER = 60e3;   // a detail screen or a picked day returns to the overview after a minute untouched

export default function App() {
  const now = useNow();
  const weather = useFeed<Weather>(WEATHER_URL);
  const air = useFeed<Air>(AIR_URL);
  const home = useHome();
  const w = weather.data;
  const nowIso = localIso(now);

  // ?sky=dusk previews a sky on a computer
  const forced = new URLSearchParams(location.search).get("sky");
  const kind = w ? describe(w.current.weather_code)[1] : "clear";
  const sky = (SKIES as string[]).includes(forced ?? "") ? forced!
    : w ? skyFor(nowIso, w.daily.sunrise[0], w.daily.sunset[0], !["clear", "partly"].includes(kind)) : "night";

  useEffect(() => { document.documentElement.dataset.sky = sky; }, [sky]);

  // The screens opened so far, the main screen first: Back goes one step back,
  // the × next to the clock closes everything. ?view=sky (or air, menu, log) opens
  // that screen directly, for previewing on a computer.
  const [trail, setTrail] = useState<View[]>(() => {
    const v = new URLSearchParams(location.search).get("view") as View;
    return VIEWS.includes(v) ? (v === "menu" || v === "air" ? ["home", v] : ["home", "menu", v]) : ["home"];
  });
  const view = trail[trail.length - 1];
  const open = (v: View) => setTrail((t) => (t[t.length - 1] === v ? t : [...t, v]));
  const back = () => setTrail((t) => (t.length > 1 ? t.slice(0, -1) : t));
  // the day whose hours the chart shows; null is the next 24 hours
  const [picked, setPicked] = useState<string | null>(null);
  const day = picked && w?.daily.time.slice(1).includes(picked) ? picked : null;
  const close = () => { setTrail(["home"]); setPicked(null); };

  useEffect(() => {
    if (view === "home" && !day) return;
    let t = window.setTimeout(close, BACK_AFTER);
    const touched = () => { clearTimeout(t); t = window.setTimeout(close, BACK_AFTER); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { if (view === "home") setPicked(null); else back(); } };
    addEventListener("pointerdown", touched);
    addEventListener("keydown", key);
    return () => { clearTimeout(t); removeEventListener("pointerdown", touched); removeEventListener("keydown", key); };
  }, [view, day]);

  const failing = [weather.failing && "forecast", air.failing && "air quality"].filter(Boolean);
  const updated = weather.updatedAt ? clockFmt.format(weather.updatedAt) : null;

  const waiting = (
    <main className="waiting">
      {weather.failing ? "Can't reach the forecast service. Trying again every minute." : "Loading the forecast…"}
    </main>
  );

  return (
    <>
      <div className="sky" aria-hidden="true">
        {SKIES.map((s) => <div key={s} className={`sky-layer sky-${s}`} data-on={s === sky} />)}
      </div>
      <div className="screen">
        <header className="top">
          <div className="top-left">
            {/* three lines open the menu; on any other screen they become × and close it all */}
            <button
              type="button"
              className="menu-btn"
              data-open={view !== "home"}
              aria-label={view === "home" ? "Advanced" : "Close, back to the main screen"}
              {...press(view === "home" ? () => open("menu") : close)}
            >
              <svg viewBox="0 0 18 32" aria-hidden="true">
                {view === "home"
                  ? <path d="M1.5 1.5h15M1.5 16h15M1.5 30.5h15" />
                  : <path d="M2 9l14 14M16 9L2 23" />}
              </svg>
            </button>
            <p className="clock">{clockFmt.format(now)}</p>
          </div>
          <p className="date">{dateFmt.format(now)}<span>{PLACE}</span></p>
        </header>

        {/* if one screen fails to draw, the clock and × stay; new data or another screen tries again */}
        <Boundary
          retryOn={`${view} ${weather.updatedAt?.getTime()} ${air.updatedAt?.getTime()}`}
          fallback={<main className="waiting">Something went wrong showing this screen. Trying again when new data arrives.</main>}
        >
        {view === "air" && air.data ? (
          <AirDetail key="air" air={air.data} nowIso={nowIso} onBack={back} />
        ) : !w && view === "home" ? (
          // the rooms come from inside the house, so they show without internet too
          <div className="home-view no-forecast" key="home">
            {waiting}
            <footer className="tiles">
              <AirTile air={air.data} onOpen={() => open("air")} />
              <HomeTile home={home} />
            </footer>
          </div>
        ) : !w ? waiting : view === "sky" ? (
          <SkyView key="sky" w={w} now={now} onBack={back} />
        ) : view === "menu" ? (
          <Advanced key="menu" horizon={HORIZON} onBack={back} onOpen={open} />
        ) : view === "log" ? (
          <TapLog key="log" onBack={back} />
        ) : (
          <div className="home-view" key="home">
            <main className="middle">
              {HORIZON ? <Hero w={w} nowIso={nowIso} /> : <Now w={w} nowIso={nowIso} />}
              {HORIZON ? <DayColumns w={w} picked={day} onPick={setPicked} /> : <Days w={w} picked={day} onPick={setPicked} />}
            </main>
            <DayChart key={day ?? "next"} w={w} nowIso={nowIso} date={day} />
            <footer className="tiles">
              <AirTile air={air.data} onOpen={() => open("air")} />
              <SunTile w={w} />
              <HomeTile home={home} />
            </footer>
          </div>
        )}
        </Boundary>

        <p className={failing.length ? "status status-err" : "status"}>
          {failing.length
            ? `Can't reach the ${failing.join(" and ")} service, trying again every minute${updated ? `. Showing data from ${updated}` : ""}.`
            : updated ? `Updated at ${updated}. Forecast and air quality by Open-Meteo.` : ""}
        </p>
      </div>
    </>
  );
}
