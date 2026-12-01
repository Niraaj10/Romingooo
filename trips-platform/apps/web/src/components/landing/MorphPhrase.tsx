import { useEffect, useLayoutEffect, useRef, useState } from "react";

export function MorphPhrase({
  phrases,
  reduced,
}: {
  phrases: string[];
  reduced: boolean;
}) {
  const [i, setI] = useState(0);
  const [prev, setPrev] = useState(-1);
  const [widths, setWidths] = useState([] as number[]);
  const wrap = useRef(null as HTMLSpanElement | null);
  const measure = useRef(null as HTMLSpanElement | null);

  useLayoutEffect(() => {
    const m = measure.current;
    if (!m) return;
    const read = () =>
      setWidths(
        Array.from(m.children).map(
          (c) => (c as HTMLElement).getBoundingClientRect().width
        )
      );
    read();
    const fonts = (document as Document & { fonts?: FontFaceSet }).fonts;
    fonts?.ready.then(read);
    window.addEventListener("resize", read);
    return () => window.removeEventListener("resize", read);
  }, [phrases]);

  useEffect(() => {
    if (reduced || phrases.length < 2) return;
    let visible = true;
    const io = new IntersectionObserver(
      (es) => (visible = es[0]?.isIntersecting ?? true)
    );
    if (wrap.current) io.observe(wrap.current);
    const t = window.setInterval(() => {
      if (!visible || document.hidden) return;
      setI((c) => {
        setPrev(c);
        return (c + 1) % phrases.length;
      });
    }, 3400);
    return () => {
      window.clearInterval(t);
      io.disconnect();
    };
  }, [reduced, phrases.length]);

  const letters = (s: string, out: boolean) =>
    s.split("").map((ch, k) => (
      <span
        key={k}
        className="hj-ch"
        style={{ animationDelay: (out ? k * 14 : 120 + k * 32) + "ms" }}
      >
        {ch}
      </span>
    ));

  return (
    <span
      className="hj-morph hj-serif"
      ref={wrap}
      style={widths[i] ? { width: widths[i] } : undefined}
      aria-live="off"
    >
      <span className="hj-measure" ref={measure} aria-hidden="true">
        {phrases.map((p) => (
          <span key={p}>{p}</span>
        ))}
      </span>
      {prev >= 0 && prev !== i && (
        <span key={"o" + prev + "-" + i} data-out="" aria-hidden="true">
          {letters(phrases[prev], true)}
        </span>
      )}
      <span key={"i" + i} data-in={prev >= 0 ? "" : undefined}>
        {prev >= 0 ? letters(phrases[i], false) : phrases[i]}
      </span>
    </span>
  );
}