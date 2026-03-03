import express from 'express';
import logger from './middleware/logger.js';
import { NotFoundError } from './utils/errors.js';
import errorHandler from './middleware/errorHandler.js';
import contacts from './routes/contacts.js';

const app = express();

app.use(express.json());

app.use(logger);

app.use('/api/contacts', contacts);

app.use('/', (req, res) => {
    throw new NotFoundError('Route not found');
});

app.use(errorHandler);

const PORT = process.env.PORT || 8000;
app.listen(PORT, () => console.log(`Server started on port ${PORT}`));
