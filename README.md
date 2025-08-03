# Railway Travel Time Map

An interactive web application that visualizes how far you can travel by train from Hyderabad (or any Indian city) in hourly increments from 1-12 hours.

## Features

- 🗺️ Interactive map visualization using Leaflet
- 🚂 Real Indian railway data integration
- ⏰ Hour-by-hour travel time zones (1-12 hours)
- 🎯 Multiple departure stations in Hyderabad area
- 📅 Date and time-specific calculations
- 🎨 Color-coded zones for easy visualization
- 📱 Responsive design for mobile and desktop

## Project Structure

```
Railway map/
├── src/
│   ├── js/
│   │   └── main.js          # Main application logic
│   └── styles/
│       └── main.css         # Styling and layout
├── archive (1)/             # Railway data files
│   ├── stations.json        # Station coordinates and info
│   ├── trains.json          # Train routes and metadata  
│   └── schedules.json       # Train schedules and timing
├── index.html               # Main HTML file
├── package.json             # Dependencies and scripts
├── vite.config.js           # Vite configuration
└── README.md                # This file
```

## Quick Start

### Option 1: Using Node.js and Vite (Recommended)
```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

### Option 2: Using Python Simple Server
```bash
# Start simple HTTP server
npm run serve
```

### Option 3: Direct File Access
Open `index.html` directly in your browser (may have CORS limitations with data loading).

## How It Works

1. **Data Loading**: Loads Indian railway data (stations, trains, schedules)
2. **Station Selection**: Choose departure station from Hyderabad area
3. **Time Calculation**: Analyzes train schedules to find reachable destinations
4. **Zone Creation**: Groups stations by travel time (1-12 hours)
5. **Visualization**: Displays color-coded markers on interactive map

## Data Sources

- **Stations**: GeoJSON with coordinates, codes, names, and zones
- **Trains**: Route geometries with train metadata
- **Schedules**: Detailed timing information with station codes and train numbers

## Technology Stack

- **Frontend**: Vanilla JavaScript, HTML5, CSS3
- **Mapping**: Leaflet.js
- **Geospatial**: Turf.js for spatial calculations
- **Build Tool**: Vite.js
- **Styling**: CSS Grid, Flexbox, CSS Variables

## Browser Compatibility

- Modern browsers with ES6+ support
- Chrome 60+, Firefox 55+, Safari 12+, Edge 79+

## Development

The application is built with vanilla JavaScript for simplicity and performance. The main components are:

- `RailwayTravelMap` class: Core application logic
- Data processing: Parses railway schedules and calculates reachable stations
- Map visualization: Uses Leaflet for interactive mapping
- UI controls: Form inputs for customizing calculations

## Future Enhancements

- [ ] Add more Indian cities as starting points
- [ ] Implement route path visualization
- [ ] Add train frequency analysis
- [ ] Include fare estimation
- [ ] Add export functionality for travel zones
- [ ] Implement offline capability with service workers
