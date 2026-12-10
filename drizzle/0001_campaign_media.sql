CREATE TABLE IF NOT EXISTS campaign_media (
  slot TEXT PRIMARY KEY, version TEXT NOT NULL, kind TEXT NOT NULL,
  mime TEXT NOT NULL, size INTEGER NOT NULL, poster BLOB
);
CREATE TABLE IF NOT EXISTS campaign_chunks (
  version TEXT NOT NULL, part INTEGER NOT NULL, data BLOB NOT NULL,
  PRIMARY KEY(version,part)
);
