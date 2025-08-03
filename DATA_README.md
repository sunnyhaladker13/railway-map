# Railway Data Files

This project requires large railway data files that exceed GitHub's size limits. 

## Required Data Files

Due to GitHub's file size limitations (100MB per file), the following large data files are not included in this repository:

### 📁 `archive (1)/` folder:
- `schedules.json` (78MB) - Train schedule data with arrival/departure times
- `stations.json` (1.8MB) - Railway station information ✅ *Included*
- `trains.json` (14MB) - Train route and service information ✅ *Included*

### 📁 GeoJSON and Shapefile data:
- `hotosm_ind_railways_lines_geojson/hotosm_ind_railways_lines_geojson.geojson` (52MB)
- `hotosm_ind_railways_lines_shp/hotosm_ind_railways_lines_shp.dbf` (106MB)
- Other supporting files ✅ *Included*

## How to Get the Data

1. **Download the missing files** from the original OpenStreetMap railway data sources
2. **Place them in the correct directories** as shown above
3. **The application will automatically detect and load** the data files

## Application Features

The Railway Travel Time Map includes:

### ✅ **Core Features Available Without Large Files:**
- Interactive map with major Indian cities
- Distance-based travel time zones
- Enhanced slider with all 12-hour markings
- Responsive design with glassmorphism UI

### 🚂 **Enhanced Features With Full Data:**
- **Real train schedule integration** using actual timetables
- **Precise station highlighting** based on actual travel times
- **Train-specific routing** showing exact reachable destinations
- **Comprehensive station database** with thousands of stations

## Technical Implementation

The application intelligently falls back to distance-based calculations when large data files are unavailable, ensuring core functionality remains intact.

### Data Processing Pipeline:
1. **GeoJSON Station Conversion** - Transforms OpenStreetMap data
2. **Schedule Indexing** - Creates fast lookup tables from timetables  
3. **Travel Time Calculation** - Uses real train schedules for precision
4. **Smart Fallback** - Distance-based zones when data unavailable

## File Structure

```
├── src/
│   ├── js/main.js          # Core application logic
│   └── styles/main.css     # Modern UI styling
├── archive (1)/            # Railway data files
├── hotosm_ind_railways_*/  # OpenStreetMap data
├── index.html              # Main application interface
└── package.json            # Dependencies
```
