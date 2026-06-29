-- Knowledge Bank articles (run on existing databases)
-- Usage: mysql -u root -p asset_management < database/migrations/002_knowledge_bank.sql

USE asset_management;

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
