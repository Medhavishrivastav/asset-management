-- SAM module tables (run on existing asset_management databases)
-- Usage: mysql -u root -p asset_management < database/migrations/001_sam_module.sql

USE asset_management;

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

CREATE INDEX idx_software_master_vendor ON software_master(vendor_id);
CREATE INDEX idx_software_master_category ON software_master(software_category);
CREATE INDEX idx_software_master_status ON software_master(software_status);
CREATE INDEX idx_software_versions_software ON software_versions(software_id);
CREATE INDEX idx_software_versions_status ON software_versions(version_status);
CREATE INDEX idx_support_contacts_software ON software_support_contacts(software_id);
CREATE INDEX idx_support_contacts_section ON software_support_contacts(section_id);
