import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'asset_portal_layout_chrome';

function readStored() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { sidebarCollapsed: false, bottomPanelExpanded: true };
    const parsed = JSON.parse(raw);
    return {
      sidebarCollapsed: Boolean(parsed.sidebarCollapsed),
      bottomPanelExpanded: parsed.bottomPanelExpanded !== false,
    };
  } catch {
    return { sidebarCollapsed: false, bottomPanelExpanded: true };
  }
}

const LayoutChromeContext = createContext(null);

export function LayoutChromeProvider({ children }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() => readStored().sidebarCollapsed);
  const [bottomPanelExpanded, setBottomPanelExpanded] = useState(() => readStored().bottomPanelExpanded);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ sidebarCollapsed, bottomPanelExpanded })
      );
    } catch {
      /* ignore */
    }
  }, [sidebarCollapsed, bottomPanelExpanded]);

  const toggleSidebar = useCallback(() => setSidebarCollapsed((c) => !c), []);
  const toggleBottomPanel = useCallback(() => setBottomPanelExpanded((e) => !e), []);

  const value = useMemo(
    () => ({
      sidebarCollapsed,
      bottomPanelExpanded,
      toggleSidebar,
      toggleBottomPanel,
      setSidebarCollapsed,
      setBottomPanelExpanded,
    }),
    [sidebarCollapsed, bottomPanelExpanded, toggleSidebar, toggleBottomPanel]
  );

  return <LayoutChromeContext.Provider value={value}>{children}</LayoutChromeContext.Provider>;
}

export function useLayoutChrome() {
  const ctx = useContext(LayoutChromeContext);
  if (!ctx) throw new Error('useLayoutChrome must be used within LayoutChromeProvider');
  return ctx;
}
