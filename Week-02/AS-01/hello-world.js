const express = require('express');
const app = express();
const port = 3000;

const apiInfo = require('./data/api-info.json');

app.use(express.json());

app.get('/', (req, res) => {
  res.json(apiInfo);
});

app.get('/health', (req, res) => {
  res.json({
    'status': 'ok'
  })
})



app.listen(port, () => {
  console.log(`App is listening on port ${port}`);
});