import type { ReactNode } from 'react';
import '../styles/ide-workbench.css';

export function IdeWorkbench({ tool, command, children }: { tool: string; command: string; children: ReactNode }) {
  return (
    <section className="ide-bench" aria-label={tool}>
      <div className="ide-titlebar">
        <span className="ide-window-grip" aria-hidden="true"><i /><i /><i /></span>
        <span className="ide-tool">{tool}</span>
        <span className="ide-command"><span aria-hidden="true">❯ </span>{command}</span>
      </div>
      {children}
    </section>
  );
}
