CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  username VARCHAR(50) NOT NULL UNIQUE,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  display_name VARCHAR(100) NOT NULL,
  description TEXT,
  is_public BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS collections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS item_types (
  id SMALLSERIAL PRIMARY KEY,
  name VARCHAR(50) NOT NULL UNIQUE
);
CREATE TABLE IF NOT EXISTS item_statuses (
  id SMALLSERIAL PRIMARY KEY,
  name VARCHAR(50) NOT NULL UNIQUE
);
CREATE TABLE IF NOT EXISTS items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  collection_id UUID NOT NULL REFERENCES collections(id) ON DELETE CASCADE,
  type_id SMALLINT NOT NULL REFERENCES item_types(id),
  status_id SMALLINT NOT NULL REFERENCES item_statuses(id),
  title VARCHAR(255) NOT NULL,
  creator VARCHAR(255),
  description TEXT,
  created_at TIMESTAMP NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS attribute_definitions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  item_type_id SMALLINT NOT NULL REFERENCES item_types(id),
  name VARCHAR(100) NOT NULL,
  data_type VARCHAR(20) NOT NULL,
  is_required BOOLEAN NOT NULL DEFAULT FALSE
);
CREATE TABLE IF NOT EXISTS item_attribute_values (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  item_id UUID NOT NULL REFERENCES items(id) ON DELETE CASCADE,
  attribute_definition_id UUID NOT NULL REFERENCES attribute_definitions(id),
  value TEXT NOT NULL,
  UNIQUE(item_id, attribute_definition_id)
);
INSERT INTO item_types(name) VALUES ('BOOK'), ('VINYL'), ('BOARD_GAME') ON CONFLICT (name) DO NOTHING;
INSERT INTO item_statuses(name) VALUES ('IN_STOCK'), ('LENT_TO_FRIEND'), ('WANTED') ON CONFLICT (name) DO NOTHING;
CREATE INDEX IF NOT EXISTS idx_collections_user_created ON collections(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_items_collection_created ON items(collection_id, created_at DESC);
