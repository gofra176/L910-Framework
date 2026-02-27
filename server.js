const createApp = require('./framework/app');
const routes = require('./routes');

const app = createApp();

app.use((req, res, next) => {
    console.log(`${req.method} ${req.url}`);
    next();
});

app.use((req, res, next) => {
    if (['POST','PUT','PATCH'].includes(req.method)) {
        let body = '';

        req.on('data', chunk => {
            body += chunk;
        });

        req.on('end', () => {
            try {
                req.body = body ? JSON.parse(body) : {};
                next();
            } catch {
                res.status(400).json({ error: 'Invalid JSON' });
            }
        });
    } else {
        next();
    }
});

routes(app);

app.listen(3000, () => {
    console.log('⚡ Electro server running on port 3000');
});