import { formatDateTimeMedium } from './dateTime';

export function formatFieldValue(value, key = '') {
  if (value === null || value === undefined || value === '') return '—';
  if (typeof value === 'boolean') return value ? 'Yes' : 'No';
  if (key.includes('date') || key.includes('_at')) {
    const formatted = formatDateTimeMedium(value);
    return formatted === '—' ? String(value) : formatted;
  }
  if (typeof value === 'number' && key.includes('percent')) return `${value}%`;
  if (typeof value === 'number' && key.endsWith('_gb')) return `${value} GB`;
  return String(value);
}

function itemsFromKeys(row, keys) {
  return keys.map(({ key, label }) => ({ label, value: formatFieldValue(row[key], key) }));
}

const SYSTEM_IDENTITY = [
  { key: 'work_station_id', label: 'System ID' },
  { key: 'asset_id', label: 'Asset ID' },
  { key: 'census_number', label: 'Census number' },
  { key: 'hostname', label: 'Hostname' },
  { key: 'ip_address', label: 'IP address' },
  { key: 'status', label: 'Status' },
  { key: 'location', label: 'Location' },
  { key: 'current_group_assigned', label: 'Group assigned' },
  { key: 'assigned_user_name', label: 'Assigned user' },
  { key: 'employee_id', label: 'ID' },
];

const SYSTEM_HARDWARE = [
  { key: 'make', label: 'Make' },
  { key: 'model', label: 'Model' },
  { key: 'serial_number', label: 'Serial number' },
  { key: 'service_tag', label: 'Service tag' },
  { key: 'mac_address', label: 'MAC address' },
  { key: 'ram_gb', label: 'RAM' },
  { key: 'storage_gb', label: 'Storage' },
  { key: 'processor_details', label: 'Processor' },
  { key: 'graphic_card_details', label: 'Graphics' },
];

const SYSTEM_OS = [
  { key: 'os_name', label: 'OS name' },
  { key: 'os_version', label: 'OS version' },
];

const SYSTEM_HEALTH = [
  { key: 'temperature', label: 'Temperature (°C)' },
  { key: 'cpu_usage_percent', label: 'CPU usage' },
  { key: 'ram_usage_percent', label: 'RAM usage' },
  { key: 'disk_usage_percent', label: 'Disk usage' },
  { key: 'boot_time', label: 'Last boot' },
  { key: 'last_pm_date', label: 'Last PM date' },
];

const SYSTEM_WARRANTY = [
  { key: 'warranty_applicability', label: 'Warranty applicable' },
  { key: 'warranty_expiry_date', label: 'Warranty expiry' },
  { key: 'amc_applicability', label: 'AMC applicable' },
  { key: 'amc_expiry_date', label: 'AMC expiry' },
  { key: 'documents_folder_path', label: 'Documents folder' },
  { key: 'description', label: 'Description' },
];

const DC_IDENTITY = [
  { key: 'hardware_id', label: 'Hardware ID' },
  { key: 'asset_id', label: 'Asset ID' },
  { key: 'census_number', label: 'Census number' },
  { key: 'hardware_type', label: 'Type' },
  { key: 'hardware_hostname', label: 'Hostname' },
  { key: 'hardware_ip', label: 'IP address' },
  { key: 'location', label: 'Location' },
];

const DC_SPECS = [
  { key: 'hardware_make', label: 'Make' },
  { key: 'hardware_model', label: 'Model' },
  { key: 'hardware_serial_number', label: 'Serial number' },
  { key: 'hardware_mac', label: 'MAC address' },
  { key: 'hardware_description', label: 'Hardware description' },
  { key: 'description', label: 'Notes' },
];

const DC_WARRANTY = [
  { key: 'last_pm_date', label: 'Last PM date' },
  { key: 'warranty_applicability', label: 'Warranty applicable' },
  { key: 'warranty_expiry_date', label: 'Warranty expiry' },
  { key: 'amc_applicability', label: 'AMC applicable' },
  { key: 'amc_expiry_date', label: 'AMC expiry' },
  { key: 'documents_folder_path', label: 'Documents folder' },
];

export function getSystemDetailSections(row) {
  return [
    { title: 'Identity & location', items: itemsFromKeys(row, SYSTEM_IDENTITY) },
    { title: 'Hardware', items: itemsFromKeys(row, SYSTEM_HARDWARE) },
    { title: 'Operating system', items: itemsFromKeys(row, SYSTEM_OS) },
    { title: 'Health & usage', items: itemsFromKeys(row, SYSTEM_HEALTH) },
    { title: 'Warranty & AMC', items: itemsFromKeys(row, SYSTEM_WARRANTY) },
  ];
}

export function getDatacenterDetailSections(row) {
  return [
    { title: 'Identity & location', items: itemsFromKeys(row, DC_IDENTITY) },
    { title: 'Specifications', items: itemsFromKeys(row, DC_SPECS) },
    { title: 'Maintenance & warranty', items: itemsFromKeys(row, DC_WARRANTY) },
  ];
}

function packageSoftwareSections(row) {
  return [
    {
      title: 'Software',
      items: [
        { label: 'Name', value: row.name },
        { label: 'Version', value: row.version },
        { label: 'License', value: row.license },
        { label: 'Source', value: 'Organization catalog (demo)' },
      ],
    },
    {
      title: 'Notes',
      items: [{ label: 'Details', value: row.remarks || 'Standard enterprise package. Contact IT for license changes.' }],
    },
  ];
}

function workstationSoftwareSections(row) {
  const system = row.system || {};
  return [
    {
      title: 'Installed software',
      items: [
        { label: 'Software', value: row.name },
        { label: 'Version', value: row.version },
        { label: 'License / asset', value: row.license },
        { label: 'Host', value: row.host },
        { label: 'Install type', value: 'OS / platform on workstation' },
      ],
    },
  ].concat(getSystemDetailSections(system).map((s) => ({ ...s, title: `Host — ${s.title}` })));
}

function samSoftwareSections(row) {
  const sw = row.sam || {};
  const sections = [
    {
      title: 'Software catalog',
      items: [
        { label: 'Software', value: sw.software_name },
        { label: 'Category', value: sw.software_category },
        { label: 'Vendor', value: sw.vendor_name },
        { label: 'Criticality', value: sw.criticality },
        { label: 'Status', value: sw.software_status },
        { label: 'Procurement reference', value: sw.central_procurement_reference },
        { label: 'Description', value: sw.description },
        { label: 'Remarks', value: sw.remarks },
      ],
    },
    {
      title: 'Vendor contact',
      items: [
        { label: 'Contact person', value: sw.contact_person },
        { label: 'Vendor email', value: sw.vendor_email },
      ],
    },
  ];

  const versions = sw.versions || [];
  if (versions.length) {
    sections.push({
      title: 'Versions',
      items: versions.flatMap((v, i) => [
        { label: `Version ${i + 1}`, value: v.version_number },
        { label: 'Lifecycle', value: v.version_status },
        { label: 'Support ends', value: formatFieldValue(v.support_end_date, 'support_end_date') },
      ]),
    });
  }

  const contacts = sw.supportContacts || [];
  if (contacts.length) {
    sections.push({
      title: 'Support contacts',
      items: contacts.flatMap((c, i) => [
        { label: `Section ${i + 1}`, value: c.section_name },
        { label: 'Support person', value: c.support_person_name },
        { label: 'Type', value: c.support_type },
        { label: 'Email', value: c.email },
        { label: 'Phone', value: c.phone },
      ]),
    });
  }

  return sections;
}

export function getSoftwareDetailSections(row) {
  if (row.type === 'sam') return samSoftwareSections(row);
  if (row.type === 'workstation') return workstationSoftwareSections(row);
  return packageSoftwareSections(row);
}

export function getSystemDetailTitle(row) {
  return row.hostname || row.asset_id || `System #${row.work_station_id}`;
}

export function getDatacenterDetailTitle(row) {
  return row.hardware_hostname || row.hardware_type || `Hardware #${row.hardware_id}`;
}

export function getSoftwareDetailTitle(row) {
  return row.name || 'Software';
}

export function getKnowledgeDetailSections(row) {
  return [
    {
      title: 'Article',
      items: [
        { label: 'Title', value: row.title },
        { label: 'Category', value: row.category },
        { label: 'Status', value: row.status },
        { label: 'Author', value: row.author },
        { label: 'Tags', value: row.tags },
        { label: 'Summary', value: row.summary },
      ],
    },
    {
      title: 'Content',
      items: [{ label: 'Body', value: row.content, isContent: true }],
    },
    {
      title: 'Record',
      items: [
        { label: 'Article ID', value: row.article_id },
        { label: 'Created', value: formatFieldValue(row.created_at, 'created_at') },
        { label: 'Last updated', value: formatFieldValue(row.updated_at, 'updated_at') },
      ],
    },
  ];
}

export function getKnowledgeDetailTitle(row) {
  return row.title || 'Article';
}
