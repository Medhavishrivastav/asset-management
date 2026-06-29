import { useEffect, useState } from 'react';
import { ChevronUp, ChevronDown, Activity } from 'lucide-react';
import { api } from '../api/client';
import { useLayoutChrome } from '../context/LayoutChromeContext';
import SystemHealthBar from './SystemHealthBar';

/** Expandable bottom panel with drawer animation — system health metrics */
export default function ExpandableBottomPanel() {
  const { bottomPanelExpanded, toggleBottomPanel } = useLayoutChrome();
  const [healthBar, setHealthBar] = useState(null);

  useEffect(() => {
    const load = () => {
      api.getSystemHealth().then((d) => setHealthBar(d?.healthBar || null)).catch(() => {});
    };
    load();
    const id = setInterval(load, 30000);
    return () => clearInterval(id);
  }, []);

  const healthy = healthBar?.healthy;
  const critical = healthBar?.critical ?? 0;

  return (
    <section
      className={`expandable-bottom-panel ${bottomPanelExpanded ? 'is-expanded' : 'is-collapsed'}`}
      aria-label="Expandable bottom panel"
    >
      <button
        type="button"
        className="bottom-panel-toggle"
        onClick={toggleBottomPanel}
        aria-expanded={bottomPanelExpanded}
        aria-controls="bottom-panel-drawer"
        title={bottomPanelExpanded ? 'Collapse expandable bottom panel' : 'Expand expandable bottom panel'}
      >
        <Activity size={16} aria-hidden />
        <span className="bottom-panel-toggle-label">System health</span>
        <span className="bottom-panel-toggle-hint">
          {healthy ? 'Healthy' : 'Warning'}
          {critical > 0 ? ` · ${critical} critical` : ''}
        </span>
        <span className="bottom-panel-toggle-action">
          {bottomPanelExpanded ? 'Collapse' : 'Expand'}
        </span>
        {bottomPanelExpanded ? (
          <ChevronDown size={18} className="bottom-panel-chevron" aria-hidden />
        ) : (
          <ChevronUp size={18} className="bottom-panel-chevron" aria-hidden />
        )}
      </button>

      <div id="bottom-panel-drawer" className="bottom-panel-drawer">
        <SystemHealthBar healthBar={healthBar || {}} variant="embedded" />
      </div>
    </section>
  );
}
