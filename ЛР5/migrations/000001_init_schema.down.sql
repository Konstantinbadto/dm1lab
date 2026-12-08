-- Remove dependent tables first. Reference tables are removed after items.
DROP TABLE IF EXISTS item_attribute_values;
DROP TABLE IF EXISTS attribute_definitions;
DROP TABLE IF EXISTS items;
DROP TABLE IF EXISTS item_statuses;
DROP TABLE IF EXISTS item_types;
DROP TABLE IF EXISTS collections;
DROP TABLE IF EXISTS profiles;
DROP TABLE IF EXISTS users;
