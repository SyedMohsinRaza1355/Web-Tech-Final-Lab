import app from './app.js';

const port = process.env.PORT || 5000;
app.listen(port, (error) => {
  if (error) throw error;
  console.log(`API listening on http://localhost:${port}`);
});
