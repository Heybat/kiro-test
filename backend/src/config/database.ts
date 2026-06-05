import { Sequelize } from 'sequelize';
import { env } from './env';
import { logger } from './logger';

const storage = env.NODE_ENV === 'test' ? ':memory:' : env.DB_PATH;

export const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage,
  logging: (msg) => {
    if (env.NODE_ENV === 'development') logger.debug(msg);
  },
  define: {
    underscored: true,
    timestamps: true,
  },
});
