/////////////////////  IMPORTS  ///////////////////////////

import { createClient } from '@supabase/supabase-js';
import { Pool } from 'pg';
import express from 'express';

const app = express();
const port = 3000;

/////////////////////  INITIALIZATIONS  ///////////////////////////

const supabase = createClient(
    process.env.SUPABASE_URL, 
    process.env.SUPABASE_KEY
);

const pool = new Pool({
    connectionString: process.env.DATABASE_URL
});

app.use(express.json());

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





/////////////////////  ENDPOINTS  ///////////////////////////







/////////////////////  START SERVER  ///////////////////////////

app.listen(port, () => {
        console.log(`Server running on port ${port}`);
        healthCheck();
    });