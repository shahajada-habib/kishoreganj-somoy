-- Single-row site-wide settings (name, tagline, logo, contact, social
-- links) editable from the admin CMS instead of being hard-coded in the
-- frontend. No id is inserted here -- the application creates the row
-- (fixed id = 1) the first time an admin saves the settings form; until
-- then the public/admin read endpoint returns sensible defaults without
-- persisting anything.
CREATE TABLE IF NOT EXISTS site_settings (
    id BIGINT NOT NULL,
    site_name VARCHAR(150),
    tagline VARCHAR(255),
    logo_url VARCHAR(500),
    phone VARCHAR(50),
    email VARCHAR(150),
    address VARCHAR(255),
    facebook_url VARCHAR(500),
    youtube_url VARCHAR(500),
    twitter_url VARCHAR(500),
    instagram_url VARCHAR(500),
    created_at DATETIME(6),
    updated_at DATETIME(6),
    PRIMARY KEY (id)
);
