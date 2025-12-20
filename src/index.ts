import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { createWeatherRouter } from './routes';
import { WeatherService } from './weather';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Serve static files from public directory
app.use(express.static(path.join(__dirname, '../public')));

app.use('/api', createWeatherRouter());

app.get('/', (req, res) => {
  res.json({ 
    message: 'Weather API Server is running!',
    features: [
      'High-performance caching',
      'Clean Architecture',
      'TypeScript support',
      'Cache monitoring'
    ]
  });
});

// Add health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development'
  });
});

async function startServer() {
  try {
    app.listen(PORT, () => {
      console.log(`🚀 Server is running on port ${PORT}`);
      console.log(`📊 Health check: http://localhost:${PORT}/health`);
      console.log(`🌤️  Weather API: http://localhost:${PORT}/api/weather`);
      console.log(`📈 Cache stats: http://localhost:${PORT}/api/cache/stats`);
    });

    // Optional: Warm up cache on startup
    if (process.env.CWB_API_KEY && process.env.WARM_UP_CACHE !== 'false') {
      console.log('🔄 Warming up cache...');
      const weatherService = new WeatherService(process.env.CWB_API_KEY);
      await weatherService.warmUpCache();
      console.log('✅ Cache warm-up completed');
    }
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
}

startServer();