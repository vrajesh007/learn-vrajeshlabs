import { useEffect, useRef, useState } from 'react';
import type { BundleChunk, BundleStats } from '../lib/engines';

interface Rect { x: number; y: number; width: number; height: number }

function squarify(chunks: BundleChunk[], width: number, height: number) {
  const total = chunks.reduce((sum, chunk) => sum + chunk.kb, 0);
  const items = chunks.filter(chunk => chunk.kb > 0)
    .map(chunk => ({ id: chunk.id, area: chunk.kb * width * height / total }))
    .sort((a, b) => b.area - a.area);
  const bounds: Rect = { x: 0, y: 0, width, height };
  const result: Record<string, Rect> = {};
  while (items.length) {
    const vertical = bounds.width >= bounds.height;
    const side = vertical ? bounds.height : bounds.width;
    // Fill a strip until the next item would worsen its least square rectangle.
    const row = [items.shift()!];
    let sum = row[0].area;
    const worstRatio = (area: number, smallest: number) => Math.max(
      side ** 2 * row[0].area / area ** 2,
      area ** 2 / (side ** 2 * smallest),
    );
    while (items.length && worstRatio(sum + items[0].area, items[0].area) <= worstRatio(sum, row[row.length - 1].area)) {
      sum += items[0].area;
      row.push(items.shift()!);
    }
    const thickness = sum / side;
    let offset = 0;
    for (const item of row) {
      const length = item.area / thickness;
      result[item.id] = vertical
        ? { x: bounds.x, y: bounds.y + offset, width: thickness, height: length }
        : { x: bounds.x + offset, y: bounds.y, width: length, height: thickness };
      offset += length;
    }
    if (vertical) {
      bounds.x += thickness;
      bounds.width -= thickness;
    } else {
      bounds.y += thickness;
      bounds.height -= thickness;
    }
  }
  return result;
}

const names: Record<string, string> = {
  editor: 'Rich editor', dates: 'Date locales', icons: 'Icons', app: 'CampusHub', env: 'Config',
};

export function BundleTreemap({ stats }: { stats: BundleStats }) {
  const stage = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 720, height: 280 });
  const [selected, select] = useState<string | null>(null);
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (width && height) setSize({ width, height });
    });
    if (stage.current) observer.observe(stage.current);
    return () => observer.disconnect();
  }, []);
  const rects = squarify(stats.chunks, size.width, size.height);
  const inspected = stats.chunks.find(c => c.id === selected && c.kb);
  return (
    <div className="bundle-atlas">
      <div className="ide-section-head">
        <h2>Bundle composition</h2>
        <output aria-live="polite">{stats.totalKb} KB <span>/ first load</span></output>
      </div>
      <div className="bundle-map" ref={stage} role="group" aria-label="Bundle chunks by size">
        {stats.chunks.map(chunk => {
          const rect = rects[chunk.id] ?? { x: size.width, y: size.height, width: 0, height: 0 };
          return <button key={chunk.id} type="button" className={`bundle-tile bundle-tile--${chunk.id}`}
            aria-label={`${chunk.label}, ${chunk.kb} KB. ${chunk.note}`} aria-pressed={chunk.id === inspected?.id}
            disabled={!chunk.kb} onClick={() => select(chunk.id)} title={`${chunk.label} · ${chunk.kb} KB`}
            style={{ left: rect.x, top: rect.y, width: rect.width, height: rect.height }}>
            <span className="bundle-tile__small">{chunk.kb}</span>
            <span className="bundle-tile__label">{names[chunk.id]}</span>
            <strong>{chunk.kb}<small> KB</small></strong>
          </button>;
        })}
      </div>
      <div className="bundle-legend" aria-label="Inspect a module">
        {stats.chunks.filter(c => c.kb).map(c => <button key={c.id} type="button"
          aria-pressed={inspected?.id === c.id} onClick={() => select(c.id)}>
          <i className={`bundle-swatch bundle-tile--${c.id}`} />{names[c.id]} <b>{c.kb} KB</b>
        </button>)}
      </div>
      {inspected && <p className="bundle-inspect" role="status"><b>{inspected.label}</b> · {inspected.note}</p>}
    </div>
  );
}
