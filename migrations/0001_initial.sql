CREATE TABLE IF NOT EXISTS diagnoses (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL,
  session_id TEXT NOT NULL,
  ip_hash TEXT,
  user_agent TEXT,
  answers_json TEXT NOT NULL,
  result_json TEXT NOT NULL,
  score_global REAL NOT NULL,
  niveau TEXT NOT NULL,
  profile TEXT NOT NULL,
  saved_lead_id TEXT
);

CREATE TABLE IF NOT EXISTS leads (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  whatsapp TEXT NOT NULL,
  score_global REAL NOT NULL,
  niveau TEXT NOT NULL,
  profile TEXT NOT NULL,
  risks_json TEXT NOT NULL,
  recommendations_json TEXT NOT NULL,
  result_json TEXT NOT NULL,
  session_id TEXT NOT NULL,
  ip_hash TEXT
);

CREATE TABLE IF NOT EXISTS attempts (
  ip_hash TEXT NOT NULL,
  day TEXT NOT NULL,
  count INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (ip_hash, day)
);

CREATE INDEX IF NOT EXISTS idx_leads_created_at ON leads(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_diagnoses_created_at ON diagnoses(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_leads_email ON leads(email);
