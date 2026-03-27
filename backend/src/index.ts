import dotEnv from 'dotenv';
import sequelize from './config/Database';
import { app } from './App';
import logger from './utils/Logger';

dotEnv.config(); 

const PORT = parseInt(process.env.PORT || "3001", 10);

const start = async () => {
  try {
    await sequelize.authenticate();
    logger.info("Database connection established successfully.");

    await sequelize.sync({alter: true});
    logger.info("Database models synchronized.");

    app.listen(PORT, () => {
      logger.info(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    logger.error({ err: error }, "Unable to start server");
    process.exit(1);
  }
};

start();