// Each component shares a shallow axonometric projection and a common registration point.
export function ArchitectureGlyph({ kind }: { kind: string }) {
  const paper = '#faf4e5', face = '#ded2ad', side = '#a69872', ink = '#393b31';
  return (
    <g stroke={ink} strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round">
      {kind === 'browser' && <>
        <path d="M-44 -29 -31 -36 39 -22 27 21 -45 7Z" fill={side} />
        <path d="M-44 -29 28 -15 18 22 -53 8Z" fill={face} />
        <path d="M-39 -22 21 -10 14 15 -46 3Z" fill="#718981" />
        <path d="m-41 -15 60 12" stroke={ink} />
        <path d="m-34 -8 18 4m-20 1 11 2m6 1 14 3" stroke={paper} />
        <path d="m-53 8 71 14 12 3 -28 17 -72 -16Z" fill={paper} />
        <path d="m-70 26 72 16 28 -17 0 5 -28 17 -72 -16Z" fill={side} />
        <path d="m-49 13 52 11 -13 8 -52 -11Z" fill={face} />
        <path d="m-47 18 37 8m-30 -10 -7 4m18 -2 -7 5m17 -2 -6 4" strokeWidth="1" />
      </>}
      {kind === 'network' && <>
        <path d="m-46 4 35 -18 57 11 -34 20Z" fill={paper} />
        <path d="m-46 4 58 13 0 14 -58 -13Z" fill={face} />
        <path d="m12 17 34 -20 0 15 -34 19Z" fill={side} />
        <path d="m-35 0 4 -29 4 1 -1 26m62 -1 5 -28 4 1 -2 25" fill={side} />
        <path d="m-23 1 23 5m-27 -2 23 5m-26 -2 22 5" strokeWidth="1.3" />
        {[-34,-22,-10,2].map(x => <circle key={x} cx={x} cy={14 + x*.22} r="1.6" fill="#527767" />)}
      </>}
      {kind === 'identity' && <>
        <path d="m-23 -6 0 -14c0 -30 41 -26 41 4v12l-8 -1v-12c0 -18 -25 -20 -25 0v13Z" fill={face} />
        <path d="m-28 -7 15 -8 44 10 -14 8Z" fill={paper} />
        <path d="m-28 -7 45 10 0 37 -45 -11Z" fill="#d4ad62" />
        <path d="m17 3 14 -8 0 36 -14 9Z" fill={side} />
        <path d="M0 13a4 4 0 1 0-7 2l-2 8 8 2 -2-9Z" fill={ink} />
      </>}
      {kind === 'data' && <>
        {[20,3,-14].map(y => <g key={y} transform={'translate(0 '+y+')'}>
          <path d="M-36 -3C-36 -16 36 -16 36 -3v13c0 16 -72 16 -72 0Z" fill={y === 3 ? '#91a696' : '#b7c6af'} />
          <ellipse cx="0" cy="-3" rx="36" ry="11" fill="#e0e6d4" />
          <path d="m-27 8 0 3m5 -2 0 3" strokeWidth="1.2" />
        </g>)}
        <ellipse cy="-17" rx="23" ry="5.5" fill="none" stroke="#879482" />
      </>}
      {kind === 'ai-review' && <>
        {[14,0,-14].map((y,i) => <g key={y} transform={'translate(0 '+y+')'}>
          <path d="m-36 -5 21 -13 54 11 -22 14Z" fill={paper} />
          <path d="m-36 -5 53 12 0 11 -53 -12Z" fill={i===2 ? '#9cafaa' : face} />
          <path d="m17 7 22 -14 0 11 -22 14Z" fill={side} />
          <path d="m-29 2 5 1m5 1 4 1m18 4 6 1" />
        </g>)}
      </>}
      {kind === 'packaging' && <>
        <path d="m-36 -12 31 -17 42 11 -30 19Z" fill="#dfc38e" />
        <path d="m-36 -12 43 13 0 35 -43 -14Z" fill="#c9a56b" />
        <path d="m7 1 30 -19 0 35 -30 19Z" fill="#ad8b58" />
        <path d="m-23 -19 8 -4 43 12 -8 5Z" fill={paper} />
        <path d="m20 -6 8 -5 0 12 -8 5Z" fill={face} />
        <path d="m-28 6 18 5 0 10 -18 -5Z" fill={paper} />
        <path d="m-24 11 10 3" strokeWidth="1" />
      </>}
      {kind === 'deployment' && <>
        <path d="m-41 18 32 -17 51 11 -32 18Z" fill={face} />
        <path d="m-41 18 51 12 32 -18v6L10 36l-51 -12Z" fill={side} />
        <path d="M-27 12c-17 -4 -16 -24 -2 -27 2 -20 27 -23 35 -9 13 -4 24 4 24 17 14 1 17 20 5 25l-9 4Z" fill={side} />
        <path d="M-31 14c-16 -3 -17 -23 -3 -27 2 -19 26 -22 35 -8 12 -4 23 5 23 16 14 1 15 20 4 24Z" fill="#e6e6d8" />
        <path d="m-4 9 0 -19m-7 6 7 -6 7 9" fill="none" stroke="#617c6d" strokeWidth="2.5" />
      </>}
    </g>
  );
}
