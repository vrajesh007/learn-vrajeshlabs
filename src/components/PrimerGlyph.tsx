import { ArchitectureGlyph } from './ArchitectureGlyph';

function Wristband() {
  return <g stroke="#453d30" strokeWidth="1.7" strokeLinejoin="round">
    <path d="M-44 2c0-27 50-43 76-25 13 9 14 22 6 35L29 28C13 45-31 40-41 23Z" fill="#b38b56"/>
    <path d="M-40 0c14-21 49-27 67-18 12 6 14 14 10 23C28-9-14-6-35 14Z" fill="#f6e7c9"/>
    <path d="M-43 0c0 20 36 28 66 13l14-8-6 21C8 45-32 40-42 23Z" fill="#dbbb81"/>
    <path d="m-24 13 23 6-2 13-23-7Z" fill="#f9f2df"/>
    <path d="m-21 18 14 4m-15-1 10 3" />
    <circle cx="16" cy="23" r="2" fill="#625742"/><circle cx="24" cy="20" r="2" fill="#625742"/>
  </g>;
}

const hardware: Record<string,string> = { build:'packaging', browser:'browser', server:'ai-review', database:'data' };

export function PrimerGlyph({ kind }: { kind: string }) {
  return <svg className="primer-glyph" viewBox="-78 -49 156 100" aria-hidden="true">
    {hardware[kind] && <ArchitectureGlyph kind={hardware[kind]} />}
    {(kind === 'wire' || kind === 'goldfish-http') && <Wristband />}
    {kind === 'two-computers' && <>
      <path d="M-21 4 Q0 -7 23 4" fill="none" stroke="#77725e" strokeDasharray="3 3"/>
      <g transform="translate(-32 0) scale(.53)"><ArchitectureGlyph kind="browser"/></g>
      <g transform="translate(36 0) scale(.7)"><ArchitectureGlyph kind="ai-review"/></g>
    </>}
    {kind === 'recipe-to-box' && <g stroke="#484434" strokeWidth="1.6" strokeLinejoin="round">
      <path d="m-59 -23 32 4 9 10-6 39-36-7Z" fill="#f9f4e6"/><path d="m-29 -19-2 10 13 1m-32 4 21 4m-22 4 14 3m-15 4 23 4" fill="none"/>
      <path d="M-13 3H5m-4-4 5 4-5 4" fill="none"/>
      <g transform="translate(36 1) scale(.75)"><ArchitectureGlyph kind="packaging"/></g>
    </g>}
    {kind === 'filing-cabinet' && <g stroke="#393e35" strokeWidth="1.7" strokeLinejoin="round">
      <path d="m-31-30 17-9 47 8-17 11Z" fill="#dce4ce"/><path d="m16-20 17-11v64l-17 12Z" fill="#839685"/><path d="m-31-30 47 10v65l-47-11Z" fill="#b8c6af"/>
      {[-24,-4,16].map(y=><g key={y} transform={`translate(0 ${y})`}><path d="m-26 0 36 8v15l-36-8Z" fill="#dce4ce"/><path d="m-15 6 13 3v3l-13-3Z" fill="#a99a76"/></g>)}
    </g>}
    {kind === 'vibe-coding-gap' && <g stroke="#393e35" strokeWidth="2" strokeLinejoin="round">
      <path d="m-53-26 73 8v49l-73-8Z" fill="#e8dfc8"/><path d="m-46-16 58 7v31l-58-7Z" fill="#54655a"/>
      <path d="m-37-6 6 5-7 4m11 2 14 2" fill="none" stroke="#efe4c7"/>
      <path d="m15 2 28 4 8 9-3 25-33-5Z" fill="#f2eedc"/><path d="m21 20 6 7 13-13" fill="none" stroke="#466951" strokeWidth="3"/>
    </g>}
  </svg>;
}
