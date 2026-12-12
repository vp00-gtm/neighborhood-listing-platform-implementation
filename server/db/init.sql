CREATE TABLE IF NOT EXISTS properties (
    id VARCHAR(64) PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    street VARCHAR(255) NOT NULL,
    city VARCHAR(100) NOT NULL,
    state VARCHAR(50) NOT NULL,
    zip_code VARCHAR(20) NOT NULL,
    price INT NOT NULL,
    bedrooms INT NOT NULL,
    bathrooms DECIMAL(3,1) NOT NULL,
    square_feet INT NOT NULL,
    image_url TEXT NOT NULL,
    image_alt TEXT NOT NULL,
    property_type VARCHAR(50) NOT NULL,
    is_featured BOOLEAN NOT NULL DEFAULT FALSE,
    agent_id VARCHAR(64) NOT NULL
);

ALTER TABLE properties
    ADD COLUMN IF NOT EXISTS is_featured BOOLEAN NOT NULL DEFAULT FALSE,
    ADD COLUMN IF NOT EXISTS agent_id VARCHAR(64);

CREATE TABLE IF NOT EXISTS agents (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(50) NOT NULL,
    brokerage VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS sponsors (
    id VARCHAR(64) PRIMARY KEY,
    business_name VARCHAR(255) NOT NULL,
    headline VARCHAR(255) NOT NULL,
    cta_text VARCHAR(100) NOT NULL,
    target_url TEXT NOT NULL,
    logo_url TEXT NOT NULL,
    logo_alt TEXT NOT NULL
);

INSERT INTO agents (id, name, email, phone, brokerage) VALUES
('agent-01', 'Morgan Ellis', 'morgan@haven.example', '+1-626-555-0142', 'Haven Realty'),
('agent-02', 'Jordan Lee', 'jordan@haven.example', '+1-213-555-0184', 'Haven Realty')
ON CONFLICT (id) DO NOTHING;

UPDATE properties SET agent_id = 'agent-01' WHERE agent_id IS NULL;
ALTER TABLE properties ALTER COLUMN agent_id SET NOT NULL;
UPDATE properties SET is_featured = TRUE WHERE id = 'prop-101';

INSERT INTO properties (
    id, title, street, city, state, zip_code, price, bedrooms, bathrooms,
    square_feet, image_url, image_alt, property_type, is_featured, agent_id
) VALUES
('prop-101', 'Mid-Century Modern Villa', '1428 Elm Avenue', 'Pasadena', 'CA', '91104', 1250000, 3, 2.0, 2100, 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=85', 'Single-story mid-century home with large windows and a landscaped lawn', 'single-family', TRUE, 'agent-01'),
('prop-102', 'Downtown High-Rise Loft', '400 South Spring St #8B', 'Los Angeles', 'CA', '90013', 789000, 1, 1.0, 950, 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1200&q=85', 'Open-concept loft interior with exposed brick and city views', 'condo', FALSE, 'agent-02'),
('prop-103', 'Craftsman Family Residence', '2214 Raymond Avenue', 'Long Beach', 'CA', '90806', 915000, 4, 3.0, 2450, 'https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=1200&q=85', 'Two-story craftsman home with a covered wood porch and gabled roof', 'single-family', FALSE, 'agent-01')
ON CONFLICT (id) DO NOTHING;

INSERT INTO sponsors (
    id, business_name, headline, cta_text, target_url, logo_url, logo_alt
) VALUES (
    'spon-01',
    'Pacific Coast Mortgage',
    'Find a mortgage that feels right for your next chapter.',
    'Explore your options',
    'https://example.com/rates',
    'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=160&q=85',
    'Pacific Coast Mortgage brand mark'
)
ON CONFLICT (id) DO NOTHING;
