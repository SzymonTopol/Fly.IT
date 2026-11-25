import { useState } from "react";

export function TopPanel() {
    const [isOpen, setIsOpen] = useState(true);

    return (
        <header className={`top-panel ${isOpen ? '' : 'closed'}`}>
      <div style={{ color: '#94a3b8', fontSize: '0.875rem' }}>
        Flight HUD placeholder
      </div>

      <button
        type="button"
        className="top-panel-toggle"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? 'Hide top panel' : 'Show top panel'}
      >
        {isOpen ? '▴' : '▾'}
      </button>
    </header>
  );
}