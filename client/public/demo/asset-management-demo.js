/* EDS Asset Management — static reference demo (browser-only, no API) */

const SEED_ASSETS = [
  { type: 'System', id: 'SYS-001', name: 'SRV-DB-PROD-01', ip: '10.150.22.45', make: 'Dell PowerEdge R740', user: 'Ajay Bisht', status: 'Live', cpu: 'Dual Intel Xeon Gold', ram: '256GB', os: 'Windows Server 2022' },
  { type: 'System', id: 'SYS-002', name: 'SRV-APP-PROD-02', ip: '10.150.22.46', make: 'HP ProLiant DL380', user: 'T Srinivasa', status: 'Live', cpu: 'Intel Xeon Silver', ram: '128GB', os: 'RHEL 8.4' },
  { type: 'System', id: 'SYS-003', name: 'WKSTN-ENG-05', ip: '10.150.23.112', make: 'HP Z4 G4 Workstation', user: 'Akhilesh Kumar', status: 'Maintenance', cpu: 'Intel Core i9', ram: '64GB', os: 'Windows 11 Pro' },
  { type: 'Hardware', id: 'HW-001', name: 'SW-CORE-DC-01', ip: '10.150.10.1', make: 'Cisco Nexus 9000', hw_type: 'Network Switch', status: 'Live', details: '48-Port 10G SFP+' },
  { type: 'Hardware', id: 'HW-002', name: 'SAN-STORAGE-01', ip: '10.150.15.20', make: 'Dell EMC PowerStore', hw_type: 'Storage', status: 'Live', details: '100TB NVMe Array' },
  { type: 'Hardware', id: 'HW-003', name: 'UPS-MAIN-DC', ip: '10.150.50.5', make: 'APC Symmetra PX', hw_type: 'UPS System', status: 'Offline', details: '100kW Scalable 3-Phase' },
  { type: 'Software', id: 'SW-001', name: 'Oracle Database 19c', vendor: 'Oracle Corp', category: 'Database', status: 'Active', support: 'L3 Vendor Support', licenses: 'Enterprise Unlimited' },
  { type: 'Software', id: 'SW-002', name: 'VMware vSphere 8', vendor: 'Broadcom', category: 'Virtualization', status: 'Active', support: 'L2 Internal Support', licenses: '50 CPU Cores' },
  { type: 'Software', id: 'SW-003', name: 'AutoCAD 2024', vendor: 'Autodesk', category: 'Engineering', status: 'Active', support: 'L1 Helpdesk', licenses: '25 Floating Users' },
];

function showModal(id) {
  bootstrap.Modal.getOrCreateInstance(document.getElementById(id)).show();
}

function hideModal(id) {
  const el = document.getElementById(id);
  const inst = bootstrap.Modal.getInstance(el);
  if (inst) inst.hide();
}

function badgeClass(type) {
  if (type === 'System') return 'bg-primary text-primary border-primary';
  if (type === 'Hardware') return 'bg-secondary text-dark border-secondary';
  return 'bg-dark text-dark border-dark';
}

function buildRowCells(payload) {
  const type = payload.type;
  const col1 = `<span class="badge ${badgeClass(type)} bg-opacity-10 border rounded-pill">${type}</span>`;
  const col2 = `<div class="fw-bold text-dark">${payload.name}</div><div class="small text-muted">ID: ${payload.id}</div>`;
  const col3 = payload.ip
    ? `<span class="font-monospace text-primary bg-light px-2 py-1 rounded">${payload.ip}</span>`
    : `<span class="fw-bold text-secondary">${payload.vendor || '—'}</span>`;
  let col4;
  if (type === 'System') col4 = `${payload.make}<br><small class="text-muted">OS: ${payload.os}</small>`;
  else if (type === 'Hardware') col4 = `${payload.make}<br><small class="text-muted">Type: ${payload.hw_type}</small>`;
  else col4 = payload.category;
  let col5;
  if (type === 'System') {
    col5 = `<span class="badge bg-secondary bg-opacity-10 text-dark border"><i class="bi bi-person me-1"></i>${payload.user}</span>`;
  } else if (type === 'Hardware') {
    col5 = `<span class="text-muted small">${payload.details}</span>`;
  } else {
    col5 = `<span class="text-muted small"><i class="bi bi-key me-1"></i>${payload.licenses}</span><br><small class="text-primary">${payload.support}</small>`;
  }
  const col6 = `<span class="asset-status-indicator status-${payload.status}"></span> ${payload.status}`;
  const jsonStr = JSON.stringify(payload).replace(/'/g, '&#39;');
  const col7 = `
    <button type="button" class="btn btn-sm btn-light border text-primary me-1 action-view" data-payload='${jsonStr}'><i class="bi bi-eye"></i></button>
    <button type="button" class="btn btn-sm btn-light border text-warning me-1 action-edit" data-payload='${jsonStr}'><i class="bi bi-pencil"></i></button>
    <button type="button" class="btn btn-sm btn-light border text-danger action-delete"><i class="bi bi-trash"></i></button>
  `;
  return [col1, col2, col3, col4, col5, col6, col7];
}

function updateCounts() {
  const types = { System: 0, Hardware: 0, Software: 0 };
  SEED_ASSETS.forEach((a) => {
    types[a.type] = (types[a.type] || 0) + 1;
  });
  $('#countSystems').text(types.System);
  $('#countHardware').text(types.Hardware);
  $('#countSoftware').text(types.Software);
}

function toggleFormFields(type) {
  $('.sys-field, .hw-field, .sw-field, .hw-sys-field').hide();
  if (type === 'System') $('.sys-field, .hw-sys-field').show();
  else if (type === 'Hardware') $('.hw-field, .hw-sys-field').show();
  else if (type === 'Software') $('.sw-field').show();
}

function fillForm(data) {
  $('#f_type').val(data.type).trigger('change');
  $('#f_id').val(data.id);
  $('#f_name').val(data.name);
  $('#f_status').val(data.status);
  $('#f_ip').val(data.ip || '');
  $('#f_make').val(data.make || '');
  $('#f_os').val(data.os || '');
  $('#f_cpu').val(data.cpu || '');
  $('#f_ram').val(data.ram || '');
  $('#f_user').val(data.user || '');
  $('#f_hw_type').val(data.hw_type || '');
  $('#f_details').val(data.details || '');
  $('#f_vendor').val(data.vendor || '');
  $('#f_category').val(data.category || '');
  $('#f_licenses').val(data.licenses || '');
  $('#f_support').val(data.support || '');
}

function readForm(type) {
  const payload = {
    type,
    id: $('#f_id').val(),
    name: $('#f_name').val(),
    status: $('#f_status').val(),
  };
  if (type === 'System') {
    payload.ip = $('#f_ip').val();
    payload.make = $('#f_make').val();
    payload.os = $('#f_os').val();
    payload.cpu = $('#f_cpu').val();
    payload.ram = $('#f_ram').val();
    payload.user = $('#f_user').val();
  } else if (type === 'Hardware') {
    payload.ip = $('#f_ip').val();
    payload.make = $('#f_make').val();
    payload.hw_type = $('#f_hw_type').val();
    payload.details = $('#f_details').val();
  } else {
    payload.vendor = $('#f_vendor').val();
    payload.category = $('#f_category').val();
    payload.licenses = $('#f_licenses').val();
    payload.support = $('#f_support').val();
  }
  return payload;
}

function showProfile(data) {
  $('#profName').text(data.name);
  $('#profType').text(data.type);
  $('#profStatus').text(data.status).removeClass().addClass('badge px-3 py-2 rounded-pill');
  if (data.status === 'Live' || data.status === 'Active') $('#profStatus').addClass('bg-success');
  else if (data.status === 'Maintenance') $('#profStatus').addClass('bg-warning text-dark');
  else $('#profStatus').addClass('bg-danger');

  let detailsHtml = '';
  if (data.type === 'System') {
    detailsHtml = [
      fieldBlock('Make / Model', data.make),
      fieldBlock('Operating System', data.os),
      fieldBlock('Assigned User', data.user),
      fieldBlock('Processor (CPU)', data.cpu),
      fieldBlock('Total Memory', data.ram),
    ].join('');
    $('#profIp').text(data.ip);
  } else if (data.type === 'Hardware') {
    detailsHtml = [
      fieldBlock('Make / Model', data.make),
      fieldBlock('Hardware Category', data.hw_type),
      fieldBlock('Technical Specs', data.details),
    ].join('');
    $('#profIp').text(data.ip);
  } else {
    detailsHtml = [
      fieldBlock('Vendor', data.vendor),
      fieldBlock('Category', data.category),
      fieldBlock('Licenses', data.licenses),
      fieldBlock('Support Level', data.support),
    ].join('');
    $('#profIp').text('Not Applicable');
  }
  $('#profSpecsContainer').html(detailsHtml);
  $('#mainDashboardView').addClass('d-none');
  $('#detailProfileView').removeClass('d-none');
}

function fieldBlock(label, value) {
  return `<div class="col-md-4 mb-4"><label class="text-muted small text-uppercase fw-bold mb-1">${label}</label><div class="fs-6 text-dark fw-semibold">${value || '—'}</div></div>`;
}

$(document).ready(function () {
  const $tbody = $('#assetTableBody');
  SEED_ASSETS.forEach((asset) => {
    const cells = buildRowCells(asset);
    const tds = cells
      .map((c, i) => {
        let cls = '';
        if (i === 0) cls = 'ps-4';
        if (i === 6) cls = 'text-center pe-4';
        return `<td${cls ? ` class="${cls}"` : ''}>${c}</td>`;
      })
      .join('');
    $tbody.append(`<tr>${tds}</tr>`);
  });

  const table = $('#assetTable').DataTable({
    order: [[1, 'asc']],
    pageLength: 10,
    language: { search: '', searchPlaceholder: 'Search repository...' },
    dom: '<"d-flex justify-content-between align-items-center p-4 border-bottom"lf>rt<"d-flex justify-content-between align-items-center p-4 border-top"ip>',
  });

  table.column(0).search('System').draw();
  updateCounts();

  $('.filter-btn').on('click', function () {
    $('.filter-btn').removeClass('btn-primary').addClass('btn-outline-primary');
    $(this).removeClass('btn-outline-primary btn-outline-dark').addClass('btn-primary');
    table.column(0).search($(this).data('filter')).draw();
  });

  $('#f_type').on('change', function () {
    toggleFormFields($(this).val());
  });

  $('.add-asset-btn').on('click', function () {
    $('#assetForm')[0].reset();
    $('#formMode').val('add');
    $('#modalTitle').text('Add New Asset');
    const t = $(this).data('type');
    $('#f_type').val(t).trigger('change').prop('disabled', false);
    $('#f_id').val(`${t.substring(0, 3).toUpperCase()}-${Math.floor(Math.random() * 1000)}`);
    showModal('assetFormModal');
  });

  $('#assetTable tbody').on('click', '.action-edit', function () {
    const data = $(this).data('payload');
    const rowIndex = table.row($(this).closest('tr')).index();
    $('#formMode').val('edit');
    $('#assetRowIndex').val(rowIndex);
    $('#modalTitle').text(`Edit Asset: ${data.id}`);
    fillForm(data);
    $('#f_type').prop('disabled', true);
    showModal('assetFormModal');
  });

  $('#btnSaveAsset').on('click', function () {
    const mode = $('#formMode').val();
    const type = $('#f_type').val();
    const payload = readForm(type);
    const cells = buildRowCells(payload);

    if (mode === 'add') {
      table.row.add(cells).draw();
      SEED_ASSETS.push(payload);
      updateCounts();
    } else {
      const rowIndex = Number($('#assetRowIndex').val());
      table.row(rowIndex).data(cells).draw();
      if (SEED_ASSETS[rowIndex]) SEED_ASSETS[rowIndex] = payload;
    }
    hideModal('assetFormModal');
  });

  let rowToDelete = null;
  $('#assetTable tbody').on('click', '.action-delete', function () {
    rowToDelete = table.row($(this).parents('tr'));
    showModal('deleteModal');
  });

  $('#btnConfirmDelete').on('click', function () {
    if (rowToDelete) {
      const idx = rowToDelete.index();
      rowToDelete.remove().draw();
      if (idx >= 0 && idx < SEED_ASSETS.length) SEED_ASSETS.splice(idx, 1);
      updateCounts();
    }
    hideModal('deleteModal');
  });

  $('#assetTable tbody').on('click', '.action-view', function () {
    showProfile($(this).data('payload'));
  });

  $('#btnBackToDashboard').on('click', function () {
    $('#detailProfileView').addClass('d-none');
    $('#mainDashboardView').removeClass('d-none');
  });
});
