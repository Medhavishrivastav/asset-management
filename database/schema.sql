-- IT Asset Management - Database Schema
-- MySQL 8.x / MariaDB

CREATE DATABASE IF NOT EXISTS asset_management
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE asset_management;

-- Users (simple auth; any numeric ID allowed at login layer)
CREATE TABLE IF NOT EXISTS users (
  user_id INT AUTO_INCREMENT PRIMARY KEY,
  login_id VARCHAR(64) NOT NULL UNIQUE,
  display_name VARCHAR(128) NOT NULL,
  password VARCHAR(255) NOT NULL DEFAULT '',
  role ENUM('admin', 'engineer', 'user') NOT NULL DEFAULT 'user',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Employees: detailed profile metadata for the portal
CREATE TABLE IF NOT EXISTS employees (
  employee_id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL UNIQUE,
  employee_code VARCHAR(32) NOT NULL UNIQUE,
  employee_name VARCHAR(128) NOT NULL,
  department VARCHAR(128) NOT NULL,
  designation VARCHAR(128) NOT NULL,
  location VARCHAR(256) NOT NULL DEFAULT 'Rajahmundry Asset',
  email VARCHAR(256) NOT NULL,
  status ENUM('Active', 'Inactive') NOT NULL DEFAULT 'Active',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_employees_user FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Assigned hardware assets for workstation employees
CREATE TABLE IF NOT EXISTS hardware_assets (
  hardware_id INT AUTO_INCREMENT PRIMARY KEY,
  assigned_user_id INT NULL,
  system_id INT NULL,
  asset_id VARCHAR(64) NOT NULL UNIQUE,
  asset_name VARCHAR(128) NOT NULL,
  hardware_type VARCHAR(128) NOT NULL,
  manufacturer VARCHAR(128) NOT NULL,
  model VARCHAR(128) DEFAULT NULL,
  serial_number VARCHAR(128) DEFAULT NULL,
  assigned_date DATE DEFAULT CURRENT_DATE,
  status VARCHAR(64) DEFAULT 'Active',
  location VARCHAR(256) DEFAULT 'Rajahmundry Asset',
  notes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_hardware_assigned_user FOREIGN KEY (assigned_user_id) REFERENCES users(user_id) ON DELETE SET NULL,
  CONSTRAINT fk_hardware_system FOREIGN KEY (system_id) REFERENCES systems(work_station_id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- Assigned software assets for workstation employees
CREATE TABLE IF NOT EXISTS software_assets (
  software_id INT AUTO_INCREMENT PRIMARY KEY,
  assigned_user_id INT NULL,
  system_id INT NULL,
  software_name VARCHAR(128) NOT NULL,
  version VARCHAR(64) DEFAULT NULL,
  license_type VARCHAR(128) DEFAULT NULL,
  expiry_date DATE DEFAULT NULL,
  status VARCHAR(64) DEFAULT 'Active',
  category VARCHAR(128) DEFAULT NULL,
  assigned_date DATE DEFAULT CURRENT_DATE,
  location VARCHAR(256) DEFAULT 'Rajahmundry Asset',
  notes TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_software_assigned_user FOREIGN KEY (assigned_user_id) REFERENCES users(user_id) ON DELETE SET NULL,
  CONSTRAINT fk_software_system FOREIGN KEY (system_id) REFERENCES systems(work_station_id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- Systems: workstations & servers
CREATE TABLE IF NOT EXISTS systems (
  work_station_id INT AUTO_INCREMENT PRIMARY KEY,
  asset_id VARCHAR(64),
  census_number VARCHAR(64),
  make VARCHAR(128),
  model VARCHAR(128),
  serial_number VARCHAR(128),
  service_tag VARCHAR(128),
  current_group_assigned VARCHAR(128),
  mac_address VARCHAR(64),
  hostname VARCHAR(128),
  ip_address VARCHAR(64),
  ram_gb DECIMAL(10,2),
  storage_gb DECIMAL(10,2),
  processor_details TEXT,
  graphic_card_details TEXT,
  os_name VARCHAR(128),
  os_version VARCHAR(64),
  current_user_id INT NULL,
  status VARCHAR(32) DEFAULT 'live',
  temperature DECIMAL(6,2),
  boot_time DATETIME NULL,
  cpu_usage_percent DECIMAL(5,2),
  ram_usage_percent DECIMAL(5,2),
  disk_usage_percent DECIMAL(5,2),
  last_pm_date DATE NULL,
  warranty_applicability ENUM('yes', 'no', 'na') DEFAULT 'na',
  warranty_expiry_date DATE NULL,
  amc_applicability ENUM('yes', 'no', 'na') DEFAULT 'na',
  amc_expiry_date DATE NULL,
  documents_folder_path VARCHAR(512),
  location VARCHAR(256),
  description TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_systems_user FOREIGN KEY (current_user_id) REFERENCES users(user_id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- Data center hardware: switches, RTL, storage, UPS, plotters, etc.
CREATE TABLE IF NOT EXISTS data_center_hardware (
  hardware_id INT AUTO_INCREMENT PRIMARY KEY,
  asset_id VARCHAR(64),
  census_number VARCHAR(64),
  hardware_type VARCHAR(128),
  hardware_make VARCHAR(128),
  hardware_model VARCHAR(128),
  hardware_mac VARCHAR(64),
  hardware_serial_number VARCHAR(128),
  hardware_ip VARCHAR(64),
  hardware_description TEXT,
  hardware_hostname VARCHAR(128),
  last_pm_date DATE NULL,
  warranty_applicability ENUM('yes', 'no', 'na') DEFAULT 'na',
  warranty_expiry_date DATE NULL,
  amc_applicability ENUM('yes', 'no', 'na') DEFAULT 'na',
  amc_expiry_date DATE NULL,
  documents_folder_path VARCHAR(512),
  location VARCHAR(256),
  description TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- In-app notifications
CREATE TABLE IF NOT EXISTS notifications (
  notification_id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NULL,
  title VARCHAR(256) NOT NULL,
  message TEXT NOT NULL,
  severity ENUM('info', 'warning', 'critical', 'success') DEFAULT 'info',
  category VARCHAR(64) DEFAULT 'system',
  audience VARCHAR(32) DEFAULT 'all',
  action_url VARCHAR(256) NULL,
  is_read TINYINT(1) DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_notifications_user FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- SAM: Software Asset Management (vendors, catalog, versions, sections, support contacts)

CREATE TABLE IF NOT EXISTS software_vendors (
  vendor_id INT AUTO_INCREMENT PRIMARY KEY,
  vendor_name VARCHAR(128) NOT NULL,
  contact_person VARCHAR(128),
  email VARCHAR(256),
  phone VARCHAR(64),
  website VARCHAR(512),
  address VARCHAR(512),
  remarks TEXT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS company_sections (
  section_id INT AUTO_INCREMENT PRIMARY KEY,
  section_name VARCHAR(128) NOT NULL,
  section_head VARCHAR(128),
  location VARCHAR(256),
  remarks TEXT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS software_master (
  software_id INT AUTO_INCREMENT PRIMARY KEY,
  software_name VARCHAR(128) NOT NULL,
  vendor_id INT NOT NULL,
  software_category VARCHAR(64) NOT NULL,
  description TEXT,
  criticality ENUM('Critical', 'Important', 'Normal') NOT NULL DEFAULT 'Normal',
  software_status ENUM('Active', 'Deprecated', 'Retired') NOT NULL DEFAULT 'Active',
  central_procurement_reference VARCHAR(128),
  remarks TEXT,
  CONSTRAINT fk_software_master_vendor
    FOREIGN KEY (vendor_id) REFERENCES software_vendors(vendor_id) ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS software_versions (
  version_id INT AUTO_INCREMENT PRIMARY KEY,
  software_id INT NOT NULL,
  version_number VARCHAR(64) NOT NULL,
  release_date DATE NULL,
  support_end_date DATE NULL,
  patch_level VARCHAR(64),
  version_status ENUM('Supported', 'Legacy', 'End_of_Support') NOT NULL DEFAULT 'Supported',
  remarks TEXT,
  CONSTRAINT fk_software_versions_software
    FOREIGN KEY (software_id) REFERENCES software_master(software_id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS software_support_contacts (
  support_contact_id INT AUTO_INCREMENT PRIMARY KEY,
  software_id INT NOT NULL,
  section_id INT NOT NULL,
  vendor_id INT NOT NULL,
  support_person_name VARCHAR(128) NOT NULL,
  designation VARCHAR(128),
  email VARCHAR(256),
  phone VARCHAR(64),
  escalation_contact VARCHAR(256),
  support_type ENUM('L1', 'L2', 'L3', 'Onsite', 'Remote') NOT NULL DEFAULT 'L1',
  support_availability VARCHAR(128),
  remarks TEXT,
  CONSTRAINT fk_support_contacts_software
    FOREIGN KEY (software_id) REFERENCES software_master(software_id) ON DELETE CASCADE,
  CONSTRAINT fk_support_contacts_section
    FOREIGN KEY (section_id) REFERENCES company_sections(section_id) ON DELETE RESTRICT,
  CONSTRAINT fk_support_contacts_vendor
    FOREIGN KEY (vendor_id) REFERENCES software_vendors(vendor_id) ON DELETE RESTRICT
) ENGINE=InnoDB;

CREATE INDEX idx_systems_status ON systems(status);
CREATE INDEX idx_systems_hostname ON systems(hostname);
CREATE INDEX idx_dc_hardware_type ON data_center_hardware(hardware_type);
CREATE INDEX idx_software_master_vendor ON software_master(vendor_id);
CREATE INDEX idx_software_master_category ON software_master(software_category);
CREATE INDEX idx_software_master_status ON software_master(software_status);
CREATE INDEX idx_software_versions_software ON software_versions(software_id);
CREATE INDEX idx_software_versions_status ON software_versions(version_status);
CREATE INDEX idx_support_contacts_software ON software_support_contacts(software_id);
CREATE INDEX idx_support_contacts_section ON software_support_contacts(section_id);

-- Knowledge Bank articles (SOPs, how-tos, FAQs)
CREATE TABLE IF NOT EXISTS knowledge_articles (
  article_id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(256) NOT NULL,
  category VARCHAR(64) NOT NULL DEFAULT 'General',
  summary TEXT,
  content TEXT NOT NULL,
  tags VARCHAR(256),
  author VARCHAR(128),
  status ENUM('published', 'draft') NOT NULL DEFAULT 'published',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE INDEX idx_knowledge_category ON knowledge_articles(category);
CREATE INDEX idx_knowledge_status ON knowledge_articles(status);
