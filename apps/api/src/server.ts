import app from './app.js';
import { env } from './config/env.js';

const port = env.PORT || 4000;

app.listen(port, () => {
  console.log(`🚀 Smart Waste API server is running on http://localhost:${port}`);
  console.log(`🏥 Health check available at http://localhost:${port}/health`);
});
