USE asset_management;

INSERT INTO users (login_id, display_name, password, role) VALUES
  ('9001', 'System Administrator', '', 'admin'),
  ('1001', 'Pushpendu Ray', '', 'user'),
  ('18495', 'Sai Reddy', '', 'user'),
  ('18496', 'Kavya Sharma', '', 'user'),
  ('18497', 'Ramesh Kumar', '', 'user'),
  ('18498', 'Sneha Patel', '', 'user'),
  ('18499', 'Nikhil Varma', '', 'user'),
  ('18500', 'Priya Nair', '', 'user'),
  ('18501', 'Amit Reddy', '', 'user'),
  ('18502', 'Sunita Joshi', '', 'user'),
  ('18503', 'Tej Singh', '', 'user'),
  ('18504', 'Ananya Das', '', 'user'),
  ('140049', 'Madhuri Singh', '', 'user'),
  ('2001', 'Service Engineer', '', 'engineer')
ON DUPLICATE KEY UPDATE display_name = VALUES(display_name);

INSERT INTO employees (user_id, employee_code, employee_name, department, designation, location, email, status)
SELECT u.user_id, u.login_id, u.display_name,
       CASE u.login_id
         WHEN '18495' THEN 'Finance'
         WHEN '18496' THEN 'Operations'
         WHEN '18497' THEN 'Engineering'
         WHEN '18498' THEN 'HR'
         WHEN '18499' THEN 'Logistics'
         WHEN '18500' THEN 'IT'
         WHEN '18501' THEN 'Security'
         WHEN '18502' THEN 'Admin'
         WHEN '18503' THEN 'Procurement'
         WHEN '18504' THEN 'Quality'
         ELSE 'General'
       END,
       CASE u.login_id
         WHEN '18495' THEN 'Analyst'
         WHEN '18496' THEN 'Coordinator'
         WHEN '18497' THEN 'Technician'
         WHEN '18498' THEN 'Executive'
         WHEN '18499' THEN 'Supervisor'
         WHEN '18500' THEN 'Support Engineer'
         WHEN '18501' THEN 'Officer'
         WHEN '18502' THEN 'Coordinator'
         WHEN '18503' THEN 'Executive'
         WHEN '18504' THEN 'Inspector'
         WHEN '140049' THEN 'Analyst'
         WHEN '1001' THEN 'Analyst'
         ELSE 'Staff'
       END,
       'Rajahmundry Asset',
       CONCAT(LOWER(SUBSTRING_INDEX(u.display_name, ' ', 1)), '.', LOWER(SUBSTRING_INDEX(u.display_name, ' ', -1)), '@rajahmundry.example'),
       'Active'
FROM users u
WHERE u.login_id IN ('1001','18495','18496','18497','18498','18499','18500','18501','18502','18503','18504','140049')
ON DUPLICATE KEY UPDATE
  employee_name = VALUES(employee_name),
  department = VALUES(department),
  designation = VALUES(designation),
  location = VALUES(location),
  email = VALUES(email),
  status = VALUES(status);

INSERT INTO systems (
  asset_id, census_number, make, model, serial_number, service_tag,
  current_group_assigned, mac_address, hostname, ip_address,
  ram_gb, storage_gb, processor_details, graphic_card_details,
  os_name, os_version, current_user_id, status, temperature, boot_time,
  cpu_usage_percent, ram_usage_percent, disk_usage_percent,
  last_pm_date, warranty_applicability, warranty_expiry_date,
  amc_applicability, amc_expiry_date, location, description
) VALUES
('AST-WS-001', 'CEN-1001', 'Dell', 'OptiPlex 7090', 'SN-WS-88421', 'ST-99102',
 'IT Operations', '00:1A:2B:3C:4D:01', 'WS-GEOPIC-01', '192.168.10.21',
 16, 512, 'Intel Core i7-11700', 'Intel UHD 750',
 'Windows', '11 Pro', 2, 'live', 31.20, NOW() - INTERVAL 2 DAY,
 42.50, 58.30, 67.10, '2025-03-15', 'yes', '2026-06-30', 'yes', '2026-03-31',
 'GEOPIC - Floor 2', 'Primary workstation'),
('AST-SRV-001', 'CEN-2001', 'HPE', 'ProLiant DL380', 'SN-SRV-22001', 'ST-22001',
 'Data Center', '00:1A:2B:3C:4D:10', 'SERVER-01', '192.168.10.101',
 64, 2048, 'Intel Xeon Gold 6230', 'N/A',
 'Linux', 'RHEL 8.9', NULL, 'live', 28.40, NOW() - INTERVAL 5 DAY,
 55.20, 72.10, 81.00, '2025-02-20', 'yes', '2027-01-15', 'yes', '2026-12-31',
 'Server Room A', 'Core application server'),
('AST-SRV-002', 'CEN-2002', 'HPE', 'ProLiant DL380', 'SN-SRV-22002', 'ST-22002',
 'Data Center', '00:1A:2B:3C:4D:11', 'SERVER-02', '192.168.10.102',
 64, 4096, 'Intel Xeon Gold 6230', 'N/A',
 'Linux', 'RHEL 8.9', NULL, 'live', 29.10, NOW() - INTERVAL 1 DAY,
 38.00, 61.50, 92.30, '2025-01-10', 'yes', '2027-01-15', 'yes', '2026-12-31',
 'Server Room A', 'Database server'),
('AST-SRV-003', 'CEN-2003', 'Dell', 'PowerEdge R740', 'SN-SRV-33001', 'ST-33001',
 'Data Center', '00:1A:2B:3C:4D:12', 'SERVER-03', '192.168.10.103',
 128, 8192, 'Intel Xeon Platinum 8280', 'N/A',
 'Windows', 'Server 2022', NULL, 'inactive', 0, NULL,
 0, 0, 0, '2024-11-05', 'yes', '2026-08-20', 'no', NULL,
 'Server Room B', 'Offline - maintenance'),
('AST-WS-002', 'CEN-1002', 'Lenovo', 'ThinkCentre M90', 'SN-WS-88422', 'ST-99103',
 'Geology', '00:1A:2B:3C:4D:02', 'WS-GEOPIC-02', '192.168.10.22',
 8, 256, 'Intel Core i5-11500', 'Intel UHD 730',
 'Windows', '10 Pro', 2, 'live', 33.80, NOW() - INTERVAL 12 HOUR,
 28.00, 45.20, 55.00, '2025-04-01', 'yes', '2026-03-15', 'yes', '2026-06-30',
 'GEOPIC - Floor 1', 'Geology dept workstation');

INSERT INTO systems (
  asset_id, census_number, make, model, serial_number, service_tag,
  current_group_assigned, mac_address, hostname, ip_address,
  ram_gb, storage_gb, processor_details, graphic_card_details,
  os_name, os_version, current_user_id, status, temperature,
  cpu_usage_percent, ram_usage_percent, disk_usage_percent,
  warranty_expiry_date, amc_expiry_date, location, description
)
SELECT 'AST-WS-18495', 'CEN-18495', 'Dell', 'OptiPlex 7090', 'SN-WS-18495', 'ST-18495',
  'Operations', '00:1A:2B:3C:4D:95', 'WS-EMP-18495', '192.168.10.95',
  16, 512, 'Intel Core i7', 'Intel UHD 750',
  'Windows', '11 Enterprise', u.user_id, 'live', 32.50,
  35.00, 52.00, 48.00, '2027-06-30', '2026-12-31',
  'Rajahmundry Asset', 'Assigned Dell workstation for Employee ID 18495'
FROM users u WHERE u.login_id = '18495'
ON DUPLICATE KEY UPDATE hostname = VALUES(hostname);

INSERT INTO systems (
  asset_id, census_number, make, model, serial_number, service_tag,
  current_group_assigned, mac_address, hostname, ip_address,
  ram_gb, storage_gb, processor_details, graphic_card_details,
  os_name, os_version, current_user_id, status, temperature,
  cpu_usage_percent, ram_usage_percent, disk_usage_percent,
  warranty_expiry_date, amc_expiry_date, location, description
)
SELECT 'AST-WS-140049', 'CEN-140049', 'Dell', 'OptiPlex 7090', 'SN-WS-140049', 'ST-140049',
  'Operations', '00:1A:2B:3C:4D:49', 'WS-EMP-140049', '192.168.10.49',
  16, 512, 'Intel Core i7', 'Intel UHD 750',
  'Windows', '11 Enterprise', u.user_id, 'live', 32.50,
  35.00, 52.00, 48.00, '2027-06-30', '2026-12-31',
  'Rajahmundry Asset', 'Assigned Dell workstation for Employee ID 140049'
FROM users u WHERE u.login_id = '140049'
ON DUPLICATE KEY UPDATE hostname = VALUES(hostname);

INSERT INTO systems (
  asset_id, census_number, make, model, serial_number, service_tag,
  current_group_assigned, mac_address, hostname, ip_address,
  ram_gb, storage_gb, processor_details, graphic_card_details,
  os_name, os_version, current_user_id, status, temperature,
  cpu_usage_percent, ram_usage_percent, disk_usage_percent,
  warranty_expiry_date, amc_expiry_date, location, description
)
SELECT 'AST-WS-1001', 'CEN-1001-USER', 'Lenovo', 'ThinkPad X1 Carbon', 'SN-WS-1001', 'ST-1001',
  'IT', '00:1A:2B:3C:4D:10', 'WS-USER-1001', '192.168.10.11',
  16, 512, 'Intel Core i7', 'Intel Iris Xe',
  'Windows', '11 Pro', u.user_id, 'live', 30.50,
  20.00, 40.00, 55.00, '2026-11-15', '2026-09-30',
  'Rajahmundry Asset', 'Assigned Lenovo workstation for Employee ID 1001'
FROM users u WHERE u.login_id = '1001'
ON DUPLICATE KEY UPDATE hostname = VALUES(hostname);

INSERT INTO hardware_assets (
  assigned_user_id, system_id, asset_id, asset_name, hardware_type,
  manufacturer, model, serial_number, assigned_date, status, location, notes
)
SELECT u.user_id, s.work_station_id, 'AST-HW-18495-01', 'Dell Monitor P2422H', 'Monitor',
  'Dell', 'P2422H', 'MN-18495-01', CURDATE() - INTERVAL 365 DAY, 'Active', 'Rajahmundry Asset',
  '24-inch full HD monitor assigned to workstation AST-WS-18495'
FROM users u
JOIN systems s ON s.current_user_id = u.user_id
WHERE u.login_id = '18495'
UNION ALL
SELECT u.user_id, s.work_station_id, 'AST-HW-18495-02', 'Dell Keyboard KB216', 'Keyboard',
  'Dell', 'KB216', 'KB-18495-02', CURDATE() - INTERVAL 365 DAY, 'Active', 'Rajahmundry Asset',
  'Wired keyboard assigned to the employee workstation'
FROM users u
JOIN systems s ON s.current_user_id = u.user_id
WHERE u.login_id = '18495'
UNION ALL
SELECT u.user_id, s.work_station_id, 'AST-HW-18495-03', 'Dell Optical Mouse', 'Mouse',
  'Dell', 'Optical Mouse', 'MO-18495-03', CURDATE() - INTERVAL 365 DAY, 'Active', 'Rajahmundry Asset',
  'Wired optical mouse assigned to the employee workstation'
FROM users u
JOIN systems s ON s.current_user_id = u.user_id
WHERE u.login_id = '18495'
UNION ALL
SELECT u.user_id, s.work_station_id, 'AST-HW-18495-04', 'APC UPS 600VA', 'UPS',
  'APC', 'Back-UPS 600VA', 'UPS-18495-04', CURDATE() - INTERVAL 365 DAY, 'Active', 'Rajahmundry Asset',
  'Power backup unit assigned for Employee 18495 workstation'
FROM users u
JOIN systems s ON s.current_user_id = u.user_id
WHERE u.login_id = '18495'
UNION ALL
SELECT u.user_id, s.work_station_id, 'AST-HW-140049-01', 'Dell Monitor P2422H', 'Monitor',
  'Dell', 'P2422H', 'MN-140049-01', CURDATE() - INTERVAL 365 DAY, 'Active', 'Rajahmundry Asset',
  '24-inch full HD monitor assigned to workstation AST-WS-140049'
FROM users u
JOIN systems s ON s.current_user_id = u.user_id
WHERE u.login_id = '140049'
UNION ALL
SELECT u.user_id, s.work_station_id, 'AST-HW-140049-02', 'Dell Keyboard KB216', 'Keyboard',
  'Dell', 'KB216', 'KB-140049-02', CURDATE() - INTERVAL 365 DAY, 'Active', 'Rajahmundry Asset',
  'Wired keyboard assigned to the employee workstation'
FROM users u
JOIN systems s ON s.current_user_id = u.user_id
WHERE u.login_id = '140049'
UNION ALL
SELECT u.user_id, s.work_station_id, 'AST-HW-1001-01', 'Dell Monitor P2422H', 'Monitor',
  'Dell', 'P2422H', 'MN-1001-01', CURDATE() - INTERVAL 365 DAY, 'Active', 'Rajahmundry Asset',
  '24-inch monitor assigned to workstation AST-WS-1001'
FROM users u
JOIN systems s ON s.current_user_id = u.user_id
WHERE u.login_id = '1001'
UNION ALL
SELECT u.user_id, s.work_station_id, 'AST-HW-1001-02', 'Logitech Keyboard K380', 'Keyboard',
  'Logitech', 'K380', 'KB-1001-02', CURDATE() - INTERVAL 365 DAY, 'Active', 'Rajahmundry Asset',
  'Wireless keyboard assigned to workstation AST-WS-1001'
FROM users u
JOIN systems s ON s.current_user_id = u.user_id
WHERE u.login_id = '1001'
UNION ALL
SELECT u.user_id, s.work_station_id, 'AST-HW-1001-03', 'Logitech Mouse M185', 'Mouse',
  'Logitech', 'M185', 'MO-1001-03', CURDATE() - INTERVAL 365 DAY, 'Active', 'Rajahmundry Asset',
  'Wireless mouse assigned to workstation AST-WS-1001'
FROM users u
JOIN systems s ON s.current_user_id = u.user_id
WHERE u.login_id = '1001'
UNION ALL
SELECT u.user_id, s.work_station_id, 'AST-HW-1001-04', 'APC UPS 600VA', 'UPS',
  'APC', 'Back-UPS 600VA', 'UPS-1001-04', CURDATE() - INTERVAL 365 DAY, 'Active', 'Rajahmundry Asset',
  'UPS assigned to workstation AST-WS-1001'
FROM users u
JOIN systems s ON s.current_user_id = u.user_id
WHERE u.login_id = '1001';

INSERT INTO software_assets (
  assigned_user_id, system_id, software_name, version, license_type,
  expiry_date, status, category, assigned_date, location, notes
)
SELECT u.user_id, s.work_station_id, 'Windows 11 Enterprise', '21H2', 'Enterprise',
  '2027-12-31', 'Active', 'Operating system', CURDATE() - INTERVAL 365 DAY, 'Rajahmundry Asset',
  'Operating system licensed for the employee workstation'
FROM users u
JOIN systems s ON s.current_user_id = u.user_id
WHERE u.login_id = '18495'
UNION ALL
SELECT u.user_id, s.work_station_id, 'Microsoft Office 365', 'LTSC', 'Enterprise',
  '2026-12-31', 'Active', 'Productivity', CURDATE() - INTERVAL 180 DAY, 'Rajahmundry Asset',
  'Office productivity suite assigned to employee'
FROM users u
JOIN systems s ON s.current_user_id = u.user_id
WHERE u.login_id = '18495'
UNION ALL
SELECT u.user_id, s.work_station_id, 'Google Chrome', '125.0.6420.87', 'Standard',
  NULL, 'Active', 'Browser', CURDATE() - INTERVAL 180 DAY, 'Rajahmundry Asset',
  'Corporate browser assigned for daily use'
FROM users u
JOIN systems s ON s.current_user_id = u.user_id
WHERE u.login_id = '18495'
UNION ALL
SELECT u.user_id, s.work_station_id, 'Visual Studio Code', '1.97.2', 'Free',
  NULL, 'Active', 'Development', CURDATE() - INTERVAL 180 DAY, 'Rajahmundry Asset',
  'Developer editor assigned for employee tasks'
FROM users u
JOIN systems s ON s.current_user_id = u.user_id
WHERE u.login_id = '18495'
UNION ALL
SELECT u.user_id, s.work_station_id, 'Cisco AnyConnect VPN', '4.11.04086', 'Corporate VPN',
  '2026-12-31', 'Active', 'Network', CURDATE() - INTERVAL 180 DAY, 'Rajahmundry Asset',
  'Secure VPN client for remote access'
FROM users u
JOIN systems s ON s.current_user_id = u.user_id
WHERE u.login_id = '18495'
UNION ALL
SELECT u.user_id, s.work_station_id, 'Adobe Acrobat Reader', '2026.001.20118', 'Free',
  NULL, 'Active', 'Productivity', CURDATE() - INTERVAL 180 DAY, 'Rajahmundry Asset',
  'PDF reader assigned to the employee workstation'
FROM users u
JOIN systems s ON s.current_user_id = u.user_id
WHERE u.login_id = '18495'
UNION ALL
SELECT u.user_id, s.work_station_id, 'Windows 11 Enterprise', '21H2', 'Enterprise',
  '2027-12-31', 'Active', 'Operating system', CURDATE() - INTERVAL 365 DAY, 'Rajahmundry Asset',
  'Operating system licensed for the employee workstation'
FROM users u
JOIN systems s ON s.current_user_id = u.user_id
WHERE u.login_id = '140049'
UNION ALL
SELECT u.user_id, s.work_station_id, 'Microsoft Office 365', 'LTSC', 'Enterprise',
  '2026-12-31', 'Active', 'Productivity', CURDATE() - INTERVAL 180 DAY, 'Rajahmundry Asset',
  'Office productivity suite assigned to employee'
FROM users u
JOIN systems s ON s.current_user_id = u.user_id
WHERE u.login_id = '140049'
UNION ALL
SELECT u.user_id, s.work_station_id, 'Google Chrome', '125.0.6420.87', 'Standard',
  NULL, 'Active', 'Browser', CURDATE() - INTERVAL 180 DAY, 'Rajahmundry Asset',
  'Corporate browser assigned for daily use'
FROM users u
JOIN systems s ON s.current_user_id = u.user_id
WHERE u.login_id = '140049'
UNION ALL
SELECT u.user_id, s.work_station_id, 'Visual Studio Code', '1.97.2', 'Free',
  NULL, 'Active', 'Development', CURDATE() - INTERVAL 180 DAY, 'Rajahmundry Asset',
  'Developer editor assigned for employee tasks'
FROM users u
JOIN systems s ON s.current_user_id = u.user_id
WHERE u.login_id = '140049'
UNION ALL
SELECT u.user_id, s.work_station_id, 'Windows 11 Pro', '22H2', 'Enterprise',
  '2026-11-15', 'Active', 'Operating system', CURDATE() - INTERVAL 365 DAY, 'Rajahmundry Asset',
  'Windows license for employee workstation AST-WS-1001'
FROM users u
JOIN systems s ON s.current_user_id = u.user_id
WHERE u.login_id = '1001'
UNION ALL
SELECT u.user_id, s.work_station_id, 'Microsoft 365', 'Current', 'Enterprise',
  '2026-12-31', 'Active', 'Productivity', CURDATE() - INTERVAL 180 DAY, 'Rajahmundry Asset',
  'Office productivity suite assigned to workstation AST-WS-1001'
FROM users u
JOIN systems s ON s.current_user_id = u.user_id
WHERE u.login_id = '1001'
UNION ALL
SELECT u.user_id, s.work_station_id, 'Google Chrome', '125.0.6420.87', 'Standard',
  NULL, 'Active', 'Browser', CURDATE() - INTERVAL 180 DAY, 'Rajahmundry Asset',
  'Browser assigned to employee workstation'
FROM users u
JOIN systems s ON s.current_user_id = u.user_id
WHERE u.login_id = '1001'
UNION ALL
SELECT u.user_id, s.work_station_id, 'Zoom Workplace', '6.0', 'Licensed',
  NULL, 'Active', 'Collaboration', CURDATE() - INTERVAL 180 DAY, 'Rajahmundry Asset',
  'Collaboration software assigned to the workstation'
FROM users u
JOIN systems s ON s.current_user_id = u.user_id
WHERE u.login_id = '1001';

INSERT INTO data_center_hardware (
  asset_id, census_number, hardware_type, hardware_make, hardware_model,
  hardware_mac, hardware_serial_number, hardware_ip, hardware_description,
  hardware_hostname, last_pm_date, warranty_applicability, warranty_expiry_date,
  amc_applicability, amc_expiry_date, location, description
) VALUES
('AST-NET-001', 'CEN-3001', 'Core Switch', 'Cisco', 'Catalyst 9300',
 '00:AA:BB:CC:DD:01', 'CSW-90001', '192.168.10.1', 'Core network switch',
 'CORE-SW-01', '2025-02-15', 'yes', '2028-02-15', 'yes', '2026-12-31',
 'Server Room A', 'Internet uplink aggregation'),
('AST-NET-002', 'CEN-3002', 'Access Switch', 'Cisco', 'Catalyst 2960',
 '00:AA:BB:CC:DD:02', 'ASW-80001', '192.168.10.2', 'Floor access switch',
 'ACC-SW-F2', '2025-01-20', 'yes', '2027-06-30', 'yes', '2026-06-30',
 'GEOPIC - Floor 2', 'Workstation VLAN'),
('AST-UPS-001', 'CEN-4001', 'UPS', 'APC', 'Smart-UPS 3000',
 NULL, 'UPS-30001', NULL, 'Server room UPS',
 'UPS-SR-A', '2025-03-01', 'yes', '2027-03-01', 'yes', '2026-09-30',
 'Server Room A', 'Rack UPS unit'),
('AST-STO-001', 'CEN-5001', 'Storage', 'NetApp', 'FAS2720',
 '00:AA:BB:CC:DD:10', 'STO-27001', '192.168.10.50', 'SAN storage array',
 'STORAGE-01', '2025-02-28', 'yes', '2029-02-28', 'yes', '2027-02-28',
 'Server Room B', 'Primary SAN'),
('AST-RTL-001', 'CEN-6001', 'RTL', 'Custom', 'Radio Link Unit',
 NULL, 'RTL-10001', '10.20.30.1', 'Microwave backhaul',
 'RTL-LINK-01', '2024-12-15', 'no', NULL, 'yes', '2025-08-31',
 'Tower Site B', 'Needs AMC renewal');

INSERT INTO notifications (user_id, title, message, severity, category, audience, action_url) VALUES
(NULL, 'SERVER-03 offline', 'SERVER-03 has been inactive for 24+ hours.', 'critical', 'Infrastructure', 'all', '/systems'),
(NULL, 'Disk space critical — SERVER-02', 'Disk usage exceeded 90%.', 'warning', 'Infrastructure', 'all', '/systems'),
(NULL, '3 pending approvals', 'AMC renewal and asset changes await review.', 'warning', 'Approvals', 'engineer', '/approvals'),
(NULL, 'SLA breach — INC-10291', 'Printer issue past SLA. Escalate or assign.', 'critical', 'Service', 'engineer', '/approvals'),
(NULL, 'AMC expiring — RTL-LINK-01', 'AMC expires in 30 days.', 'warning', 'AMC', 'engineer', '/engineer/amcs'),
(2, 'Workstation healthy', 'WS-GEOPIC-01 is online and within limits.', 'success', 'Workstation', 'user', '/systems'),
(NULL, 'High CPU on WS-GEOPIC-01', 'CPU peaked at 85%. Log a service call if needed.', 'warning', 'Workstation', 'user', '/service-call');

-- SAM: sample vendors, software, versions, sections, support contacts
INSERT INTO software_vendors (vendor_name, contact_person, email, phone, website, address, remarks) VALUES
  ('ABC Technologies', 'Ravi Kumar', 'support@abctech.example', '+91-9876543210', 'https://www.abctech.example', 'Mumbai, India', 'Primary enterprise software vendor');

INSERT INTO company_sections (section_name, section_head, location, remarks) VALUES
  ('Finance', 'Finance Head', 'Admin Block', NULL),
  ('IT', 'IT Head', 'GEOPIC - Floor 2', 'Central IT support'),
  ('Exploration', 'Exploration Head', 'Field Office', NULL);

INSERT INTO software_master (
  software_name, vendor_id, software_category, description,
  criticality, software_status, central_procurement_reference, remarks
) VALUES
  ('Oracle Database', 1, 'Database', 'Enterprise RDBMS for core applications', 'Critical', 'Active', 'CP-DB-2024-001', NULL),
  ('MATLAB', 1, 'Engineering', 'Engineering analysis and simulation', 'Important', 'Active', NULL, NULL);

INSERT INTO software_versions (
  software_id, version_number, release_date, support_end_date, patch_level, version_status, remarks
) VALUES
  (1, '19c', '2019-04-25', '2027-04-30', NULL, 'Supported', NULL),
  (1, '21c', '2021-08-13', '2030-08-31', NULL, 'Supported', NULL);

INSERT INTO software_support_contacts (
  software_id, section_id, vendor_id, support_person_name, designation,
  email, phone, escalation_contact, support_type, support_availability, remarks
) VALUES
  (1, 1, 1, 'Ravi', 'L2 Support Engineer', 'ravi.finance@abctech.example', '+91-9876543211', 'Vendor L3 Desk', 'L2', 'Mon–Fri 09:00–18:00', 'Finance section Oracle support'),
  (1, 2, 1, 'Kumar', 'L3 DBA', 'kumar.it@abctech.example', '+91-9876543212', 'Ravi Kumar (vendor)', 'L3', '24x7 on-call', 'IT section Oracle support');

INSERT INTO knowledge_articles (title, category, summary, content, tags, author, status) VALUES
  ('Reset network drive access', 'How-to', 'Restore access to shared network drives after login or VPN issues.',
   '1. Confirm you are on the corporate network or connected via VPN.\n2. Open File Explorer and select Map network drive.\n3. Use the path provided by IT (e.g. \\\\fileserver\\dept).\n4. Enter domain credentials when prompted.\n5. If access fails, note the error code and raise a service call.',
   'network,drive,vpn', 'IT Operations', 'published'),
  ('Outlook sync troubleshooting', 'Email', 'Fix Outlook not syncing mail, calendar, or contacts.',
   'Check internet connectivity and VPN status. Restart Outlook. Verify account settings under File > Account Settings. Clear offline cache if mailbox is stuck. For persistent issues, contact the service desk with your Outlook version and last successful sync time.',
   'outlook,email,sync', 'IT Operations', 'published'),
  ('Request new software install', 'SOP', 'Standard process to request approved software on your workstation.',
   'Submit a service call with software name, business justification, and manager approval. IT will verify license compliance against the SAM catalog. Approved packages are deployed via the software center within 2 business days.',
   'software,install,sam', 'IT Operations', 'published'),
  ('VPN connection guide', 'Network', 'Connect securely to the organization network from remote locations.',
   'Install the approved VPN client from the software portal. Use your domain ID and password. Select the default corporate profile. Multi-factor authentication may be required. Disconnect VPN when not needed to reduce load.',
   'vpn,remote,network', 'IT Operations', 'published'),
  ('Password reset procedure', 'Security', 'Reset a forgotten or expired domain password.',
   'Use the self-service password portal linked on the intranet. Answer security questions or use registered MFA. Passwords must meet complexity policy (12+ characters). After five failed attempts, contact the service desk for unlock.',
   'password,security,account', 'IT Security', 'published');
