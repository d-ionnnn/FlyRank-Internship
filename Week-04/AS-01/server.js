/////////////////////  IMPORTS  ///////////////////////////

import { createClient } from '@supabase/supabase-js';
import { Pool } from 'pg';
import express from 'express';
import swaggerUi from 'swagger-ui-express';
import { readFileSync } from 'node:fs';

const app = express();
const port = Number(process.env.PORT || 3000);
const openapi = JSON.parse(readFileSync(new URL('./openapi.json', import.meta.url), 'utf8'));

/////////////////////  INITIALIZATIONS  ///////////////////////////

const supabase = createClient(
    process.env.SUPABASE_URL, 
    process.env.SUPABASE_KEY
);

const pool = new Pool({
    connectionString: process.env.DATABASE_URL
});

app.use(express.json());
app.use('/docs', swaggerUi.serve, swaggerUi.setup(openapi));

///////////////////// DEBUG ENDPOINTS  ///////////////////////////

async function healthCheck() {
    try {
        const response = await fetch(
            `${process.env.SUPABASE_URL}/auth/v1/health`,
            {
                headers: {
                    apikey: process.env.SUPABASE_KEY
                }
            }
        );

        console.log(`Supabase Auth: HTTP ${response.status}`);
        console.log(await response.text());
    } catch (error) {
        console.error('Could not reach Supabase Auth:', error);
    }
}

/////////////////////  FUNCTIONS  ///////////////////////////

async function requireAuth(req, res, next) {
    const authHeader = req.get('Authorization');
    const authHeaderSplit = authHeader ? authHeader.trim().split(/\s+/) : [] // Split whenever there are 1 or more whitespace

    if (authHeaderSplit.length !== 2 || authHeaderSplit[0] !== 'Bearer') {
        return res.status(401).json({ error: 'Access token required' })
    }

    const access_token = authHeaderSplit[1];

    const { data: {user}, error } = await supabase.auth.getUser(authHeaderSplit[1])

    if (error) {
        console.log(error)
        return res.status(401).json({ error: 'Invalid or expired token', origin: 'error-requireAuth'})
    }

    req.user = user;
    req.access_token = access_token;
    next();
}

/////////////////////  ENDPOINTS  ///////////////////////////


app.post('/auth/signup', async (req, res) => {
    const email = req.body?.email;
    const password = req.body?.password;

    if (
        email === undefined || password === undefined ||
        typeof email !== 'string' || typeof password !== 'string' ||
        email.trim() === '' || password.trim() === ''
    ) { return res.status(400).json({ error: 'Bad Request', origin: 'post-/auth/signup' })
    }

    const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password: password.trim()
    })

    if (error) {
        return res.status(401).json({ error: error.message, origin: 'post-/auth/signup' })
    }

    return res.status(201).json({ message: 'Created' })
})

app.post('/auth/login', async (req, res) => {
    const email = req.body?.email;
    const password = req.body?.password;

    if (
        email === undefined || password === undefined ||
        typeof email !== 'string' || typeof password !== 'string' ||
        email.trim() === '' || password.trim() === ''
    ) { return res.status(400).json({ error: 'Bad Request', origin: 'post-/auth/signup' })
    }
    
    const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: password.trim()
    })

    if (error) {
        return res.status(401).json({ error: error.message, origin: 'post-/auth/login' })
    }

    return res.status(200).json({
        access_token: data.session.access_token,
        refresh_token: data.session.refresh_token
    })
})

app.get('/public/info', (req, res) => {
    return res.status(200).json({ message: 'Welcome stranger! This info is public.' })
})

app.get('/protected/profile', requireAuth, async (req, res) => {
    return res.status(200).json({
        id: req.user.id, 
        email: req.user.email,
        created_at: req.user.created_at})
})

app.get('/protected/dashboard', requireAuth, (req, res) => {
    return res.status(200).json({
        id: req.user.id, 
        email: req.user.email,
        created_at: req.user.created_at
    })
})

app.post('/auth/logout', requireAuth, async (req, res) => {
    const { error } = await supabase.auth.signOut(req.access_token)

    if (error) {
        console.log(error)
        return res.status(500).json({ error: error.message, origin: 'get-/auth/logout' })
    }

    console.log(error)
    return res.sendStatus(204)
})

/////////////////////  START SERVER  ///////////////////////////

app.listen(port, () => {
        console.log(`Server running on port ${port}`);
        healthCheck();
    });