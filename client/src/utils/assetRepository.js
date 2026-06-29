import {
  getSystemDetailSections,
  getSystemDetailTitle,
  getDatacenterDetailSections,
  getDatacenterDetailTitle,
} from './assetDetails';

function displayStatus(raw) {
  if (!raw) return '—';
  const s = String(raw);
  if (s === 'live') return 'Live';
  if (s === 'inactive') return 'Inactive';
  return s;
}

function daysUntil(dateStr) {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return null;
  return Math.ceil((d - new Date()) / (1000 * 60 * 60 * 24));
}

export function buildUnifiedAssets(systems = [], datacenter = [], software = []) {
  const rows = [];

  for (const s of systems) {
    rows.push({
      type: 'System',
      displayId: s.asset_id || `SYS-${s.work_station_id}`,
      backendId: s.work_station_id,
      name: s.hostname || s.asset_id || `System ${s.work_station_id}`,
      ip: s.ip_address,
      col3: s.make ? `${s.make}${s.model ? ` ${s.model}` : ''}` : s.model,
      col3Sub: s.os_name ? `OS: ${s.os_name}` : '',
      col4: s.assigned_user_name || s.current_group_assigned || '—',
      status: displayStatus(s.status),
      raw: s,
      amcExpiry: s.amc_expiry_date,
    });
  }

  for (const h of datacenter) {
    rows.push({
      type: 'Hardware',
      displayId: h.asset_id || `HW-${h.hardware_id}`,
      backendId: h.hardware_id,
      name: h.hardware_hostname || h.hardware_type || `Hardware ${h.hardware_id}`,
      ip: h.hardware_ip,
      col3: h.hardware_make ? `${h.hardware_make}${h.hardware_model ? ` ${h.hardware_model}` : ''}` : '—',
      col3Sub: h.hardware_type ? `Type: ${h.hardware_type}` : '',
      col4: h.hardware_description || h.description || '—',
      status: 'Live',
      raw: h,
      amcExpiry: h.amc_expiry_date,
    });
  }

  for (const sw of software) {
    const support = sw.supportContacts?.[0];
    rows.push({
      type: 'Software',
      displayId: `SW-${sw.software_id}`,
      backendId: sw.software_id,
      name: sw.software_name,
      ip: null,
      col3: sw.vendor_name,
      col3Sub: '',
      col4: sw.central_procurement_reference || '—',
      col4Sub: support
        ? `${support.support_type || 'Support'}: ${support.support_person_name || '—'}`
        : sw.remarks || '',
      status: sw.software_status || 'Active',
      raw: sw,
      amcExpiry: null,
    });
  }

  return rows;
}

export function computeMetrics(assets) {
  const counts = { System: 0, Hardware: 0, Software: 0 };
  let expiringAmc = 0;
  for (const a of assets) {
    counts[a.type] = (counts[a.type] || 0) + 1;
    if (a.amcExpiry) {
      const days = daysUntil(a.amcExpiry);
      if (days !== null && days >= 0 && days <= 30) expiringAmc += 1;
    }
  }
  return { counts, expiringAmc, total: assets.length };
}

export function filterAssets(assets, { typeFilter = '', search = '' }) {
  let list = assets;
  if (typeFilter && typeFilter !== 'All') {
    list = list.filter((a) => a.type === typeFilter);
  }
  const q = search.trim().toLowerCase();
  if (!q) return list;
  return list.filter((a) => {
    const hay = [
      a.type,
      a.displayId,
      a.name,
      a.ip,
      a.col3,
      a.col3Sub,
      a.col4,
      a.col4Sub,
      a.status,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    return hay.includes(q);
  });
}

export function getFormFields(type) {
  if (type === 'System') {
    return [
      { key: 'hostname', label: 'Hostname / Name' },
      { key: 'ip_address', label: 'IP Address' },
      { key: 'make', label: 'Make / Model' },
      { key: 'os_name', label: 'Operating System' },
      { key: 'processor_details', label: 'Processor (CPU)' },
      { key: 'ram_gb', label: 'RAM (GB)', type: 'number' },
      { key: 'assigned_user_name', label: 'Assigned User' },
      {
        key: 'status',
        label: 'Status',
        type: 'select',
        options: ['live', 'inactive'],
      },
    ];
  }
  if (type === 'Hardware') {
    return [
      { key: 'hardware_hostname', label: 'Hostname / Name' },
      { key: 'hardware_ip', label: 'IP Address' },
      { key: 'hardware_make', label: 'Make / Model' },
      { key: 'hardware_type', label: 'Hardware Category' },
      { key: 'hardware_description', label: 'Technical Specs', type: 'textarea', fullWidth: true },
      { key: 'location', label: 'Location' },
    ];
  }
  return [
    { key: 'software_name', label: 'Software Name' },
    { key: 'vendor_name', label: 'Vendor' },
    { key: 'software_category', label: 'Category' },
    { key: 'central_procurement_reference', label: 'Licenses' },
    { key: 'remarks', label: 'Support Level', type: 'textarea', rows: 2 },
    {
      key: 'software_status',
      label: 'Status',
      type: 'select',
      options: ['Active', 'Deprecated', 'Retired'],
    },
  ];
}

export function rowToFormInitial(row) {
  if (!row) return {};
  const { type, raw } = row;
  if (type === 'System') return { ...raw };
  if (type === 'Hardware') return { ...raw };
  return {
    software_name: raw.software_name,
    vendor_name: raw.vendor_name,
    software_category: raw.software_category,
    central_procurement_reference: raw.central_procurement_reference,
    remarks: raw.remarks,
    software_status: raw.software_status,
  };
}

export function getDetailForRow(row) {
  if (!row) return { title: '', sections: [] };
  if (row.type === 'System') {
    return { title: getSystemDetailTitle(row.raw), sections: getSystemDetailSections(row.raw) };
  }
  if (row.type === 'Hardware') {
    return { title: getDatacenterDetailTitle(row.raw), sections: getDatacenterDetailSections(row.raw) };
  }
  const sw = row.raw;
  const sections = [
    {
      title: 'Software catalog',
      items: [
        { label: 'Name', value: sw.software_name },
        { label: 'Vendor', value: sw.vendor_name },
        { label: 'Category', value: sw.software_category },
        { label: 'Status', value: sw.software_status },
        { label: 'Licenses', value: sw.central_procurement_reference },
        { label: 'Support / remarks', value: sw.remarks },
        { label: 'Description', value: sw.description },
      ],
    },
  ];
  if (sw.versions?.length) {
    sections.push({
      title: 'Versions',
      items: sw.versions.flatMap((v, i) => [
        { label: `Version ${i + 1}`, value: v.version_number },
        { label: 'Status', value: v.version_status },
      ]),
    });
  }
  return { title: sw.software_name, sections };
}

export function statusClass(status) {
  const s = (status || '').toLowerCase();
  if (s === 'live' || s === 'active') return 'status-live';
  if (s === 'maintenance' || s === 'deprecated') return 'status-warn';
  return 'status-offline';
}
