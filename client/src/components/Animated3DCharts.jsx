import React, { useMemo } from 'react';
import ReactECharts from 'echarts-for-react';
import 'echarts-gl';

export default function Animated3DCharts({ statusData = [], hwData = [], charts = {} }) {
  // detect theme from html attribute set by ThemeProvider
  const theme = (typeof document !== 'undefined' && document.documentElement.getAttribute('data-theme')) || 'light';
  const isLight = theme === 'light';
  const textColor = isLight ? '#0f172a' : '#e6eef8';
  const mutedColor = isLight ? '#64748b' : '#94a3b8';
  const tooltipBg = isLight ? 'rgba(255,255,255,0.95)' : 'rgba(8,12,20,0.92)';

  const pieOption = useMemo(() => {
    const total = (statusData || []).reduce((s, d) => s + (d?.value || 0), 0);
    // build a list of example hosts (from charts.resourceUsage) for hover details
    const sampleHosts = (charts.resourceUsage || []).slice(0, 3).map((r) => r.name).join(', ');
    return {
      tooltip: {
        trigger: 'item',
        formatter: function (params) {
          const pct = params.percent != null ? `${params.percent}%` : '';
          const hosts = sampleHosts ? `<div style="margin-top:6px;color:${mutedColor};font-size:12px">Examples: ${sampleHosts}</div>` : '';
          return `<div style="color:${textColor};font-weight:700">${params.name}</div><div style="color:${mutedColor};margin-top:4px">Count: ${params.value} • ${pct}</div>${hosts}`;
        },
        backgroundColor: tooltipBg,
        textStyle: { color: textColor },
        padding: 10,
        extraCssText: 'box-shadow: 0 8px 24px rgba(2,6,23,0.6); border-radius: 10px;'
      },
      series: [
        {
          name: 'Status',
          type: 'pie',
          radius: ['40%', '70%'],
          avoidLabelOverlap: false,
          itemStyle: {
            borderRadius: 8,
            borderColor: isLight ? '#fff' : '#0b1220',
            borderWidth: 2,
            shadowBlur: 28,
            shadowColor: isLight ? 'rgba(15,23,42,0.12)' : 'rgba(0,0,0,0.6)'
          },
          label: { show: false },
          emphasis: { label: { show: true, fontSize: 14, fontWeight: '700', color: textColor } },
          data: statusData,
          animationDuration: 900,
          animationEasing: 'cubicOut'
        }
      ],
      graphic: [
        {
          type: 'text',
          left: 'center',
          top: '45%',
          style: {
            text: String(total),
            textAlign: 'center',
            fontSize: 20,
            fontWeight: 700,
            fill: textColor,
            opacity: 0.95
          }
        }
      ]
    };
  }, [statusData, isLight, textColor, tooltipBg]);

  const bar3DOption = useMemo(() => {
    const names = (hwData || []).map((d) => d.name || d.label || '');
    const values = (hwData || []).map((d) => d.value || 0);
    const data3D = names.map((n, i) => [i, values[i], 0]);
    return {
      tooltip: {
        formatter: function (params) {
          const idx = params.value[0];
          const val = params.value[1];
          const label = names[idx] || '—';
          // try to find a matching resourceUsage entry for extra metrics
          const ru = (charts.resourceUsage || []).find((r) => r.name === label) || null;
          const metrics = ru ? `<div style="margin-top:6px;color:${mutedColor};font-size:12px">CPU: ${ru.cpu ?? '—'}% &nbsp; RAM: ${ru.ram ?? '—'}%</div>` : '';
          return `<div style="color:${textColor};font-weight:700">${label}</div><div style="color:${mutedColor};margin-top:4px">Count: ${val}</div>${metrics}`;
        },
        backgroundColor: tooltipBg,
        textStyle: { color: textColor },
        extraCssText: 'box-shadow: 0 8px 24px rgba(2,6,23,0.6); border-radius: 10px; padding: 8px 10px;'
      },
      xAxis3D: { type: 'category', data: names, axisLabel: { color: mutedColor }, axisLine: { lineStyle: { color: mutedColor } } },
      yAxis3D: { type: 'value', axisLabel: { color: mutedColor }, axisLine: { lineStyle: { color: mutedColor } } },
      zAxis3D: { type: 'category', data: [''], axisLabel: { color: mutedColor } },
      grid3D: {
        boxWidth: 100,
        boxDepth: 40,
        viewControl: { autoRotate: true, autoRotateSpeed: 6, alpha: 30, beta: 20 },
        light: { main: { intensity: isLight ? 1.2 : 0.9, shadow: true }, ambient: { intensity: isLight ? 0.4 : 0.6 } }
      },
      series: [
        {
          type: 'bar3D',
          data: data3D,
          shading: 'lambert',
          barSize: 20,
          bevelSize: 0.3,
          itemStyle: { color: isLight ? '#3b82f6' : '#60a5fa' },
          animationDuration: 1200,
          animationEasing: 'cubicOut'
        }
      ]
    };
  }, [hwData, isLight, textColor, tooltipBg, mutedColor]);

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
      <div style={{ background: 'var(--bg-card)', padding: 12, borderRadius: 10 }}>
        <ReactECharts option={pieOption} style={{ height: 260 }} notMerge={true} lazyUpdate={true} />
      </div>
      <div style={{ background: 'var(--bg-card)', padding: 12, borderRadius: 10 }}>
        <ReactECharts option={bar3DOption} style={{ height: 260 }} notMerge={true} lazyUpdate={true} />
      </div>
    </div>
  );
}
