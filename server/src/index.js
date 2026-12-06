import { checkConfig, config } from './config.js';
import { connectDb } from './db.js';
import { createApp } from './app.js';

checkConfig();

try {
  await connectDb();
} catch (error) {
  console.error(`Could not connect to MongoDB at ${config.mongoUri.replace(/\/\/[^@]*@/, '//***@')}.`);
  console.error('Is MongoDB running? Check MONGODB_URI in server/.env.', error.message);
  process.exit(1);
}

createApp().listen(config.port, () => {
  console.log(`API ready on http://localhost:${config.port}`);
});
