import app from './app.js';
import { connectDB } from './config/db.js';
import { ensureSeeded } from './utils/seed.js';

const PORT = process.env.BACKEND_PORT || 4000;

async function start() {
  await connectDB();
  await ensureSeeded();
  app.listen(PORT, () => {
    console.log(`Jahid Daily Blog API server listening on port ${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start Jahid Daily Blog API server:', err);
  process.exit(1);
});
