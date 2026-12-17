const path = require('path');
const express = require('express');
const cors = require('cors');

const devicesRoutes = require('./routes/devices.routes');
const servicesRoutes = require('./routes/services.routes');
const maintenancesRoutes = require('./routes/maintenances.routes');
const errorHandler = require('./middleware/errorHandler');

const app = express();

app.use(cors());
app.use(express.json());

// Servir los archivos estáticos del frontend
app.use(express.static(path.join(__dirname, '..', 'public')));

app.use('/api/devices', devicesRoutes);
app.use('/api/services', servicesRoutes);
app.use('/api/maintenances', maintenancesRoutes);

// El middleware de errores siempre va al final
app.use(errorHandler);

module.exports = app;
