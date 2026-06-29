const extraSoftware = [
  {
    name: 'Microsoft 365',
    version: 'Current channel',
    license: 'Enterprise',
    category: 'Productivity',
    publisher: 'Microsoft',
    remarks: 'Microsoft 365 apps for enterprise users.',
  },
  {
    name: 'Symantec Endpoint Protection',
    version: '14.3',
    license: 'Corporate',
    category: 'Security',
    publisher: 'Broadcom',
    remarks: 'Endpoint protection — managed by security team.',
  },
  {
    name: 'SAP GUI',
    version: '8.0',
    license: 'ONGC standard',
    category: 'Business',
    publisher: 'SAP',
    remarks: 'SAP client for business applications.',
  },
  {
    name: 'Google Chrome',
    version: '125.0',
    license: 'Standard',
    category: 'Browser',
    publisher: 'Google',
    remarks: 'Approved corporate browser.',
  },
  {
    name: 'Zoom Workplace',
    version: '6.0',
    license: 'Licensed',
    category: 'Collaboration',
    publisher: 'Zoom',
    remarks: 'Video conferencing for meetings.',
  },
];

export function buildUserSoftwareRows(systems, catalog = [], employeeOnly = true, forSystem = null) {
  const targetSystems = forSystem ? [forSystem] : systems || [];

  const samRows = employeeOnly
    ? []
    : (catalog || []).map((s) => ({
        id: `sam-${s.software_id}`,
        type: 'sam',
        name: s.software_name,
        version: (s.versions || []).map((v) => v.version_number).join(', ') || '—',
        license: s.central_procurement_reference || s.software_category,
        host: s.vendor_name,
        category: s.software_category || 'Catalog',
        publisher: s.vendor_name || '—',
        remarks: s.description || s.remarks || '—',
        sam: s,
      }));

  const fromOs = targetSystems.map((s) => ({
    id: `ws-${s.work_station_id}`,
    type: 'workstation',
    name: s.os_name ? `${s.os_name} (platform)` : 'Operating system',
    version: s.os_version || '—',
    license: `Asset ${s.asset_id}`,
    host: s.hostname,
    category: 'Operating system',
    publisher: s.make ? `${s.make} platform` : '—',
    remarks: `Installed on ${s.hostname}. ${[s.make, s.model].filter(Boolean).join(' ') || 'Workstation'}.`,
    system: s,
  }));

  const packages = targetSystems.flatMap((sys) =>
    extraSoftware.map((s, i) => ({
      id: `pkg-${sys.work_station_id}-${i}`,
      type: 'package',
      name: s.name,
      version: s.version,
      license: s.license,
      host: sys.hostname,
      category: s.category,
      publisher: s.publisher,
      remarks: s.remarks,
    }))
  );

  return [...fromOs, ...packages, ...samRows];
}

export function getSoftwareDetailLines(row) {
  if (!row) return [];
  return [
    { label: 'Category', value: row.category || '—' },
    { label: 'Publisher', value: row.publisher || '—' },
    { label: 'Version', value: row.version || '—' },
    { label: 'License', value: row.license || '—' },
    { label: 'Host', value: row.host || '—' },
    { label: 'Notes', value: row.remarks || '—' },
  ];
}
