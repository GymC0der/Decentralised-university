import { renderer } from "./scene.js";
export function tour() {
  const root = document.documentElement;
  const container = document.querySelector("#scene");
  const stops = [...document.querySelectorAll(".stop")];
  const panels = [...document.querySelectorAll("main section")];
  const reduced = matchMedia("(prefers-reduced-motion:reduce)");
  let draw;
  try {
    draw = renderer(container);
  } catch (error) {
    console.warn(error);
    container.innerHTML =
      '<span class="support">Enable WebGL 2 to view the 3D campus. Course tools are still available.</span>';
  }
  const last = stops.length - 1;
  const byName = (name) => stops.findIndex((el) => el.id === name);
  let current = Math.max(0, byName(location.hash.slice(1))),
    destination = current;
  let x = 0,
    y = 0,
    tx = 0,
    ty = 0,
    flight = null,
    pending = null,
    dirty = true;
  function setPanel(i, opacity, z) {
    const el = panels[i];
    el.inert = opacity < 0.9;
    el.style.visibility = opacity ? "visible" : "hidden";
    el.style.opacity = opacity;
    el.style.transform = reduced.matches
      ? "none"
      : "perspective(1100px) translate3d(0," +
        -z * 55 +
        "px," +
        z * 190 +
        "px)";
    if (!i)
      el.querySelector(".sign").style.transform =
        "scale(" + (1 + z * 0.44) + ")";
  }
  function present(i) {
    panels.forEach((_, k) => setPanel(k, +(i === k), 0));
    document.body.dataset.current = stops[i].id;
    root.style.setProperty("--progress", i / last);
    document.querySelectorAll("nav a,nav button").forEach((el, k) => {
      if ([0, 1, 2, 1, 3, 4][k] === i && k !== 3)
        el.setAttribute("aria-current", "page");
      else el.removeAttribute("aria-current");
    });
  }
  present(current);
  function sync(i) {
    const hash = "#" + stops[i].id;
    if (location.hash !== hash)
      try {
        history.replaceState(null, "", hash);
      } catch {}
    scrollTo({ top: stops[i].offsetTop, behavior: "instant" });
  }
  function travel(name, callback) {
    const i = byName(name);
    if (i < 0) return;
    pending = callback;
    destination = i;
    sync(i);
    if (flight) return;
    if (i === current) {
      pending = null;
      callback?.();
      return;
    }
    start(i);
  }
  function start(i) {
    flight = {
      from: current,
      to: i,
      elapsed: 0,
      duration: 1900 + Math.abs(i - current) * 1100,
    };
  }
  function step(direction) {
    if (flight || document.querySelector("dialog[open]")) return;
    travel(stops[(current + direction + stops.length) % stops.length].id);
  }
  document.querySelector(".prev").onclick = () => step(-1);
  document.querySelector(".next").onclick = () => step(1);
  document.addEventListener("click", (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    e.preventDefault();
    travel(link.hash.slice(1));
  });
  addEventListener("keydown", (e) => {
    if (
      document.querySelector("dialog[open]") ||
      e.metaKey ||
      e.ctrlKey ||
      e.altKey
    )
      return;
    const direction = {
      ArrowRight: 1,
      ArrowDown: 1,
      PageDown: 1,
      ArrowLeft: -1,
      ArrowUp: -1,
      PageUp: -1,
    }[e.key];
    if (direction) {
      e.preventDefault();
      step(direction);
    }
  });
  let impulse = 0,
    lastWheel = 0;
  addEventListener(
    "wheel",
    (e) => {
      if (
        e.target.closest?.("nav.open") ||
        e.ctrlKey ||
        document.querySelector("dialog[open]") ||
        Math.abs(e.deltaY) < Math.abs(e.deltaX)
      )
        return;
      e.preventDefault();
      const now = performance.now();
      if (now - lastWheel > 165 || Math.sign(impulse) !== Math.sign(e.deltaY))
        impulse = 0;
      lastWheel = now;
      if (flight) {
        impulse = 0;
        return;
      }
      impulse += e.deltaY * (e.deltaMode ? 28 : 1);
      if (Math.abs(impulse) >= 32) {
        const next = Math.max(0, Math.min(last, current + Math.sign(impulse)));
        impulse = 0;
        travel(stops[next].id);
      }
    },
    { passive: false },
  );
  // Native swipes and assistive scrolling snap to the same destinations.
  let timer;
  addEventListener(
    "scroll",
    () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        const n = Math.min(
          last,
          Math.max(0, Math.round(scrollY / stops[1].offsetHeight)),
        );
        if (n !== destination && !document.querySelector("dialog[open]"))
          travel(stops[n].id);
      }, 85);
    },
    { passive: true },
  );
  addEventListener("hashchange", () => travel(location.hash.slice(1)));
  addEventListener("resize", () => {
    dirty = true;
  });
  addEventListener("pointermove", (e) => {
    if (reduced.matches || e.pointerType !== "mouse") return;
    tx = e.clientX / innerWidth - 0.5;
    ty = e.clientY / innerHeight - 0.5;
  });
  function paint(a, b, t) {
    draw?.(a + (b - a) * t, x, y);
  }
  let previous = 0;
  function tick(now) {
    requestAnimationFrame(tick);
    if (document.hidden) return;
    const dt = Math.min(64, now - previous);
    previous = now;
    const drift = Math.abs(tx - x) + Math.abs(ty - y);
    if (drift > 0.001) {
      const gain = 1 - Math.exp(-dt / 160);
      x += (tx - x) * gain;
      y += (ty - y) * gain;
      dirty = true;
    }
    if (!flight) {
      if (dirty) {
        paint(current, current, 0);
        dirty = false;
      }
      return;
    }
    const f = flight;
    f.elapsed += dt;
    const u = reduced.matches ? 1 : Math.min(1, f.elapsed / f.duration);
    const t = u * u * (3 - 2 * u);
    paint(f.from, f.to, t);
    const distance = Math.abs(f.to - f.from);
    const leaving = Math.min(1, t * distance * 3.3);
    const arriving = Math.min(1, (1 - t) * distance * 3.3);
    setPanel(f.from, 1 - leaving, leaving);
    setPanel(f.to, 1 - arriving, -arriving);
    root.style.setProperty("--progress", (f.from + (f.to - f.from) * t) / last);
    if (u === 1) {
      current = f.to;
      flight = null;
      present(current);
      dirty = true;
      if (current !== destination) {
        start(destination);
        return;
      }
      const cb = pending;
      pending = null;
      cb?.();
    }
  }
  requestAnimationFrame(tick);
  return travel;
}
