const fs = require('fs');
const path = require('path');
const pool = require('./db');

const applySchema = async () => {
    try {
        const schemaPath = path.join(__dirname, '../voltcompute/schema.sql');
        const schemaSql = fs.readFileSync(schemaPath, 'utf8');

        console.log('Applying schema...');
        await pool.query(schemaSql);
        console.log('Schema applied successfully.');

        // Seed Test User
        const checkUser = await pool.query("SELECT * FROM users WHERE email = 'admin@voltcompute.com'");
        if (checkUser.rows.length === 0) {
            console.log('Seeding test user...');
            await pool.query(`
                INSERT INTO users (email, balance) 
                VALUES ('admin@voltcompute.com', 2.00); -- $2.00 starting balance
            `);
            console.log('Test user seeded.');
        } else {
            console.log('Test user already exists.');
        }

        process.exit(0);
    } catch (err) {
        console.error('Error applying schema:', err);
        process.exit(1);
    }
};

applySchema();
