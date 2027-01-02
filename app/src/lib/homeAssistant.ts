import { useEffect, useState } from "react";
import { HOME } from "../config";
import { MOCK } from "./mock";

/** A sensor as Home Assistant reports it. */
export interface Reading { state: string; unit: string }

export interface Home {
  /** refused: Home Assistant does not accept the token, so there is no point in trying again. */
  status: "connecting" | "live" | "lost" | "refused";
  readings: Record<string, Reading>;
  /** When the connection was lost; the readings are from then. */
  lostAt: Date | null;
}

/** The short form in which subscribe_entities sends states: s is the state, a the attributes. */
interface Short { s?: string; a?: { unit_of_measurement?: string } }
interface Changes {
  a?: Record<string, Short>;              // added, with everything
  c?: Record<string, { "+"?: Short }>;    // changed, only what is new
  r?: string[];                           // removed
}

const QUIET = 30e3;    // ask for a sign of life this often
const TIMEOUT = 10e3;  // and give up on the connection when none comes
const RETRY = [5e3, 15e3, 60e3];

function apply(old: Home["readings"], e: Changes): Home["readings"] {
  const next = { ...old };
  for (const [id, x] of Object.entries(e.a ?? {})) next[id] = { state: x.s ?? "unknown", unit: x.a?.unit_of_measurement ?? "" };
  for (const [id, { "+": x }] of Object.entries(e.c ?? {})) {
    if (x && next[id]) next[id] = { state: x.s ?? next[id].state, unit: x.a?.unit_of_measurement ?? next[id].unit };
  }
  for (const id of e.r ?? []) delete next[id];
  return next;
}

/**
 * Keeps the readings of the configured rooms current over Home Assistant's
 * WebSocket API. Not REST: that refuses a page opened from file://.
 * Null when Home Assistant is not set up, or ?mock= asks for made-up data.
 */
export function useHome(): Home | null {
  const config = MOCK ? null : HOME;
  const [home, setHome] = useState<Home>({ status: "connecting", readings: {}, lostAt: null });

  useEffect(() => {
    if (!config) return;
    let ws: WebSocket | null = null, timer: number, tries = 0, id = 0, alive = true;

    const lost = () => {
      clearTimeout(timer);
      if (ws) { ws.onmessage = ws.onclose = null; ws.close(); ws = null; }
      if (!alive) return;
      setHome((h) => ({ ...h, status: "lost", lostAt: h.lostAt ?? new Date() }));
      timer = window.setTimeout(connect, RETRY[Math.min(tries++, RETRY.length - 1)]);
    };
    const send = (m: object) => ws?.send(JSON.stringify(m));
    // every message counts as a sign of life; after a quiet while, ask for one
    const heard = () => {
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        send({ id: ++id, type: "ping" });
        timer = window.setTimeout(lost, TIMEOUT);
      }, QUIET);
    };

    const connect = () => {
      id = 0;
      try { ws = new WebSocket(config.url); } catch { lost(); return; }   // not a valid address
      timer = window.setTimeout(lost, TIMEOUT);
      ws.onclose = lost;
      ws.onmessage = ({ data }) => {
        const m = JSON.parse(data);
        if (m.type === "auth_required") send({ type: "auth", access_token: config.token });
        else if (m.type === "auth_invalid") {
          // trying again could get the Pi banned
          clearTimeout(timer);
          ws!.onclose = null;
          ws!.close();
          setHome({ status: "refused", readings: {}, lostAt: null });
        } else {
          heard();
          if (m.type === "auth_ok") {
            send({ id: ++id, type: "subscribe_entities", entity_ids: config.rooms.map((r) => r.entity) });
          } else if (m.type === "result" && !m.success) lost();
          else if (m.type === "result") {
            // what follows is the full set, so nothing old may stay
            tries = 0;
            setHome({ status: "live", readings: {}, lostAt: null });
          } else if (m.type === "event") setHome((h) => ({ ...h, readings: apply(h.readings, m.event) }));
        }
      };
    };

    connect();
    return () => { alive = false; lost(); };
  }, [config]);

  return config && home;
}

/** "21.46" and "°C" as "21.5°"; null when there is no value to show. */
export function readingText(r: Reading | undefined): string | null {
  if (!r || ["unavailable", "unknown", ""].includes(r.state)) return null;
  const n = Number(r.state);
  if (Number.isNaN(n)) return r.state;
  if (r.unit === "°C" || r.unit === "°F") return `${n.toFixed(1)}°`;
  return `${Math.round(n * 10) / 10}${r.unit === "%" ? "%" : r.unit && ` ${r.unit}`}`;
}
