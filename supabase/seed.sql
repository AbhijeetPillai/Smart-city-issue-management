-- Categories
INSERT INTO categories (name, description, icon) VALUES
('Potholes & Roads',   'Damaged roads, potholes, or unsafe paths.',          'road'),
('Waste Management',   'Garbage dumps, uncollected trash, or hazardous waste.','trash'),
('Street Lighting',    'Broken or flickering streetlights.',                  'lightbulb'),
('Water & Drainage',   'Broken pipes, water leaks, or drainage issues.',      'droplet'),
('Public Spaces',      'Parks, public transport stops, or public buildings.', 'tree'),
('Traffic & Signals',  'Abandoned vehicles or damaged traffic signals.',      'car');

-- Admin account: admin@smartcity.com / Admin@123
-- bcrypt hash of "Admin@123" with 10 rounds
INSERT INTO user_profiles (email, password_hash, full_name, role) VALUES
('admin@smartcity.com',
 '$2b$10$HQB2RRNIuTFKv2JkRZMLO.E2hD4MsoCdwHEeVA0K6V/rei1HNTYlS',
 'System Administrator',
 'admin');
