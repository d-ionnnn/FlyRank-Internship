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

//========================================FUNCTIONS=========================================//

function validateID(id) {
    return Number.isInteger(id) && id >= 0;
} 

//===================================ENDPOINTS/QUERIES=====================================//


app.get('/tasks', async (req, res) => {
    const { rows } = await pool.query(`SELECT * FROM tasks`);
    res.json(rows);
});


app.get('/tasks/:id', async (req, res) => {
    const id = Number(req.params.id);

    if (!validateID(id)) {
        return res.status(404).json({ error: 'ID is not valid', origin: 'GET-validateID'})
    }

    const { rows } = await pool.query(`SELECT * FROM tasks WHERE id = $1`, [id]);
    const isEmpty = () => {return rows.length === 0 ? true : false};

    if (isEmpty()) {
        return res.status(404).json({ error: 'Task not found', origin: 'GET-isEmpty()' })    
    }

    res.json(rows[0]);
}); 


app.post('/tasks', async (req, res) => {
    const title = req.body?.title;

    if (typeof title !== 'string' || title.trim() === '') {
        return res.status(400).json({error: 'Invalid title', origin: 'POST'})
    }

    const row = await pool.query(`
        INSERT INTO tasks (title, done) 
        VALUES ($1, FALSE) RETURNING *`,
        [title.trim()]
        )

    const extractedRows = row.rows;
    res.status(201).json(extractedRows)
});


app.put('/tasks/:id', async (req, res) => {
    const id = Number(req.params?.id);
    const title = req.body?.title;
    const done = req.body?.done;

    if (!validateID(id)) {
        return res.status(400).json({ error: 'Invalid id', origin: 'PUT-validateID'})
    }

    if (
        title === undefined || done === undefined ||
        typeof title !== 'string' || title.trim() === '' ||
        typeof done !== 'boolean'
    ) { return res.status(400).json({ error: 'Invalid request body', origin: 'PUT-request-body'}) }

    const { rows }  = await pool.query(`
        UPDATE tasks 
        SET title = $1, done = $2
        WHERE id = $3 RETURNING *`,
        [title.trim(), done, id]
    )

    if (rows.length === 0) {
        return res.status(404).json({ error: 'Unknown id', origin: 'PUT-rows.length' })
    }
    
    res.json(rows[0]);
})

app.delete('/tasks/:id', async (req, res) => {
    const id = Number(req.params?.id);

    if (!validateID(id)) {
        return res.status(400).json({ error: 'Invalid id', origin: 'DELETE-validateID'})
    }

    const { rows }  = await pool.query(`
        DELETE FROM tasks
        WHERE id = $1 RETURNING *`,
        [id]
        )

    if (rows.length === 0) {
        return res.status(404).json({ error: 'Unknown id', origin: 'DELETE-rows.length' })
    }

    res.status(204).end();
})

//========================================SERVER START=========================================//


async function serverStart() {
    try {
        await DatabaseInitialization(); 
    } catch (error) {
        console.error('Failed to initialize PostgreSQL', error);
        await pool.end();
        process.exitCode = 1;
        return;
    }

    app.listen(port, () => {
        console.log(`App-Experimental is listening through port ${port}`);
    })
}

serverStart()