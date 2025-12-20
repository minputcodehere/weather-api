"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const dotenv_1 = __importDefault(require("dotenv"));
const path_1 = __importDefault(require("path"));
const routes_1 = require("./routes");
const weather_1 = require("./weather");
dotenv_1.default.config();
const app = (0, express_1.default)();
const PORT = process.env.PORT || 3001;
app.use((0, cors_1.default)());
app.use(express_1.default.json());
// Serve static files from public directory
app.use(express_1.default.static(path_1.default.join(__dirname, '../public')));
app.use('/api', (0, routes_1.createWeatherRouter)());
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
            const weatherService = new weather_1.WeatherService(process.env.CWB_API_KEY);
            await weatherService.warmUpCache();
            console.log('✅ Cache warm-up completed');
        }
    }
    catch (error) {
        console.error('❌ Failed to start server:', error);
        process.exit(1);
    }
}
startServer();
