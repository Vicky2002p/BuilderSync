require('dotenv').config();
const app = require('./app');

const port = process.env.PORT || 5001;
const apiUrl = process.env.API_URL || `http://localhost:${port}`;

app.listen(port, () => {
  console.log(`🚀 Server running at ${apiUrl}`);
});