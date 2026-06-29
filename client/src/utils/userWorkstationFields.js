import { formatFieldValue } from './assetDetails';

function fieldsFromKeys(row, keys) {
  if (!row) return [];
  return keys.map(({ key, label }) => ({
    label,
    value: formatFieldValue(row[key], key),
  }));
}

const HARDWARE_SPEC_KEYS = [
  { key: 'asset_id', label: 'Asset tag' },
  { key: 'census_number', label: 'Census number' },
  { key: 'serial_number', label: 'Serial number' },
  { key: 'service_tag', label: 'Service tag' },
  { key: 'make', label: 'Make' },
  { key: 'model', label: 'Model' },
  { key: 'processor_details', label: 'Processor' },
  { key: 'ram_gb', label: 'Installed RAM' },
  { key: 'storage_gb', label: 'Storage capacity' },
  { key: 'graphic_card_details', label: 'Graphics' },
  { key: 'mac_address', label: 'MAC address' },
];

const HARDWARE_HEALTH_KEYS = [
  { key: 'cpu_usage_percent', label: 'CPU usage' },
  { key: 'ram_usage_percent', label: 'RAM usage' },
  { key: 'disk_usage_percent', label: 'Disk usage' },
  { key: 'temperature', label: 'Temperature' },
];

const HARDWARE_WARRANTY_KEYS = [
  { key: 'warranty_applicability', label: 'Warranty applicable' },
  { key: 'warranty_expiry_date', label: 'Warranty expiry' },
  { key: 'amc_applicability', label: 'AMC applicable' },
  { key: 'amc_expiry_date', label: 'AMC expiry' },
];

const SYSTEM_KEYS = [
  { key: 'ip_address', label: 'IP address' },
  { key: 'status', label: 'Status' },
  { key: 'location', label: 'Location' },
  { key: 'current_group_assigned', label: 'Group assigned' },
  { key: 'boot_time', label: 'Last boot' },
  { key: 'last_pm_date', label: 'Last PM date' },
];

export function getUserSystemFields(row) {
  if (!row) return [];
  const os = [row.os_name, row.os_version].filter(Boolean).join(' ') || '—';
  return [
    { label: 'Device name', value: row.hostname || '—' },
    { label: 'Hostname', value: row.hostname || '—' },
    { label: 'Operating system', value: os },
    ...fieldsFromKeys(row, SYSTEM_KEYS),
  ];
}

export function getUserHardwareSpecFields(row) {
  return fieldsFromKeys(row, HARDWARE_SPEC_KEYS);
}

export function getUserHardwareHealthFields(row) {
  return fieldsFromKeys(row, HARDWARE_HEALTH_KEYS);
}

export function getUserHardwareWarrantyFields(row) {
  return fieldsFromKeys(row, HARDWARE_WARRANTY_KEYS);
}

export function getHardwareUsageMetrics(row) {
  if (!row) return [];
  return [
    { label: 'CPU', value: Number(row.cpu_usage_percent) || 0, color: '#3b82f6' },
    { label: 'RAM', value: Number(row.ram_usage_percent) || 0, color: '#10b981' },
    { label: 'Disk', value: Number(row.disk_usage_percent) || 0, color: '#f59e0b' },
  ];
}
