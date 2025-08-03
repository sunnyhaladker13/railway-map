// Railway Travel Time Map - Main Application
class RailwayTravelMap {
    constructor() {
        this.map = null;
        this.stations = null;
        this.trains = null;
        this.schedules = null;
        this.markers = [];
        this.currentZones = [];
        
        // Sample data for major Indian cities (fallback if data loading fails)
        this.sampleStations = {
            "HYB": {
                "station_code": "HYB",
                "station_name": "Hyderabad Deccan",
                "state": "Telangana",
                "latitude": 17.3850,
                "longitude": 78.4867
            },
            "SC": {
                "station_code": "SC", 
                "station_name": "Secunderabad Junction",
                "state": "Telangana",
                "latitude": 17.4399,
                "longitude": 78.5017
            },
            "NDLS": {
                "station_code": "NDLS",
                "station_name": "New Delhi",
                "state": "Delhi",
                "latitude": 28.6433,
                "longitude": 77.2194
            },
            "CSMT": {
                "station_code": "CSMT",
                "station_name": "Mumbai CST",
                "state": "Maharashtra", 
                "latitude": 18.9401,
                "longitude": 72.8347
            },
            "MAS": {
                "station_code": "MAS",
                "station_name": "Chennai Central",
                "state": "Tamil Nadu",
                "latitude": 13.0827,
                "longitude": 80.2707
            },
            "SBC": {
                "station_code": "SBC",
                "station_name": "Bangalore City",
                "state": "Karnataka",
                "latitude": 12.9716,
                "longitude": 77.5946
            },
            "HWH": {
                "station_code": "HWH",
                "station_name": "Howrah Junction",
                "state": "West Bengal",
                "latitude": 22.5832,
                "longitude": 88.3461
            },
            "PUNE": {
                "station_code": "PUNE",
                "station_name": "Pune Junction",
                "state": "Maharashtra",
                "latitude": 18.5289,
                "longitude": 73.8742
            },
            "ADI": {
                "station_code": "ADI",
                "station_name": "Ahmedabad Junction",
                "state": "Gujarat",
                "latitude": 23.0225,
                "longitude": 72.5714
            },
            "KCG": {
                "station_code": "KCG",
                "station_name": "Kacheguda",
                "state": "Telangana", 
                "latitude": 17.3753,
                "longitude": 78.4932
            },
            "LNL": {
                "station_code": "LNL",
                "station_name": "Lingampalli",
                "state": "Telangana",
                "latitude": 17.3392,
                "longitude": 78.2489
            },
            "JP": {
                "station_code": "JP",
                "station_name": "Jaipur Junction",
                "state": "Rajasthan",
                "latitude": 26.9124,
                "longitude": 75.7873
            }
        };
        
        // Immediately set sample data as fallback
        this.stations = this.sampleStations;
        console.log('🔧 Pre-loaded sample stations as fallback');
        
        this.initializeApp();
    }

    async initializeApp() {
        console.log('🚀 Starting application initialization...');
        
        this.initializeMap();
        await this.loadData(); // Wait for data to load completely
        this.setupEventListeners();
        
        // Now populate the dropdown after data is loaded
        console.log('📋 Populating station dropdown...');
        this.populateStationSelect();
        
        // Set default station to Hyderabad and show initial zones
        setTimeout(() => {
            const stationSelect = document.getElementById('departure-station');
            const hoursSlider = document.getElementById('max-hours');
            const hoursValue = document.getElementById('hours-value');
            
            console.log('🔧 Setting up defaults...');
            
            if (stationSelect && this.stations && this.stations['HYB']) {
                stationSelect.value = 'HYB';
                console.log('✅ Set default station to Hyderabad');
            } else {
                console.log('❌ Could not set default station:', {
                    hasSelect: !!stationSelect,
                    hasStations: !!this.stations,
                    hasHYB: !!(this.stations && this.stations['HYB'])
                });
            }
            
            if (hoursSlider && hoursValue) {
                hoursValue.textContent = hoursSlider.value;
                console.log(`✅ Set default hours to ${hoursSlider.value}`);
            }
            
            // Only calculate zones if we have a valid setup
            if (stationSelect && stationSelect.value && this.stations) {
                console.log('🗺️ Calculating initial travel zones...');
                this.calculateTravelZones();
            }
        }, 200); // Increased delay to ensure DOM is ready
    }

    initializeMap() {
        // Initialize Leaflet map centered on Hyderabad
        this.map = L.map('map').setView([17.3850, 78.4867], 10);

        // Add OpenStreetMap tiles
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors',
            maxZoom: 18
        }).addTo(this.map);

        // Add map controls
        this.map.attributionControl.addAttribution('Railway Data: OpenStreetMap');
    }

    async loadData() {
        this.showLoading(true);
        
        console.log('📡 Starting data load...');
        console.log('📊 Pre-load station count:', this.stations ? Object.keys(this.stations).length : 0);
        
        try {
            // Try to load the actual data files
            console.log('🔄 Attempting to load railway data files...');
            const responses = await Promise.allSettled([
                fetch('./archive (1)/stations.json'),
                fetch('./archive (1)/trains.json'),
                fetch('./archive (1)/schedules.json')
            ]);

            let loadedFromFiles = false;

            // Load stations data (GeoJSON format)
            if (responses[0].status === 'fulfilled' && responses[0].value.ok) {
                const fileStations = await responses[0].value.json();
                console.log('🔍 Loaded station data structure:', {
                    type: typeof fileStations,
                    isArray: Array.isArray(fileStations),
                    hasType: fileStations && fileStations.type,
                    hasFeatures: fileStations && fileStations.features,
                    featureCount: fileStations && fileStations.features ? fileStations.features.length : 0
                });
                
                // Handle GeoJSON format - convert to our internal format
                if (fileStations && fileStations.type === 'FeatureCollection' && fileStations.features) {
                    console.log('✅ Processing GeoJSON station data...');
                    this.railwayStationsGeoJSON = fileStations; // Store original GeoJSON
                    this.stations = this.convertGeoJSONToStations(fileStations);
                    console.log(`✅ Converted ${Object.keys(this.stations).length} stations from GeoJSON`);
                    loadedFromFiles = true;
                } else if (fileStations && typeof fileStations === 'object' && !Array.isArray(fileStations)) {
                    // Check if it's already in our expected format
                    const firstKey = Object.keys(fileStations)[0];
                    const firstStation = fileStations[firstKey];
                    
                    if (firstStation && firstStation.station_name && firstStation.latitude && firstStation.longitude) {
                        console.log(`✅ Loaded ${Object.keys(fileStations).length} stations from stations.json`);
                        this.stations = fileStations;
                        loadedFromFiles = true;
                    } else {
                        console.warn('❌ Station data format is not compatible');
                        console.log('🔄 Keeping sample stations instead');
                    }
                } else {
                    console.warn('❌ Station data is not in expected object format');
                    console.log('🔄 Keeping sample stations instead');
                }
            } else {
                console.warn('❌ Could not load stations.json');
                console.log('Response status:', responses[0]);
            }

            // Load trains data
            if (responses[1].status === 'fulfilled' && responses[1].value.ok) {
                this.trains = await responses[1].value.json();
                console.log(`✅ Loaded trains data (type: ${typeof this.trains})`);
                if (this.trains && this.trains.features) {
                    console.log(`📊 Trains: ${this.trains.features.length} routes loaded`);
                }
            } else {
                console.warn('❌ Could not load trains.json');
                this.trains = {};
            }

            // Load schedules data
            if (responses[2].status === 'fulfilled' && responses[2].value.ok) {
                this.schedules = await responses[2].value.json();
                console.log(`✅ Loaded schedules data (type: ${typeof this.schedules})`);
                if (Array.isArray(this.schedules)) {
                    console.log(`📊 Schedules: ${this.schedules.length} schedule entries loaded`);
                    this.processScheduleData();
                }
            } else {
                console.warn('❌ Could not load schedules.json');
                this.schedules = {};
            }

            // If we couldn't load from files, keep the sample data
            if (!loadedFromFiles) {
                console.log('🔄 No compatible data files loaded, keeping sample stations');
                // this.stations already contains sample data from constructor
            }

        } catch (error) {
            console.error('❌ Error loading data:', error);
            console.log('🔄 Keeping sample data due to error');
            // this.stations already contains sample data from constructor
        }
        
        // Always ensure we have station data for the dropdown
        if (!this.stations || Object.keys(this.stations).length === 0) {
            console.log('🔄 No station data available, using sample stations');
            this.stations = this.sampleStations;
        }
        
        // Final validation of station data structure
        const firstKey = Object.keys(this.stations)[0];
        const firstStation = this.stations[firstKey];
        console.log('🔍 Final station data validation:', {
            totalStations: Object.keys(this.stations).length,
            firstKey: firstKey,
            firstStation: firstStation,
            hasRequiredFields: firstStation && firstStation.station_name && firstStation.latitude && firstStation.longitude
        });
        
        console.log(`📊 Final station count: ${Object.keys(this.stations).length}`);
        console.log(`📋 Final station codes: ${Object.keys(this.stations).slice(0, 5).join(', ')}...`);
        this.showLoading(false);
    }

    convertGeoJSONToStations(geoJSON) {
        const stations = {};
        
        geoJSON.features.forEach(feature => {
            if (feature.geometry && feature.geometry.coordinates && feature.properties) {
                const props = feature.properties;
                const coords = feature.geometry.coordinates;
                
                // Only include stations with valid coordinates and required properties
                if (props.code && props.name && coords.length >= 2) {
                    stations[props.code] = {
                        station_code: props.code,
                        station_name: props.name,
                        state: props.state || 'Unknown',
                        latitude: coords[1], // GeoJSON is [lng, lat]
                        longitude: coords[0],
                        zone: props.zone,
                        address: props.address
                    };
                }
            }
        });
        
        console.log(`🔄 Converted ${Object.keys(stations).length} stations from GeoJSON`);
        return stations;
    }

    processScheduleData() {
        if (!Array.isArray(this.schedules)) {
            console.warn('❌ Schedule data is not an array');
            return;
        }

        // Create lookup tables for faster access
        this.stationToTrains = {}; // station_code -> list of trains
        this.trainSchedules = {}; // train_number -> sorted schedule
        
        console.log('🔄 Processing schedule data...');
        
        this.schedules.forEach(entry => {
            const stationCode = entry.station_code;
            const trainNumber = entry.train_number;
            
            // Build station to trains mapping
            if (!this.stationToTrains[stationCode]) {
                this.stationToTrains[stationCode] = new Set();
            }
            this.stationToTrains[stationCode].add(trainNumber);
            
            // Build train schedules
            if (!this.trainSchedules[trainNumber]) {
                this.trainSchedules[trainNumber] = [];
            }
            this.trainSchedules[trainNumber].push(entry);
        });
        
        // Sort each train's schedule by day and time
        Object.keys(this.trainSchedules).forEach(trainNumber => {
            this.trainSchedules[trainNumber].sort((a, b) => {
                if (a.day !== b.day) return a.day - b.day;
                const timeA = this.parseTime(a.departure || a.arrival || '00:00:00');
                const timeB = this.parseTime(b.departure || b.arrival || '00:00:00');
                return timeA - timeB;
            });
        });
        
        console.log(`✅ Processed schedules for ${Object.keys(this.trainSchedules).length} trains`);
        console.log(`📊 Station coverage: ${Object.keys(this.stationToTrains).length} stations`);
    }

    parseTime(timeStr) {
        if (!timeStr || timeStr === 'None') return 0;
        const [hours, minutes, seconds] = timeStr.split(':').map(Number);
        return hours * 3600 + minutes * 60 + (seconds || 0);
    }

    calculateTravelTime(fromStation, toStation, trainNumber) {
        if (!this.trainSchedules[trainNumber]) return null;
        
        const schedule = this.trainSchedules[trainNumber];
        let fromEntry = null;
        let toEntry = null;
        
        // Find the stations in the train's schedule
        for (const entry of schedule) {
            if (entry.station_code === fromStation) {
                fromEntry = entry;
            } else if (entry.station_code === toStation && fromEntry) {
                toEntry = entry;
                break; // Found both stations in correct order
            }
        }
        
        if (!fromEntry || !toEntry) return null;
        
        // Calculate time difference
        const fromTime = this.parseTime(fromEntry.departure || fromEntry.arrival);
        const toTime = this.parseTime(toEntry.arrival || toEntry.departure);
        
        // Handle day changes
        let timeDiff = toTime - fromTime;
        if (toEntry.day > fromEntry.day) {
            timeDiff += (toEntry.day - fromEntry.day) * 24 * 3600;
        }
        
        return timeDiff > 0 ? timeDiff / 3600 : null; // Return hours
    }

    populateStationSelect() {
        const select = document.getElementById('departure-station');
        
        if (!select) {
            console.error('❌ Station select element not found in DOM');
            return;
        }
        
        select.innerHTML = '<option value="">Select departure station...</option>';
        
        // Ensure we have station data - force sample data if needed
        if (!this.stations || Object.keys(this.stations).length === 0) {
            console.error('❌ No station data available, forcing sample data...');
            this.stations = this.sampleStations;
        }
        
        console.log('📊 Station data debug:', {
            hasStations: !!this.stations,
            stationCount: this.stations ? Object.keys(this.stations).length : 0,
            stationKeys: this.stations ? Object.keys(this.stations) : [],
            sampleStation: this.stations ? this.stations[Object.keys(this.stations)[0]] : null
        });
        
        // Get all stations and validate structure
        const allStations = Object.values(this.stations);
        console.log('🔍 All stations:', allStations);
        
        // Sort stations by name for better UX, with safe property access
        const sortedStations = allStations
            .filter(station => {
                const isValid = station && station.station_name && station.station_code;
                if (!isValid) {
                    console.warn('❌ Invalid station found:', station);
                }
                return isValid;
            })
            .sort((a, b) => {
                const nameA = a.station_name || '';
                const nameB = b.station_name || '';
                return nameA.localeCompare(nameB);
            });
        
        console.log(`📋 Adding ${sortedStations.length} valid stations to dropdown`);
        
        if (sortedStations.length === 0) {
            console.error('❌ No valid stations found after filtering!');
            // Force add all sample stations manually
            Object.entries(this.sampleStations).forEach(([code, station]) => {
                const option = document.createElement('option');
                option.value = code;
                option.textContent = `${station.station_name} (${code})`;
                select.appendChild(option);
                console.log(`➕ Added manual station: ${station.station_name}`);
            });
        } else {
            sortedStations.forEach(station => {
                const option = document.createElement('option');
                option.value = station.station_code;
                option.textContent = `${station.station_name} (${station.station_code})`;
                select.appendChild(option);
                console.log(`➕ Added station: ${station.station_name} (${station.station_code})`);
            });
        }
        
        console.log(`✅ Dropdown now has ${select.options.length} total options`);
        
        // Log all options for debugging
        Array.from(select.options).forEach((option, index) => {
            console.log(`   ${index}: ${option.textContent} = ${option.value}`);
        });
    }

    setupEventListeners() {
        const calculateBtn = document.getElementById('calculate-btn');
        const stationSelect = document.getElementById('departure-station');
        const hoursSlider = document.getElementById('max-hours');
        const hoursValue = document.getElementById('hours-value');

        calculateBtn.addEventListener('click', () => {
            this.calculateTravelZones();
        });

        stationSelect.addEventListener('change', () => {
            this.calculateTravelZones();
        });

        hoursSlider.addEventListener('input', (e) => {
            hoursValue.textContent = e.target.value;
            this.calculateTravelZones();
        });
    }

    calculateTravelZones() {
        const stationSelect = document.getElementById('departure-station');
        const hoursSlider = document.getElementById('max-hours');
        
        if (!stationSelect || !hoursSlider) {
            console.error('❌ Required DOM elements not found');
            return;
        }
        
        const stationCode = stationSelect.value;
        const maxHours = parseInt(hoursSlider.value);

        console.log('🔍 Calculate zones debug:', {
            selectedCode: stationCode,
            maxHours: maxHours,
            hasStations: !!this.stations,
            stationKeys: this.stations ? Object.keys(this.stations) : [],
            stationsType: typeof this.stations,
            stationsStructure: this.stations ? Object.keys(this.stations).slice(0, 3).map(key => ({
                key: key,
                value: this.stations[key],
                type: typeof this.stations[key]
            })) : []
        });

        if (!stationCode) {
            console.log('ℹ️ No station selected yet');
            return; // Don't show error if no station selected initially
        }

        if (!this.stations) {
            console.error('❌ Station data not loaded');
            this.displayError('Station data not loaded');
            return;
        }

        console.log('🔍 Looking for station:', stationCode);
        console.log('🔍 Available stations:', Object.keys(this.stations));
        console.log('🔍 Station data structure:', this.stations);
        
        // Check if this.stations might be a GeoJSON or different format
        if (this.stations.type && this.stations.features) {
            console.log('🔍 Data appears to be GeoJSON format');
            this.displayError('Data format issue: loaded GeoJSON instead of station objects. Using sample data.');
            this.stations = this.sampleStations;
            this.populateStationSelect(); // Repopulate with correct data
            return;
        }
        
        const departureStation = this.stations[stationCode];
        console.log('🔍 Found station:', departureStation);
        
        if (!departureStation) {
            console.error('❌ Station not found in data:', stationCode);
            console.log('Available station codes:', Object.keys(this.stations));
            
            // Force fallback to sample data if lookup fails
            console.log('🔄 Falling back to sample stations due to lookup failure');
            this.stations = this.sampleStations;
            
            // Try lookup again with sample data
            const sampleStation = this.stations[stationCode];
            if (sampleStation) {
                console.log('✅ Found station in sample data:', sampleStation);
                this.continueWithStation(sampleStation, maxHours);
                return;
            }
            
            this.displayError('Station not found: ' + stationCode + '. Using sample data. Available: ' + Object.keys(this.stations).join(', '));
            return;
        }

        this.continueWithStation(departureStation, maxHours);
    }

    continueWithStation(departureStation, maxHours) {
        console.log(`🗺️ Calculating zones for ${departureStation.station_name} up to ${maxHours} hours`);
        
        this.showLoading(true);
        
        // Clear previous zones and markers
        this.clearZones();
        
        // Center map on departure station
        this.map.setView([departureStation.latitude, departureStation.longitude], 8);
        
        // Add departure station marker
        const departureMarker = L.marker([departureStation.latitude, departureStation.longitude], {
            icon: L.divIcon({
                className: 'departure-marker',
                html: '<div class="marker-content">🚉</div>',
                iconSize: [30, 30],
                iconAnchor: [15, 15]
            })
        }).addTo(this.map);
        
        departureMarker.bindPopup(`
            <div class="popup-content">
                <h3>${departureStation.station_name}</h3>
                <p><strong>Code:</strong> ${departureStation.station_code}</p>
                <p><strong>State:</strong> ${departureStation.state}</p>
                <p><em>Departure Station</em></p>
            </div>
        `);
        
        this.markers.push(departureMarker);

        // Use real schedule data if available, otherwise fall back to distance-based zones
        if (this.schedules && this.stationToTrains && this.stationToTrains[departureStation.station_code]) {
            console.log('✅ Using real schedule data for travel time calculation');
            this.createScheduleBasedZones(departureStation, maxHours);
        } else {
            console.log('⚠️ No schedule data available, using distance-based approximation');
            this.createDistanceBasedZones(departureStation, maxHours);
        }
        
        this.showLoading(false);
    }

    createDistanceBasedZones(departureStation, maxHours) {
        const colors = [
            '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', 
            '#FFEAA7', '#DDA0DD', '#98D8C8', '#F7DC6F',
            '#BB8FCE', '#85C1E9', '#F8C471', '#82E0AA'
        ];

        // Approximate train speeds and distances for different hour zones
        const avgTrainSpeed = 50; // km/hour average speed including stops
        
        for (let hour = 1; hour <= maxHours; hour++) {
            const maxDistance = hour * avgTrainSpeed; // km
            const color = colors[(hour - 1) % colors.length];
            
            // Create circular zone (simplified - real implementation would follow rail routes)
            const circle = L.circle([departureStation.latitude, departureStation.longitude], {
                radius: maxDistance * 1000, // Convert km to meters
                fillColor: color,
                color: color,
                weight: 2,
                opacity: 0.3,
                fillOpacity: 0.1
            }).addTo(this.map);
            
            circle.bindPopup(`
                <div class="popup-content">
                    <h4>${hour} Hour Zone</h4>
                    <p>Approximate travel distance: ${maxDistance} km</p>
                    <p>From: ${departureStation.station_name}</p>
                </div>
            `);
            
            this.currentZones.push(circle);
            
            // Add stations that might be reachable within this zone
            this.addStationsInZone(departureStation, maxDistance, color, hour);
        }
        
        this.updateLegend(maxHours, colors);
    }

    addStationsInZone(departureStation, maxDistance, color, hour) {
        Object.values(this.stations).forEach(station => {
            if (station.station_code === departureStation.station_code) return;
            
            // Calculate distance using Turf.js
            const from = turf.point([departureStation.longitude, departureStation.latitude]);
            const to = turf.point([station.longitude, station.latitude]);
            const distance = turf.distance(from, to, {units: 'kilometers'});
            
            // Only show stations near the boundary of each zone to avoid clutter
            const prevHourDistance = (hour - 1) * 50;
            if (distance > prevHourDistance && distance <= maxDistance) {
                const marker = L.circleMarker([station.latitude, station.longitude], {
                    radius: 6,
                    fillColor: color,
                    color: '#fff',
                    weight: 2,
                    opacity: 0.8,
                    fillOpacity: 0.8
                }).addTo(this.map);
                
                marker.bindPopup(`
                    <div class="popup-content">
                        <h4>${station.station_name}</h4>
                        <p><strong>Code:</strong> ${station.station_code}</p>
                        <p><strong>State:</strong> ${station.state}</p>
                        <p><strong>Distance:</strong> ${distance.toFixed(1)} km</p>
                        <p><strong>Zone:</strong> ${hour} hour${hour > 1 ? 's' : ''}</p>
                    </div>
                `);
                
                this.markers.push(marker);
            }
        });
    }

    updateLegend(maxHours, colors) {
        const legend = document.querySelector('.legend');
        const legendItems = legend.querySelector('.legend-items');
        legendItems.innerHTML = '';
        
        for (let hour = 1; hour <= maxHours; hour++) {
            const color = colors[(hour - 1) % colors.length];
            const legendItem = document.createElement('div');
            legendItem.className = 'legend-item';
            legendItem.innerHTML = `
                <div class="legend-color" style="background-color: ${color}"></div>
                <span>${hour} hour${hour > 1 ? 's' : ''}</span>
            `;
            legendItems.appendChild(legendItem);
        }
        
        legend.style.display = 'block';
    }

    createScheduleBasedZones(departureStation, maxHours) {
        console.log(`🚂 Creating schedule-based zones for ${departureStation.station_name}`);
        
        const colors = [
            '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', 
            '#FFEAA7', '#DDA0DD', '#98D8C8', '#F7DC6F',
            '#BB8FCE', '#85C1E9', '#F8C471', '#82E0AA'
        ];

        // Get all trains from this station
        const availableTrains = this.stationToTrains[departureStation.station_code];
        if (!availableTrains || availableTrains.size === 0) {
            console.warn('❌ No trains found from this station');
            this.createDistanceBasedZones(departureStation, maxHours);
            return;
        }

        console.log(`🔍 Found ${availableTrains.size} trains from ${departureStation.station_name}`);

        // Calculate reachable stations for each hour
        const stationsByHour = {}; // hour -> [stations]
        for (let hour = 1; hour <= maxHours; hour++) {
            stationsByHour[hour] = [];
        }

        // Check each train for reachable stations
        availableTrains.forEach(trainNumber => {
            const reachableStations = this.getReachableStations(departureStation.station_code, trainNumber, maxHours);
            
            reachableStations.forEach(stationInfo => {
                const travelHour = Math.ceil(stationInfo.travelTime);
                if (travelHour <= maxHours) {
                    stationsByHour[travelHour].push(stationInfo);
                }
            });
        });

        // Create zones and add station markers
        let totalStationsAdded = 0;
        for (let hour = 1; hour <= maxHours; hour++) {
            const color = colors[(hour - 1) % colors.length];
            const stationsInHour = stationsByHour[hour];
            
            if (stationsInHour.length > 0) {
                // Add station markers for this hour
                stationsInHour.forEach(stationInfo => {
                    const station = this.stations[stationInfo.stationCode];
                    if (station && station.latitude && station.longitude) {
                        const marker = L.circleMarker([station.latitude, station.longitude], {
                            radius: 8,
                            fillColor: color,
                            color: '#fff',
                            weight: 2,
                            opacity: 0.9,
                            fillOpacity: 0.7
                        }).addTo(this.map);
                        
                        marker.bindPopup(`
                            <div class="popup-content">
                                <h4>${station.station_name}</h4>
                                <p><strong>Code:</strong> ${station.station_code}</p>
                                <p><strong>State:</strong> ${station.state}</p>
                                <p><strong>Travel Time:</strong> ${stationInfo.travelTime.toFixed(1)} hours</p>
                                <p><strong>Train:</strong> ${stationInfo.trainNumber}</p>
                                <p><strong>Zone:</strong> ${hour} hour${hour > 1 ? 's' : ''}</p>
                            </div>
                        `);
                        
                        this.markers.push(marker);
                        totalStationsAdded++;
                    }
                });
            }
        }

        console.log(`✅ Added ${totalStationsAdded} stations based on real schedule data`);

        // Update legend
        this.updateLegend(maxHours, colors);

        // Show summary info
        const totalReachable = Object.values(stationsByHour).reduce((sum, stations) => sum + stations.length, 0);
        console.log(`📊 Summary: ${totalReachable} unique destinations reachable within ${maxHours} hours`);
    }

    getReachableStations(fromStationCode, trainNumber, maxHours) {
        const reachableStations = [];
        
        if (!this.trainSchedules[trainNumber]) {
            return reachableStations;
        }

        const schedule = this.trainSchedules[trainNumber];
        let foundDeparture = false;
        let departureEntry = null;

        // Find the departure station in the schedule
        for (const entry of schedule) {
            if (entry.station_code === fromStationCode) {
                foundDeparture = true;
                departureEntry = entry;
                break;
            }
        }

        if (!foundDeparture) {
            return reachableStations;
        }

        // Find all stations reachable within maxHours from this train
        const departureTime = this.parseTime(departureEntry.departure || departureEntry.arrival);
        const departureDay = departureEntry.day;

        for (const entry of schedule) {
            // Skip stations before departure or same station
            if (entry === departureEntry || entry.station_code === fromStationCode) continue;
            
            const arrivalTime = this.parseTime(entry.arrival || entry.departure);
            const arrivalDay = entry.day;
            
            // Calculate travel time
            let travelTimeSeconds = arrivalTime - departureTime;
            if (arrivalDay > departureDay) {
                travelTimeSeconds += (arrivalDay - departureDay) * 24 * 3600;
            }
            
            const travelTimeHours = travelTimeSeconds / 3600;
            
            // Only include stations within our time limit and after departure
            if (travelTimeHours > 0 && travelTimeHours <= maxHours) {
                reachableStations.push({
                    stationCode: entry.station_code,
                    travelTime: travelTimeHours,
                    trainNumber: trainNumber,
                    trainName: entry.train_name
                });
            }
        }

        return reachableStations;
    }

    clearZones() {
        // Remove all current zones
        this.currentZones.forEach(zone => {
            this.map.removeLayer(zone);
        });
        this.currentZones = [];
        
        // Remove all markers
        this.markers.forEach(marker => {
            this.map.removeLayer(marker);
        });
        this.markers = [];
    }

    displayError(message) {
        console.error(message);
        alert(message); // Simple error display - could be enhanced with better UI
    }

    showLoading(show) {
        const loading = document.getElementById('loading');
        if (loading) {
            loading.style.display = show ? 'flex' : 'none';
        }
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new RailwayTravelMap();
});
