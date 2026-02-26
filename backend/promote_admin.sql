-- Sentinel Protocol: Initial Admin Promotion Script
-- 1. Register a standard user through the UI (e.g., admin@sentinel.com).
-- 2. Connect to your PostgreSQL database.
-- 3. Run the following command to manually promote the user to a Platform Admin.

UPDATE users 
SET role = 'ADMIN' 
WHERE email = 'admin@sentinel.com';

-- You can also preemptively create the user via SQL if you have the BCrypt hash of the password.
-- Example:
-- INSERT INTO users (email, password, enabled, two_factor_enabled, role, status) 
-- VALUES ('admin@sentinel.com', '$2a$12$YOUR_BCRYPT_HASH_HERE', true, false, 'ADMIN', 'ACTIVE');
