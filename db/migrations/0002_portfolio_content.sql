-- P01 / P04: Dynamic Portfolio Content (Projects, Journey, Tech Stack)

CREATE TABLE IF NOT EXISTS portfolio_projects (
  id BIGSERIAL PRIMARY KEY,
  slug VARCHAR(120) NOT NULL UNIQUE,
  title VARCHAR(160) NOT NULL,
  description TEXT NOT NULL,
  image_url TEXT NOT NULL DEFAULT '',
  technologies JSONB NOT NULL DEFAULT '[]'::jsonb,
  github_url TEXT NOT NULL DEFAULT '',
  demo_url TEXT NOT NULL DEFAULT '',
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_portfolio_projects_sort
  ON portfolio_projects (is_featured DESC, sort_order ASC, id ASC);

CREATE TABLE IF NOT EXISTS portfolio_journey (
  id BIGSERIAL PRIMARY KEY,
  period VARCHAR(60) NOT NULL,
  type VARCHAR(80) NOT NULL,
  title VARCHAR(160) NOT NULL,
  subtitle VARCHAR(200) NOT NULL DEFAULT '',
  description TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_portfolio_journey_sort
  ON portfolio_journey (sort_order ASC, id ASC);

CREATE TABLE IF NOT EXISTS portfolio_tech_stack (
  id BIGSERIAL PRIMARY KEY,
  category VARCHAR(60) NOT NULL,
  name VARCHAR(80) NOT NULL,
  icon_url TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (category, name)
);

CREATE INDEX IF NOT EXISTS idx_portfolio_tech_stack_sort
  ON portfolio_tech_stack (category ASC, sort_order ASC, id ASC);
