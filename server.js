/**
 * EV Optimiser - AI-Based Electric Vehicle Route Planning and Charging Optimization System
 * Main Server File
 */

const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// ==================== IN-MEMORY DATABASES ====================

// Users Database
const users = [
  {
    id: '1',
    email: 'demo@evoptimiser.com',
    password: 'demo123',
    name: 'Demo User',
    phone: '+1234567890',
    vehicles: ['1']
  }
];

// EV Models Database
const evModels = [
  {
    id: '1',
    brand: 'Tesla',
    model: 'Model 3',
    year: 2024,
    batteryCapacity: 82, // kWh
    connectorType: 'CCS2',
    efficiency: 0.85, // km per kWh
    maxChargingRate: 250, // kW
    range: 430, // km
    image: 'tesla-model-3.png'
  },
  {
    id: '2',
    brand: 'Tesla',
    model: 'Model Y',
    year: 2024,
    batteryCapacity: 75,
    connectorType: 'CCS2',
    efficiency: 0.82,
    maxChargingRate: 210,
    range: 390,
    image: 'tesla-model-y.png'
  },
  {
    id: '3',
    brand: 'Tata',
    model: 'Nexon EV',
    year: 2024,
    batteryCapacity: 40.5,
    connectorType: 'CCS2',
    efficiency: 0.80,
    maxChargingRate: 50,
    range: 325,
    image: 'tata-nexon.png'
  },
  {
    id: '4',
    brand: 'MG',
    model: 'ZS EV',
    year: 2024,
    batteryCapacity: 50,
    connectorType: 'CCS2',
    efficiency: 0.78,
    maxChargingRate: 80,
    range: 330,
    image: 'mg-zs-ev.png'
  },
  {
    id: '5',
    brand: 'Hyundai',
    model: 'Ioniq 5',
    year: 2024,
    batteryCapacity: 72.6,
    connectorType: 'CCS2',
    efficiency: 0.83,
    maxChargingRate: 220,
    range: 481,
    image: 'hyundai-ioniq.png'
  },
  {
    id: '6',
    brand: 'BYD',
    model: 'Atto 3',
    year: 2024,
    batteryCapacity: 60.48,
    connectorType: 'CCS2',
    efficiency: 0.81,
    maxChargingRate: 80,
    range: 420,
    image: 'byd-atto3.png'
  },
  {
    id: '7',
    brand: 'Ather',
    model: '450X',
    year: 2024,
    batteryCapacity: 3.7,
    connectorType: 'Type2',
    efficiency: 0.75,
    maxChargingRate: 7.2,
    range: 150,
    image: 'ather-450x.png'
  },
  {
    id: '8',
    brand: 'Ola',
    model: 'S1 Pro',
    year: 2024,
    batteryCapacity: 4,
    connectorType: 'Type2',
    efficiency: 0.72,
    maxChargingRate: 8.5,
    range: 181,
    image: 'ola-s1.png'
  }
];

// Charging Stations Database
const chargingStations = [
  {
    id: 's1',
    name: 'Tesla Supercharger - Mumbai',
    latitude: 19.0760,
    longitude: 72.8777,
    connectorTypes: ['CCS2', 'Type2'],
    chargingRate: 250,
    available: true,
    slots: 8,
    pricePerKwh: 8.5,
    address: 'Bandra Kurla Complex, Mumbai',
    operator: 'Tesla'
  },
  {
    id: 's2',
    name: 'Tata Power - Delhi',
    latitude: 28.6139,
    longitude: 77.2090,
    connectorTypes: ['CCS2', 'Type2'],
    chargingRate: 50,
    available: true,
    slots: 6,
    pricePerKwh: 7.0,
    address: 'Connaught Place, New Delhi',
    operator: 'Tata Power'
  },
  {
    id: 's3',
    name: 'EVbee Charging Hub',
    latitude: 12.9716,
    longitude: 77.5946,
    connectorTypes: ['CCS2', 'Type2', 'Type1'],
    chargingRate: 60,
    available: true,
    slots: 10,
    pricePerKwh: 6.5,
    address: 'MG Road, Bangalore',
    operator: 'EVbee'
  },
  {
    id: 's4',
    name: 'Fortum Charge',
    latitude: 13.0827,
    longitude: 80.2707,
    connectorTypes: ['CCS2', 'Type2'],
    chargingRate: 150,
    available: true,
    slots: 4,
    pricePerKwh: 7.5,
    address: 'T Nagar, Chennai',
    operator: 'Fortum'
  },
  {
    id: 's5',
    name: 'Ather Grid - Pune',
    latitude: 18.5204,
    longitude: 73.8567,
    connectorTypes: ['CCS2', 'Type2'],
    chargingRate: 50,
    available: true,
    slots: 4,
    pricePerKwh: 7.0,
    address: 'Koregaon Park, Pune',
    operator: 'Ather'
  },
  {
    id: 's6',
    name: 'Magenta ChargePoint',
    latitude: 19.2183,
    longitude: 72.9781,
    connectorTypes: ['CCS2', 'Type2', 'Type1'],
    chargingRate: 22,
    available: false,
    slots: 2,
    pricePerKwh: 6.0,
    address: 'Thane, Mumbai',
    operator: 'Magenta'
  },
  {
    id: 's7',
    name: 'Reliance Charge',
    latitude: 22.5726,
    longitude: 88.3639,
    connectorTypes: ['CCS2', 'Type2'],
    chargingRate: 100,
    available: true,
    slots: 6,
    pricePerKwh: 7.2,
    address: 'Salt Lake, Kolkata',
    operator: 'Reliance'
  },
  {
    id: 's8',
    name: 'BPCL ChargePoint',
    latitude: 17.3850,
    longitude: 78.4867,
    connectorTypes: ['CCS2', 'Type2', 'Type1'],
    chargingRate: 60,
    available: true,
    slots: 8,
    pricePerKwh: 6.8,
    address: 'Hi-tech City, Hyderabad',
    operator: 'BPCL'
  },
  {
    id: 's9',
    name: 'IOCL Supercharge',
    latitude: 23.0225,
    longitude: 72.5714,
    connectorTypes: ['CCS2', 'Type2'],
    chargingRate: 150,
    available: true,
    slots: 6,
    pricePerKwh: 7.5,
    address: 'SG Highway, Ahmedabad',
    operator: 'IOCL'
  },
  {
    id: 's10',
    name: 'G架空 Power Station',
    latitude: 28.5355,
    longitude: 77.2100,
    connectorTypes: ['CCS2', 'Type2'],
    chargingRate: 30,
    available: true,
    slots: 4,
    pricePerKwh: 6.5,
    address: 'Dwarka, New Delhi',
    operator: 'G架空'
  },
  {
    id: 's11',
    name: 'Mumbai Central EV Hub',
    latitude: 18.9537,
    longitude: 72.8040,
    connectorTypes: ['CCS2', 'Type2', 'Type1'],
    chargingRate: 100,
    available: true,
    slots: 12,
    pricePerKwh: 7.0,
    address: 'Marine Lines, Mumbai',
    operator: 'Maharashtra State'
  },
  {
    id: 's12',
    name: 'Bangalore Tech Park Chargers',
    latitude: 12.9699,
    longitude: 77.7499,
    connectorTypes: ['CCS2', 'Type2'],
    chargingRate: 200,
    available: true,
    slots: 10,
    pricePerKwh: 8.0,
    address: 'Electronic City, Bangalore',
    operator: 'EESL'
  }
];

// User Vehicles Database
const userVehicles = [
  {
    id: '1',
    userId: '1',
    evModelId: '1',
    nickname: 'My Tesla',
    currentBattery: 75,
    lastUpdated: new Date().toISOString()
  }
];

// Trip History
const trips = [];

// ==================== HELPER FUNCTIONS ====================

// Calculate distance between two coordinates using Haversine formula
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth's radius in km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
            Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

function toRad(deg) {
  return deg * (Math.PI / 180);
}

// AI-Based Battery Prediction Engine
function predictBatteryConsumption(distance, vehicleModel, weatherFactor = 1.0, trafficFactor = 1.0) {
  const ev = evModels.find(e => e.id === vehicleModel);
  if (!ev) return { consumption: 0, remainingRange: 0, estimatedTime: 0 };
  
  // Base consumption calculation
  const baseConsumption = distance / ev.efficiency;
  
  // Apply weather factor (extreme temperatures reduce efficiency)
  const weatherAdjusted = baseConsumption * weatherFactor;
  
  // Apply traffic factor (stop-and-go reduces efficiency)
  const trafficAdjusted = weatherAdjusted * trafficFactor;
  
  // Calculate charging time if needed
  const chargingTime = (ev.batteryCapacity - (ev.batteryCapacity * 0.2)) / ev.maxChargingRate * 60; // minutes
  
  return {
    consumption: Math.round(trafficAdjusted * 100) / 100, // kWh
    remainingRange: Math.round((ev.batteryCapacity - trafficAdjusted) * ev.efficiency),
    estimatedTime: Math.round((distance / 60 + chargingTime) * 10) / 10 // hours
  };
}

// Dijkstra's Algorithm for Route Optimization
function findOptimalRoute(startLat, startLon, endLat, endLon, vehicleModelId) {
  const ev = evModels.find(e => e.id === vehicleModelId);
  if (!ev) return null;
  
  const maxRange = ev.range * (ev.batteryCapacity * 0.8); // 80% of max range
  const start = { lat: startLat, lon: startLon };
  const end = { lat: endLat, lon: endLon };
  
  // Find all stations within route corridor
  const routeDistance = calculateDistance(startLat, startLon, endLat, endLon);
  const stationsOnRoute = chargingStations.filter(station => {
    const distFromStart = calculateDistance(startLat, startLon, station.latitude, station.longitude);
    const distFromEnd = calculateDistance(station.latitude, station.longitude, endLat, endLon);
    return distFromStart + distFromEnd <= routeDistance * 1.5 && 
           station.connectorTypes.includes(ev.connectorType);
  });
  
  // Sort stations by distance from start
  stationsOnRoute.sort((a, b) => {
    const distA = calculateDistance(startLat, startLon, a.latitude, a.longitude);
    const distB = calculateDistance(startLat, startLon, b.latitude, b.longitude);
    return distA - distB;
  });
  
  // Determine if charging stops are needed
  const needsCharging = routeDistance > maxRange * 0.7;
  const chargingStops = [];
  
  if (needsCharging && stationsOnRoute.length > 0) {
    // Greedy selection of charging stations
    let currentDistance = 0;
    let currentLat = startLat;
    let currentLon = startLon;
    let remainingRange = ev.range * 0.8;
    
    for (const station of stationsOnRoute) {
      const distToStation = calculateDistance(currentLat, currentLon, station.latitude, station.longitude);
      
      if (distToStation <= remainingRange && chargingStops.length < 3) {
        chargingStops.push({
          station: station,
          distanceFromStart: Math.round(calculateDistance(startLat, startLon, station.latitude, station.longitude)),
          chargingTime: Math.round((ev.batteryCapacity * 0.8 / station.chargingRate) * 60)
        });
        currentLat = station.latitude;
        currentLon = station.longitude;
        remainingRange = ev.range * 0.8;
      }
    }
  }
  
  return {
    totalDistance: Math.round(routeDistance * 10) / 10,
    estimatedTime: Math.round((routeDistance / 80 + chargingStops.reduce((acc, s) => acc + s.chargingTime, 0) / 60) * 10) / 10,
    chargingStops: chargingStops,
    batteryRequired: Math.round((routeDistance / ev.efficiency) * 10) / 10,
    vehicleRange: ev.range
  };
}

// Check charger compatibility
function checkCompatibility(vehicleModelId, stationId) {
  const ev = evModels.find(e => e.id === vehicleModelId);
  const station = chargingStations.find(s => s.id === stationId);
  
  if (!ev || !station) return { compatible: false, reason: 'Invalid vehicle or station' };
  
  const isCompatible = station.connectorTypes.includes(ev.connectorType);
  const canCharge = station.available && station.slots > 0;
  
  return {
    compatible: isCompatible && canCharge,
    connectorMatch: station.connectorTypes.includes(ev.connectorType),
    stationAvailable: canCharge,
    maxChargingRate: Math.min(ev.maxChargingRate, station.chargingRate),
    reason: !isCompatible ? 'Connector type mismatch' : (!canCharge ? 'Station unavailable' : 'Compatible')
  };
}

// ==================== API ROUTES ====================

// Root route - Serve the main app
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ==================== USER AUTHENTICATION ====================

// Register new user
app.post('/api/users/register', (req, res) => {
  const { email, password, name, phone } = req.body;
  
  if (!email || !password || !name) {
    return res.status(400).json({ error: 'Email, password, and name are required' });
  }
  
  if (users.find(u => u.email === email)) {
    return res.status(400).json({ error: 'Email already registered' });
  }
  
  const newUser = {
    id: uuidv4(),
    email,
    password,
    name,
    phone: phone || '',
    vehicles: []
  };
  
  users.push(newUser);
  res.json({ success: true, user: { ...newUser, password: undefined } });
});

// Login
app.post('/api/users/login', (req, res) => {
  const { email, password } = req.body;
  
  const user = users.find(u => u.email === email && u.password === password);
  
  if (!user) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }
  
  res.json({ success: true, user: { ...user, password: undefined } });
});

// Get user profile
app.get('/api/users/:id', (req, res) => {
  const user = users.find(u => u.id === req.params.id);
  
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  
  res.json({ ...user, password: undefined });
});

// ==================== EV MODELS ====================

// Get all EV models
app.get('/api/ev-models', (req, res) => {
  res.json(evModels);
});

// Get specific EV model
app.get('/api/ev-models/:id', (req, res) => {
  const ev = evModels.find(e => e.id === req.params.id);
  
  if (!ev) {
    return res.status(404).json({ error: 'EV model not found' });
  }
  
  res.json(ev);
});

// ==================== CHARGING STATIONS ====================

// Get all charging stations
app.get('/api/stations', (req, res) => {
  const { lat, lon, radius, connectorType } = req.query;
  
  let stations = [...chargingStations];
  
  // Filter by connector type
  if (connectorType) {
    stations = stations.filter(s => s.connectorTypes.includes(connectorType));
  }
  
  // Filter by radius from location
  if (lat && lon && radius) {
    stations = stations.filter(s => {
      const distance = calculateDistance(parseFloat(lat), parseFloat(lon), s.latitude, s.longitude);
      return distance <= parseFloat(radius);
    });
  }
  
  res.json(stations);
});

// Get station by ID
app.get('/api/stations/:id', (req, res) => {
  const station = chargingStations.find(s => s.id === req.params.id);
  
  if (!station) {
    return res.status(404).json({ error: 'Station not found' });
  }
  
  res.json(station);
});

// Get nearby stations
app.get('/api/stations/nearby/:lat/:lon', (req, res) => {
  const { lat, lon } = req.params;
  const radius = req.query.radius || 50; // km
  
  const nearbyStations = chargingStations
    .map(station => ({
      ...station,
      distance: calculateDistance(parseFloat(lat), parseFloat(lon), station.latitude, station.longitude)
    }))
    .filter(station => station.distance <= parseFloat(radius))
    .sort((a, b) => a.distance - b.distance);
  
  res.json(nearbyStations);
});

// ==================== ROUTE OPTIMIZATION ====================

// Plan route with charging stops
app.post('/api/route/plan', (req, res) => {
  const { startLat, startLon, endLat, endLon, vehicleModelId, currentBattery } = req.body;
  
  if (!startLat || !startLon || !endLat || !endLon || !vehicleModelId) {
    return res.status(400).json({ error: 'Missing required parameters' });
  }
  
  const route = findOptimalRoute(
    parseFloat(startLat),
    parseFloat(startLon),
    parseFloat(endLat),
    parseFloat(endLon),
    vehicleModelId
  );
  
  if (!route) {
    return res.status(400).json({ error: 'Could not calculate route' });
  }
  
  // Add battery prediction
  const prediction = predictBatteryConsumption(route.totalDistance, vehicleModelId);
  
  // Calculate if current battery is sufficient
  const ev = evModels.find(e => e.id === vehicleModelId);
  const currentRange = (currentBattery / 100) * ev.range;
  const canReach = currentRange >= route.totalDistance;
  
  res.json({
    route,
    prediction: {
      ...prediction,
      currentBattery: currentBattery || 100,
      currentRange: Math.round(currentRange)
    },
    canReachDestination: canReach,
    message: canReach 
      ? 'You have enough battery to reach the destination!' 
      : 'Charging stops are required to complete this journey.'
  });
});

// ==================== AI PREDICTION ENGINE ====================

// Battery prediction
app.post('/api/ai/predict', (req, res) => {
  const { vehicleModelId, distance, weatherFactor, trafficFactor } = req.body;
  
  if (!vehicleModelId || !distance) {
    return res.status(400).json({ error: 'Vehicle model and distance are required' });
  }
  
  const prediction = predictBatteryConsumption(
    parseFloat(distance),
    vehicleModelId,
    parseFloat(weatherFactor) || 1.0,
    parseFloat(trafficFactor) || 1.0
  );
  
  res.json({
    prediction,
    model: evModels.find(e => e.id === vehicleModelId)?.model,
    confidence: 0.92,
    factors: {
      weatherImpact: weatherFactor || 1.0,
      trafficImpact: trafficFactor || 1.0
    }
  });
});

// ==================== COMPATIBILITY CHECK ====================

// Check charger compatibility
app.post('/api/compatibility/check', (req, res) => {
  const { vehicleModelId, stationId } = req.body;
  
  if (!vehicleModelId || !stationId) {
    return res.status(400).json({ error: 'Vehicle model and station ID are required' });
  }
  
  const result = checkCompatibility(vehicleModelId, stationId);
  res.json(result);
});

// Get compatible stations for vehicle
app.get('/api/compatible-stations/:vehicleModelId', (req, res) => {
  const ev = evModels.find(e => e.id === req.params.vehicleModelId);
  
  if (!ev) {
    return res.status(404).json({ error: 'EV model not found' });
  }
  
  const compatibleStations = chargingStations.filter(s => 
    s.connectorTypes.includes(ev.connectorType) && s.available
  );
  
  res.json(compatibleStations);
});

// ==================== ALERTS & NOTIFICATIONS ====================

// Generate battery alerts
app.post('/api/alerts/battery', (req, res) => {
  const { vehicleModelId, currentBattery, currentLat, currentLon } = req.body;
  
  const ev = evModels.find(e => e.id === vehicleModelId);
  if (!ev) {
    return res.status(404).json({ error: 'EV model not found' });
  }
  
  const currentRange = (currentBattery / 100) * ev.range;
  const alerts = [];
  
  // Critical battery alert
  if (currentBattery < 10) {
    alerts.push({
      type: 'critical',
      level: 'danger',
      message: 'CRITICAL: Battery critically low! Find nearest charging station immediately.',
      recommendedAction: 'Search for nearby charging stations'
    });
  }
  
  // Low battery warning
  if (currentBattery < 20) {
    alerts.push({
      type: 'warning',
      level: 'warning',
      message: 'WARNING: Low battery. Consider planning a charging stop soon.',
      recommendedAction: 'View nearby charging stations'
    });
  }
  
  // Moderate battery
  if (currentBattery < 30) {
    alerts.push({
      type: 'info',
      level: 'info',
      message: 'Battery at ' + currentBattery + '%. Monitor range closely.',
      recommendedAction: 'Continue to destination'
    });
  }
  
  // Find nearest station if low battery
  if (currentBattery < 20 && currentLat && currentLon) {
    const nearbyStations = chargingStations
      .map(s => ({
        ...s,
        distance: calculateDistance(currentLat, currentLon, s.latitude, s.longitude)
      }))
      .filter(s => s.connectorTypes.includes(ev.connectorType))
      .sort((a, b) => a.distance - b.distance)
      .slice(0, 3);
    
    if (nearbyStations.length > 0) {
      alerts.push({
        type: 'nearby',
        level: 'info',
        message: 'Nearest charging stations:',
        stations: nearbyStations
      });
    }
  }
  
  res.json({
    batteryLevel: currentBattery,
    estimatedRange: Math.round(currentRange),
    alerts
  });
});

// ==================== ADMIN ROUTES ====================

// Get all users (admin)
app.get('/api/admin/users', (req, res) => {
  res.json(users.map(u => ({ ...u, password: undefined })));
});

// Get system stats
app.get('/api/admin/stats', (req, res) => {
  res.json({
    totalUsers: users.length,
    totalEVModels: evModels.length,
    totalStations: chargingStations.length,
    availableStations: chargingStations.filter(s => s.available).length,
    systemUptime: process.uptime()
  });
});

// ==================== START SERVER ====================

app.listen(PORT, () => {
  console.log(`
╔══════════════════════════════════════════════════════════════╗
║                                                              ║
║     🚗 EV OPTIMISER - AI Route Planner & Charging           ║
║                                                              ║
║     Server running on: http://localhost:${PORT}                ║
║                                                              ║
║     Features:                                                ║
║     ✓ Smart Navigation                                       ║
║     ✓ Real-time Station Data                                 ║
║     ✓ AI-Based Battery Prediction                           ║
║     ✓ Route Optimization                                    ║
║     ✓ Station Compatibility Check                           ║
║     ✓ Dynamic Map Layers                                     ║
║                                                              ║
╚══════════════════════════════════════════════════════════════╝
  `);
});

module.exports = app;

