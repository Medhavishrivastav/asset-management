import { useMemo } from 'react';
import { useTheme } from '../context/ThemeContext';

/** Theme-aware props for Recharts <Tooltip /> — must use Tooltip directly, not a wrapper. */
export function useChartTooltipProps(overrides = {}) {
  const { theme } = useTheme();
  const isLight = theme === 'light';

  return useMemo(
    () => ({
      contentStyle: {
        background: isLight ? '#ffffff' : '#0d1424',
        border: isLight ? '1px solid #e2e8f0' : '1px solid #334155',
        borderRadius: 8,
        boxShadow: isLight
          ? '0 4px 16px rgba(15, 23, 42, 0.12)'
          : '0 8px 24px rgba(0, 0, 0, 0.35)',
        color: isLight ? '#0f172a' : '#f1f5f9',
        fontSize: '0.78rem',
        padding: '8px 12px',
        ...overrides.contentStyle,
      },
      labelStyle: {
        color: isLight ? '#0f172a' : '#f1f5f9',
        fontWeight: 600,
        marginBottom: 4,
        ...overrides.labelStyle,
      },
      itemStyle: {
        color: isLight ? '#334155' : '#e2e8f0',
        padding: '2px 0',
        ...overrides.itemStyle,
      },
      ...overrides,
    }),
    [isLight, overrides]
  );
}
