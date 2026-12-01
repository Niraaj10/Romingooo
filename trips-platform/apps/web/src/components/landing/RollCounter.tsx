const STRIP = "01234567890123456789".split("").map((c, i) => (
    <span key={i}>{c}</span>
  ));
  
  export function RollCounter({
    value,
    on,
    delay = 0,
  }: {
    value: string;
    on: boolean;
    delay?: number;
  }) {
    let k = 0;
  
    return (
      <span className="hj-roll" aria-label={value} role="text">
        {value.split("").map((ch, i) => {
          if (!/\d/.test(ch)) {
            return (
              <span key={i} aria-hidden="true">
                {ch}
              </span>
            );
          }
          const at = k++;
          return (
            <span key={i} className="hj-col" aria-hidden="true">
              <span
                className="hj-strip"
                style={{
                  transform: "translateY(" + (on ? -(10 + +ch) : 0) + "em)",
                  transitionDelay: delay + at * 110 + "ms",
                }}
              >
                {STRIP}
              </span>
            </span>
          );
        })}
      </span>
    );
  }