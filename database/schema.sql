BEGIN;

CREATE TABLE products (
    id SERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL CHECK (btrim(name) <> ''),
    brand VARCHAR(60) NOT NULL CHECK (btrim(brand) <> ''),
    price INTEGER NOT NULL CHECK (price > 0),
    memory VARCHAR(60) NOT NULL CHECK (btrim(memory) <> ''),
    power INTEGER NOT NULL CHECK (power > 0),
    purpose TEXT NOT NULL CHECK (btrim(purpose) <> ''),
    image TEXT NOT NULL CHECK (btrim(image) <> '')
);

CREATE TABLE applications (
    id SERIAL PRIMARY KEY,
    company VARCHAR(150) NOT NULL CHECK (btrim(company) <> ''),
    name VARCHAR(100) NOT NULL CHECK (btrim(name) <> ''),
    phone VARCHAR(30) NOT NULL CHECK (btrim(phone) <> ''),
    email VARCHAR(254),
    type VARCHAR(60) NOT NULL CHECK (btrim(type) <> ''),
    volume VARCHAR(50) NOT NULL CHECK (btrim(volume) <> ''),
    message VARCHAR(300),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

COMMIT;
