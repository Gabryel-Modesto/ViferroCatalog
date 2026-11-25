import express from 'express';
import notfound from './middlewares/notFound.js';
import errorHandler from './middlewares/errorHandler.js';
import healtRoutes from './routes/healt.routes.js'

const app = express();

app.get("/", (req, res) => {
    res.send('Hello World')
});
app.use('/api', healtRoutes);

app.use(notfound);
app.use(errorHandler);

export default app;