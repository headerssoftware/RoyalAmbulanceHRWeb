const BEAT = 'h54l9-12 9 12h12l7 9 12-54 13 66 9-21h13l11-15 11 15h30';
const LINE = `M0 52${BEAT}${BEAT}${BEAT}`;

/** Heart-monitor line: a pulse of light travels along a faint trace. Animation is in index.css. */
export function Heartbeat() {
  return (
    <svg viewBox="0 0 570 82" className="mt-5 block w-full max-w-md" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={LINE} stroke="#fff" strokeOpacity="0.22" strokeWidth="2" />
      <path className="scene-pulse" d={LINE} pathLength={100} stroke="#ffd873" strokeOpacity="0.35" strokeWidth="8" strokeDasharray="22 100" />
      <path className="scene-pulse" d={LINE} pathLength={100} stroke="#fff3c4" strokeWidth="3" strokeDasharray="22 100" />
    </svg>
  );
}
