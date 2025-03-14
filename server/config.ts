import dotenv from 'dotenv';
dotenv.config();

interface Config {
  port: number;
  gridRows: number;
  gridCols: number;
  defaultContent: string;
}

const config: Config = {
  port: parseInt(process.env.PORT || '3000', 10),
  gridRows: parseInt(process.env.GRID_ROWS || '2', 10),
  gridCols: parseInt(process.env.GRID_COLS || '5', 10),
  defaultContent: process.env.DEFAULT_CONTENT || 'Welcome'
};

export default config;
