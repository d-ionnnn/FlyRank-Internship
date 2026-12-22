const express = require('express');
const { Pool } = require('pg');

const app = express();
const port = 3000;

app.use(express.json());

if (!process.env.DATABASE_URL) {
    throw new Error('Database url is not set');
}

const pool = new Pool({
    connectionString: process.env.DATABASE_URL
});

async function DatabaseInitialization() {
    await pool.query(`
        CREATE TABLE IF NOT EXISTS tasks (
            id SERIAL PRIMARY KEY,
            title TEXT NOT NULL,
            done BOOLEAN NOT NULL DEFAULT FALSE )
        `)

    const { rows } = await pool.query(`SELECT * FROM tasks`)

    if (rows.length === 0) {
        await pool.query(`
            INSERT INTO tasks (title, done)
            VALUES ($1, FALSE), ($2, FALSE), ($3, FALSE)`,
            ['Learn PostgreSQL', 'Containerize the App', 'Test the persistence']
            )
    }
};



function validateID(id) {
    return Number.isInteger(id) && id >= 0;
} 


app.get('/tasks', async (req, res) => {
    const { rows } = await pool.query(`SELECT * FROM tasks`);
    res.json(rows);
});


app.get('/tasks/:id', async (req, res) => {
    const id = Number(req.params.id);

    if (!validateID(id)) {
        return res.status(404).json({ error: 'ID is not valid' })
    }

    const { rows } = await pool.query(`SELECT * FROM tasks WHERE id = $1`, [id]);
    const isEmpty = () => {return rows.length === 0 ? true : false}

    if (isEmpty()) {
        return res.status(404).json({ error: 'Task not found' })    
    }

    res.json(rows[0]);
}); 


async function serverStart() {
    try {
        await DatabaseInitialization(); 
    } catch (error) {
        console.error('Failed to initialize PostgreSQL', error);
        await pool.end();
        process.exitCode = 1
        return
    }

    app.listen(port, () => {
        console.log(`App-Experimental is listening through port ${port}`);
    })
}

serverStart()