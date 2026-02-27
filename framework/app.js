const http = require('http');
const url = require('url');

function createApp() {
    const routes = [];
    const middlewares = [];

    function app(req, res) {
        let idx = 0;

        res.status = function(code) {
            res.statusCode = code;
            return res;
        };

        res.send = function(data) {
            if (typeof data === 'object') {
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify(data));
            } else {
                res.end(data);
            }
        };

        res.json = function(data) {
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify(data));
        };

        const parsedUrl = url.parse(req.url, true);
        req.query = parsedUrl.query;
        req.pathname = parsedUrl.pathname;
        req.params = {};
        req.body = {};

        function next(err) {
            if (err) {
                return errorHandler(err, req, res);
            }

            const middleware = middlewares[idx++];
            if (middleware) {
                middleware(req, res, next);
            } else {
                handleRoute();
            }
        }

        function handleRoute() {
            const route = routes.find(r =>
                r.method === req.method &&
                matchPath(r.path, req.pathname, req)
            );

            if (route) {
                try {
                    route.handler(req, res);
                } catch (err) {
                    errorHandler(err, req, res);
                }
            } else {
                res.status(404).json({ error: 'Route not found' });
            }
        }

        next();
    }

    function matchPath(routePath, actualPath, req) {
        const routeParts = routePath.split('/');
        const actualParts = actualPath.split('/');

        if (routeParts.length !== actualParts.length) return false;

        for (let i = 0; i < routeParts.length; i++) {
            if (routeParts[i].startsWith(':')) {
                req.params[routeParts[i].slice(1)] = actualParts[i];
            } else if (routeParts[i] !== actualParts[i]) {
                return false;
            }
        }
        return true;
    }

    function errorHandler(err, req, res) {
        console.error(err);
        res.status(500).json({ error: 'Internal Server Error' });
    }

    app.use = function(middleware) {
        middlewares.push(middleware);
    };

    ['GET','POST','PUT','PATCH','DELETE'].forEach(method => {
        app[method.toLowerCase()] = function(path, handler) {
            routes.push({ method, path, handler });
        };
    });

    app.listen = function(port, callback) {
        const server = http.createServer(app);
        server.listen(port, callback);
    };

    return app;
}

module.exports = createApp;