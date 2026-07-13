import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import routes from './routes/index.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';
import { env, isProd } from './config/env.js';

export const app = express();

app.use(cors({ origin: env.corsOrigin === '*' ? true : env.corsOrigin.split(',') }));
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan(isProd ? 'combined' : 'dev'));

// Only used when Cloudinary isn't configured - see src/services/image.service.js.
app.use('/uploads', express.static('uploads'));

app.use('/api', routes);

app.use(notFoundHandler);
app.use(errorHandler);
