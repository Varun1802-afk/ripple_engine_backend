const express = require('express');
const cors = require('cors');
require('dotenv').config();

const connectDB = require('./config/db');

// Import routes
const sessionRoutes = require('./routes/sessionRoutes');
const worldStateRoutes = require('./routes/worldStateRoutes');
const nodeRoutes = require('./routes/nodeRoutes');
const queueRoutes = require('./routes/queueRoutes');
const alternateDecisionRoutes = require('./routes/alternateDecisionRoutes');

// Import middleware
const errorHandler = require('./middleware/errorHandler');

const app = express();

// Connect to MongoDB Atlas
connectDB();

// Global Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// JSON Syntax Error Guard
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ success: false, error: 'Invalid JSON payload received.' });
  }
  next();
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Ripple Engine Database Service Layer is active',
    timestamp: new Date().toISOString(),
  });
});

// Mount Collection Routes
app.use('/api/sessions', sessionRoutes);
app.use('/api/decision-session', sessionRoutes); // Alias route for decision session updates
app.use('/api/world-state', worldStateRoutes);
app.use('/api/nodes', nodeRoutes);
app.use('/api/queue', queueRoutes);
app.use('/api/alternate-decisions', alternateDecisionRoutes);

// 404 Route Handler
app.use((req, res) => {
  res.status(404).json({ success: false, error: `Route '${req.originalUrl}' not found.` });
});

// Global Error Handling Middleware
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Ripple Engine Backend database service running on port ${PORT}`);
});
