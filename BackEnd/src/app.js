import express from 'express';
import notfound from './middlewares/notFound.js';

const app = express();

app.get("/", (req, res) => {
    res.send('Hello World')
});

app.use(notfound);

export default app;