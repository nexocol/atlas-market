CREATE TABLE admins (id INTEGER PRIMARY KEY CHECK(id=1), username TEXT NOT NULL, salt TEXT NOT NULL, verifier TEXT NOT NULL, generation INTEGER NOT NULL DEFAULT 1);
--> statement-breakpoint
CREATE TABLE sessions (token TEXT PRIMARY KEY, expires INTEGER NOT NULL, generation INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE login_limits (bucket TEXT PRIMARY KEY, count INTEGER NOT NULL, expires INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE catalog (id INTEGER PRIMARY KEY CHECK(id=1), revision INTEGER NOT NULL, data TEXT NOT NULL);
--> statement-breakpoint
CREATE TABLE pictures (id TEXT PRIMARY KEY, data BLOB NOT NULL);
