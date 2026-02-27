const fs = require('fs');
const path = require('path');

const componentsPath = path.join(__dirname, 'data/components.json');
const circuitsPath = path.join(__dirname, 'data/circuits.json');

function readData(file) {
    if (!fs.existsSync(file)) return [];
    return JSON.parse(fs.readFileSync(file));
}

function writeData(file, data) {
    fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

module.exports = function(app) {

    app.get('/components', (req, res) => {
        res.json(readData(componentsPath));
    });

    app.get('/components/:id', (req, res) => {
        const data = readData(componentsPath);
        const item = data.find(c => c.id == req.params.id);
        if (!item) return res.status(404).json({ error: 'Component not found' });
        res.json(item);
    });

    app.post('/components', (req, res) => {
        const data = readData(componentsPath);

        const newComponent = {
            id: Date.now(),
            name: req.body.name,
            type: req.body.type,
            value: req.body.value,
            powerRating: req.body.powerRating
        };

        data.push(newComponent);
        writeData(componentsPath, data);

        res.status(201).json(newComponent);
    });

    app.put('/components/:id', (req, res) => {
        const data = readData(componentsPath);
        const index = data.findIndex(c => c.id == req.params.id);
        if (index === -1)
            return res.status(404).json({ error: 'Component not found' });

        data[index] = { id: data[index].id, ...req.body };
        writeData(componentsPath, data);

        res.json(data[index]);
    });

    app.patch('/components/:id', (req, res) => {
        const data = readData(componentsPath);
        const component = data.find(c => c.id == req.params.id);
        if (!component)
            return res.status(404).json({ error: 'Component not found' });

        Object.keys(req.body).forEach(key => {
            component[key] = req.body[key] + "_updated";
        });

        writeData(componentsPath, data);
        res.json(component);
    });

    app.delete('/components/:id', (req, res) => {
        let data = readData(componentsPath);
        data = data.filter(c => c.id != req.params.id);
        writeData(componentsPath, data);
        res.json({ message: 'Component deleted' });
    });

    // ===== CIRCUITS =====

    app.get('/circuits', (req, res) => {
        res.json(readData(circuitsPath));
    });

    app.get('/circuits/:id', (req, res) => {
        const data = readData(circuitsPath);
        const item = data.find(c => c.id == req.params.id);
        if (!item) return res.status(404).json({ error: 'Circuit not found' });
        res.json(item);
    });

    app.post('/circuits', (req, res) => {
        const data = readData(circuitsPath);

        const newCircuit = {
            id: Date.now(),
            name: req.body.name,
            voltage: req.body.voltage,
            current: req.body.current,
            components: req.body.components || [],
            isActive: req.body.isActive || false
        };

        data.push(newCircuit);
        writeData(circuitsPath, data);

        res.status(201).json(newCircuit);
    });

    app.put('/circuits/:id', (req, res) => {
        const data = readData(circuitsPath);
        const index = data.findIndex(c => c.id == req.params.id);
        if (index === -1)
            return res.status(404).json({ error: 'Circuit not found' });

        data[index] = { id: data[index].id, ...req.body };
        writeData(circuitsPath, data);

        res.json(data[index]);
    });

    app.patch('/circuits/:id', (req, res) => {
        const data = readData(circuitsPath);
        const circuit = data.find(c => c.id == req.params.id);
        if (!circuit)
            return res.status(404).json({ error: 'Circuit not found' });

        Object.assign(circuit, req.body);
        circuit.lastModified = Date.now();

        writeData(circuitsPath, data);
        res.json(circuit);
    });

    app.delete('/circuits/:id', (req, res) => {
        let data = readData(circuitsPath);
        data = data.filter(c => c.id != req.params.id);
        writeData(circuitsPath, data);
        res.json({ message: 'Circuit deleted' });
    });
};