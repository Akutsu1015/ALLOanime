-- Users table
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  role TEXT DEFAULT 'user' CHECK(role IN ('user', 'admin', 'moderator')),
  avatar TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Animes table
CREATE TABLE IF NOT EXISTS animes (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  title_vo TEXT,
  title_romaji TEXT,
  description TEXT,
  long_description TEXT,
  year INTEGER,
  episodes INTEGER DEFAULT 1,
  duration TEXT,
  rating REAL DEFAULT 0.0,
  status TEXT DEFAULT 'ongoing' CHECK(status IN ('ongoing', 'completed', 'upcoming')),
  image TEXT,
  banner TEXT,
  trailer TEXT,
  created_by TEXT,
  is_public BOOLEAN DEFAULT 0,
  license_type TEXT CHECK(license_type IN ('personal', 'public-domain', 'creative-commons', 'owned')),
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
);

-- Categories table
CREATE TABLE IF NOT EXISTS categories (
  id TEXT PRIMARY KEY,
  name TEXT UNIQUE NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  description TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Anime_Categories junction table
CREATE TABLE IF NOT EXISTS anime_categories (
  anime_id TEXT NOT NULL,
  category_id TEXT NOT NULL,
  PRIMARY KEY (anime_id, category_id),
  FOREIGN KEY (anime_id) REFERENCES animes(id) ON DELETE CASCADE,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
);

-- Languages table
CREATE TABLE IF NOT EXISTS languages (
  id TEXT PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL
);

-- Anime_Languages junction table
CREATE TABLE IF NOT EXISTS anime_languages (
  anime_id TEXT NOT NULL,
  language_id TEXT NOT NULL,
  PRIMARY KEY (anime_id, language_id),
  FOREIGN KEY (anime_id) REFERENCES animes(id) ON DELETE CASCADE,
  FOREIGN KEY (language_id) REFERENCES languages(id) ON DELETE CASCADE
);

-- Videos table
CREATE TABLE IF NOT EXISTS videos (
  id TEXT PRIMARY KEY,
  anime_id TEXT NOT NULL,
  episode_number INTEGER DEFAULT 1,
  title TEXT,
  original_filename TEXT NOT NULL,
  filename TEXT NOT NULL,
  filepath TEXT NOT NULL,
  thumbnail TEXT,
  size BIGINT,
  duration REAL,
  format TEXT,
  resolution TEXT,
  bitrate INTEGER,
  status TEXT DEFAULT 'processing' CHECK(status IN ('uploading', 'processing', 'ready', 'failed', 'scanning')),
  error_message TEXT,
  language TEXT DEFAULT 'fr',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (anime_id) REFERENCES animes(id) ON DELETE CASCADE
);

-- Watch history
CREATE TABLE IF NOT EXISTS watch_history (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  video_id TEXT NOT NULL,
  progress REAL DEFAULT 0.0,
  completed BOOLEAN DEFAULT 0,
  last_watched_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (video_id) REFERENCES videos(id) ON DELETE CASCADE,
  UNIQUE(user_id, video_id)
);

-- Favorites
CREATE TABLE IF NOT EXISTS favorites (
  user_id TEXT NOT NULL,
  anime_id TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, anime_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (anime_id) REFERENCES animes(id) ON DELETE CASCADE
);

-- Ratings
CREATE TABLE IF NOT EXISTS ratings (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  anime_id TEXT NOT NULL,
  rating REAL NOT NULL CHECK(rating >= 0 AND rating <= 5),
  review TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (anime_id) REFERENCES animes(id) ON DELETE CASCADE,
  UNIQUE(user_id, anime_id)
);

-- Upload jobs
CREATE TABLE IF NOT EXISTS upload_jobs (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  anime_id TEXT,
  video_id TEXT,
  status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'uploading', 'validating', 'converting', 'generating_thumbnail', 'scraping', 'completed', 'failed')),
  progress REAL DEFAULT 0.0,
  error_message TEXT,
  metadata TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (anime_id) REFERENCES animes(id) ON DELETE CASCADE,
  FOREIGN KEY (video_id) REFERENCES videos(id) ON DELETE CASCADE
);

-- External IDs for scraping
CREATE TABLE IF NOT EXISTS external_ids (
  anime_id TEXT NOT NULL,
  provider TEXT NOT NULL CHECK(provider IN ('tmdb', 'anilist', 'mal', 'imdb')),
  external_id TEXT NOT NULL,
  PRIMARY KEY (anime_id, provider),
  FOREIGN KEY (anime_id) REFERENCES animes(id) ON DELETE CASCADE
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_animes_status ON animes(status);
CREATE INDEX IF NOT EXISTS idx_animes_created_by ON animes(created_by);
CREATE INDEX IF NOT EXISTS idx_animes_rating ON animes(rating DESC);
CREATE INDEX IF NOT EXISTS idx_animes_year ON animes(year DESC);
CREATE INDEX IF NOT EXISTS idx_videos_anime_id ON videos(anime_id);
CREATE INDEX IF NOT EXISTS idx_videos_status ON videos(status);
CREATE INDEX IF NOT EXISTS idx_watch_history_user_id ON watch_history(user_id);
CREATE INDEX IF NOT EXISTS idx_upload_jobs_user_id ON upload_jobs(user_id);
CREATE INDEX IF NOT EXISTS idx_upload_jobs_status ON upload_jobs(status);

-- Full-text search
CREATE VIRTUAL TABLE IF NOT EXISTS animes_fts USING fts5(
  title, 
  title_vo, 
  description,
  content='animes',
  content_rowid='rowid'
);

-- Triggers for FTS
CREATE TRIGGER IF NOT EXISTS animes_fts_insert AFTER INSERT ON animes BEGIN
  INSERT INTO animes_fts(rowid, title, title_vo, description)
  VALUES (new.rowid, new.title, new.title_vo, new.description);
END;

CREATE TRIGGER IF NOT EXISTS animes_fts_delete AFTER DELETE ON animes BEGIN
  DELETE FROM animes_fts WHERE rowid = old.rowid;
END;

CREATE TRIGGER IF NOT EXISTS animes_fts_update AFTER UPDATE ON animes BEGIN
  UPDATE animes_fts SET 
    title = new.title,
    title_vo = new.title_vo,
    description = new.description
  WHERE rowid = new.rowid;
END;

-- Update timestamps trigger
CREATE TRIGGER IF NOT EXISTS update_animes_timestamp 
AFTER UPDATE ON animes FOR EACH ROW
BEGIN
  UPDATE animes SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

CREATE TRIGGER IF NOT EXISTS update_videos_timestamp 
AFTER UPDATE ON videos FOR EACH ROW
BEGIN
  UPDATE videos SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

CREATE TRIGGER IF NOT EXISTS update_users_timestamp 
AFTER UPDATE ON users FOR EACH ROW
BEGIN
  UPDATE users SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;
