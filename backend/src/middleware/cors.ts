import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

export default cors({
  origin: process.env.WEBAPP_URL,
  credentials: true
});
