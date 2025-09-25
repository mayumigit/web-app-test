const express = require('express');
const { Pool } = require('pg');
const path = require('path');

const app = express();
const port = process.env.PORT || 3000;

// PostgreSQL connection pool
const pool = new Pool({
    user: process.env.PGUSER || 'user',
    host: process.env.PGHOST || 'db',
    database: process.env.PGDATABASE || 'mydatabase',
    password: process.env.PGPASSWORD || 'password',
    port: process.env.PGPORT || 5432,
});

// Initialize database
pool.on('connect', async () => {
    console.log('Connected to PostgreSQL');
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS items (
                id SERIAL PRIMARY KEY,
                name VARCHAR(255) NOT NULL
            );
        `);
        console.log('Items table ensured.');
    } catch (err) {
        console.error('Error ensuring items table:', err);
    }
});

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public'))); // Serve static files if any
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Routes
app.get('/', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM items ORDER BY id ASC');
        res.render('index', { items: result.rows });
    } catch (err) {
        console.error('Error fetching items:', err);
        res.render('index', { items: [], error: 'Failed to load items.' });
    }
});

app.post('/items', async (req, res) => {
    const { name } = req.body;
    if (!name) {
        return res.redirect('/?error=Name is required');
    }
    try {
        await pool.query('INSERT INTO items(name) VALUES($1)', [name]);
        res.redirect('/');
    } catch (err) {
        console.error('Error adding item:', err);
        res.redirect('/?error=Failed to add item.');
    }
});

// Start server
app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
});
