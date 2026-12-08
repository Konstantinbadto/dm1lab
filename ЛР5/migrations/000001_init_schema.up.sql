-- Collection Tracker: schema follows the 8 entities from Lab 1 ERD.
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT chk_users_username_length CHECK (char_length(trim(username)) >= 3),
    CONSTRAINT chk_users_email_not_empty CHECK (char_length(trim(email)) > 0)
);

CREATE TABLE profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    display_name VARCHAR(100) NOT NULL,
    description TEXT,
    is_public BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT chk_profiles_display_name CHECK (char_length(trim(display_name)) > 0)
);

CREATE TABLE collections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT chk_collections_name CHECK (char_length(trim(name)) > 0)
);

CREATE TABLE item_types (
    id SMALLINT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,
    CONSTRAINT chk_item_types_name CHECK (name IN ('BOOK', 'VINYL', 'BOARD_GAME'))
);

CREATE TABLE item_statuses (
    id SMALLINT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE,
    CONSTRAINT chk_item_statuses_name CHECK (name IN ('IN_STOCK', 'LENT_TO_FRIEND', 'WANTED'))
);

CREATE TABLE items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    collection_id UUID NOT NULL REFERENCES collections(id) ON DELETE CASCADE,
    type_id SMALLINT NOT NULL REFERENCES item_types(id) ON DELETE RESTRICT,
    status_id SMALLINT NOT NULL REFERENCES item_statuses(id) ON DELETE RESTRICT,
    title VARCHAR(255) NOT NULL,
    creator VARCHAR(255),
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT chk_items_title CHECK (char_length(trim(title)) > 0)
);

CREATE TABLE attribute_definitions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    item_type_id SMALLINT NOT NULL REFERENCES item_types(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    data_type VARCHAR(20) NOT NULL,
    is_required BOOLEAN NOT NULL DEFAULT FALSE,
    CONSTRAINT chk_attribute_definitions_name CHECK (char_length(trim(name)) > 0),
    CONSTRAINT chk_attribute_definitions_data_type
        CHECK (data_type IN ('STRING', 'INTEGER', 'NUMBER', 'BOOLEAN', 'DATE')),
    CONSTRAINT uq_attribute_definition_type_name UNIQUE (item_type_id, name)
);

CREATE TABLE item_attribute_values (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    item_id UUID NOT NULL REFERENCES items(id) ON DELETE CASCADE,
    attribute_definition_id UUID NOT NULL REFERENCES attribute_definitions(id) ON DELETE RESTRICT,
    value TEXT NOT NULL,
    CONSTRAINT chk_item_attribute_value_not_empty CHECK (char_length(trim(value)) > 0),
    CONSTRAINT uq_item_attribute_value UNIQUE (item_id, attribute_definition_id)
);

-- Seed reference tables with stable IDs used by the application.
INSERT INTO item_types (id, name) VALUES
    (1, 'BOOK'),
    (2, 'VINYL'),
    (3, 'BOARD_GAME');

INSERT INTO item_statuses (id, name) VALUES
    (1, 'IN_STOCK'),
    (2, 'LENT_TO_FRIEND'),
    (3, 'WANTED');

-- Explicit indexes for all FK columns (PostgreSQL does not create these automatically).
CREATE INDEX idx_profiles_user_id ON profiles(user_id);
CREATE INDEX idx_collections_user_id ON collections(user_id);
CREATE INDEX idx_items_collection_id ON items(collection_id);
CREATE INDEX idx_items_type_id ON items(type_id);
CREATE INDEX idx_items_status_id ON items(status_id);
CREATE INDEX idx_attribute_definitions_item_type_id ON attribute_definitions(item_type_id);
CREATE INDEX idx_item_attribute_values_item_id ON item_attribute_values(item_id);
CREATE INDEX idx_item_attribute_values_definition_id ON item_attribute_values(attribute_definition_id);

-- Common lookup indexes.
CREATE INDEX idx_items_title ON items(title);
CREATE INDEX idx_items_creator ON items(creator);
