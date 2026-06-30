import dotenv from 'dotenv';
dotenv.config();

import { createContainer } from './adapters/config/DependencyInjection';
import { createApp } from './adapters/config/createApp';

const PORT = parseInt(process.env.PORT || '3001', 10);

async function main(): Promise<void> {
  try {
    const container = createContainer();
    const app = await createApp(container);

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

main();
