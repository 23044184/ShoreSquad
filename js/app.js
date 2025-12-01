/**
 * ShoreSquad App - JavaScript
 * Interactive beach cleanup app with weather, maps, and social features
 */

// ===========================================================================
// APP CONFIGURATION & CONSTANTS
// ===========================================================================

const CONFIG = {
    // Weather API configuration
    WEATHER_API_KEY: 'your_openweathermap_api_key', // Replace with actual API key
    WEATHER_API_URL: 'https://api.openweathermap.org/data/2.5',
    GEOCODING_API_URL: 'https://api.openweathermap.org/geo/1.0',
    
    // Map configuration
    MAP_CENTER: [39.8283, -98.5795], // Center of USA
    MAP_ZOOM: 4,
    
    // App settings
    ANIMATION_DURATION: 300,
    DEBOUNCE_DELAY: 300,
    DEFAULT_RADIUS: 25, // miles
    
    // Local storage keys
    STORAGE_KEYS: {
        USER_LOCATION: 'shoreSquad_userLocation',
        USER_PREFERENCES: 'shoreSquad_userPreferences',
        SQUAD_DATA: 'shoreSquad_squadData'
    }
};

// ===========================================================================
// UTILITY FUNCTIONS
// ===========================================================================

class Utils {
    /**
     * Debounce function to limit function calls
     */
    static debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    /**
     * Format date for display
     */
    static formatDate(date) {
        return new Intl.DateTimeFormat('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric'
        }).format(date);
    }

    /**
     * Format time for display
     */
    static formatTime(date) {
        return new Intl.DateTimeFormat('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
        }).format(date);
    }

    /**
     * Calculate distance between two coordinates
     */
    static calculateDistance(lat1, lon1, lat2, lon2) {
        const R = 3959; // Earth's radius in miles
        const dLat = this.deg2rad(lat2 - lat1);
        const dLon = this.deg2rad(lon2 - lon1);
        const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                  Math.cos(this.deg2rad(lat1)) * Math.cos(this.deg2rad(lat2)) *
                  Math.sin(dLon / 2) * Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }

    static deg2rad(deg) {
        return deg * (Math.PI / 180);
    }

    /**
     * Show loading indicator
     */
    static showLoading() {
        const loading = document.getElementById('loading');
        if (loading) {
            loading.setAttribute('aria-hidden', 'false');
        }
    }

    /**
     * Hide loading indicator
     */
    static hideLoading() {
        const loading = document.getElementById('loading');
        if (loading) {
            loading.setAttribute('aria-hidden', 'true');
        }
    }

    /**
     * Show modal with content
     */
    static showModal(title, content) {
        const modal = document.getElementById('modal');
        const modalTitle = document.getElementById('modal-title');
        const modalBody = document.getElementById('modalBody');

        if (modal && modalTitle && modalBody) {
            modalTitle.textContent = title;
            modalBody.innerHTML = content;
            modal.setAttribute('aria-hidden', 'false');
            
            // Focus management for accessibility
            const firstFocusable = modal.querySelector('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
            if (firstFocusable) {
                firstFocusable.focus();
            }
        }
    }

    /**
     * Hide modal
     */
    static hideModal() {
        const modal = document.getElementById('modal');
        if (modal) {
            modal.setAttribute('aria-hidden', 'true');
        }
    }

    /**
     * Get user's geolocation
     */
    static getCurrentPosition() {
        return new Promise((resolve, reject) => {
            if (!navigator.geolocation) {
                reject(new Error('Geolocation not supported'));
                return;
            }

            navigator.geolocation.getCurrentPosition(
                (position) => {
                    resolve({
                        lat: position.coords.latitude,
                        lng: position.coords.longitude
                    });
                },
                (error) => {
                    reject(error);
                },
                {
                    enableHighAccuracy: true,
                    timeout: 10000,
                    maximumAge: 300000 // 5 minutes
                }
            );
        });
    }

    /**
     * Animate counter
     */
    static animateCounter(element, target, duration = 2000) {
        const start = 0;
        const increment = target / (duration / 16);
        let current = start;

        const timer = setInterval(() => {
            current += increment;
            element.textContent = Math.floor(current);
            
            if (current >= target) {
                element.textContent = target;
                clearInterval(timer);
            }
        }, 16);
    }
}

// ===========================================================================
// WEATHER MODULE
// ===========================================================================

class WeatherModule {
    constructor() {
        this.userLocation = null;
        this.weatherData = null;
        this.init();
    }

    async init() {
        try {
            await this.getUserLocation();
            await this.loadWeatherData();
            this.setupEventListeners();
        } catch (error) {
            console.error('Weather module initialization failed:', error);
            this.showFallbackWeather();
        }
    }

    async getUserLocation() {
        try {
            // Try to get stored location first
            const storedLocation = localStorage.getItem(CONFIG.STORAGE_KEYS.USER_LOCATION);
            if (storedLocation) {
                this.userLocation = JSON.parse(storedLocation);
                return;
            }

            // Get current position
            const position = await Utils.getCurrentPosition();
            this.userLocation = position;
            localStorage.setItem(CONFIG.STORAGE_KEYS.USER_LOCATION, JSON.stringify(position));
            
        } catch (error) {
            console.error('Failed to get user location:', error);
            // Default to a coastal city
            this.userLocation = { lat: 34.0522, lng: -118.2437 }; // Los Angeles
        }
    }

    async loadWeatherData() {
        if (!this.userLocation) return;

        try {
            Utils.showLoading();
            
            // Get city name from coordinates
            const cityName = await this.getCityName(this.userLocation.lat, this.userLocation.lng);
            
            // Get current weather
            const currentWeather = await this.getCurrentWeather(this.userLocation.lat, this.userLocation.lng);
            
            // Get forecast
            const forecast = await this.getForecast(this.userLocation.lat, this.userLocation.lng);
            
            this.weatherData = {
                city: cityName,
                current: currentWeather,
                forecast: forecast
            };
            
            this.updateWeatherUI();
            
        } catch (error) {
            console.error('Failed to load weather data:', error);
            this.showFallbackWeather();
        } finally {
            Utils.hideLoading();
        }
    }

    async getCityName(lat, lng) {
        try {
            const response = await fetch(
                `${CONFIG.GEOCODING_API_URL}/reverse?lat=${lat}&lon=${lng}&limit=1&appid=${CONFIG.WEATHER_API_KEY}`
            );
            const data = await response.json();
            return data[0]?.name || 'Your Location';
        } catch (error) {
            return 'Your Location';
        }
    }

    async getCurrentWeather(lat, lng) {
        const response = await fetch(
            `${CONFIG.WEATHER_API_URL}/weather?lat=${lat}&lon=${lng}&appid=${CONFIG.WEATHER_API_KEY}&units=imperial`
        );
        
        if (!response.ok) {
            throw new Error('Weather API request failed');
        }
        
        return await response.json();
    }

    async getForecast(lat, lng) {
        const response = await fetch(
            `${CONFIG.WEATHER_API_URL}/forecast?lat=${lat}&lon=${lng}&appid=${CONFIG.WEATHER_API_KEY}&units=imperial`
        );
        
        if (!response.ok) {
            throw new Error('Forecast API request failed');
        }
        
        const data = await response.json();
        
        // Get daily forecast (one per day at noon)
        const dailyForecast = data.list.filter(item => {
            const date = new Date(item.dt * 1000);
            return date.getHours() === 12;
        }).slice(0, 5);
        
        return dailyForecast;
    }

    updateWeatherUI() {
        if (!this.weatherData) return;

        // Update city
        const cityElement = document.getElementById('weatherCity');
        if (cityElement) {
            cityElement.textContent = this.weatherData.city;
        }

        // Update current weather
        const { current } = this.weatherData;
        
        const tempElement = document.getElementById('currentTemp');
        if (tempElement) {
            tempElement.textContent = Math.round(current.main.temp);
        }

        const conditionElement = document.getElementById('weatherCondition');
        if (conditionElement) {
            conditionElement.textContent = current.weather[0].description
                .replace(/\b\w/g, l => l.toUpperCase());
        }

        const windElement = document.getElementById('weatherWind');
        if (windElement) {
            windElement.textContent = `${Math.round(current.wind.speed)} mph winds`;
        }

        const humidityElement = document.getElementById('weatherHumidity');
        if (humidityElement) {
            humidityElement.textContent = `${current.main.humidity}% humidity`;
        }

        const iconElement = document.getElementById('weatherIcon');
        if (iconElement) {
            iconElement.textContent = this.getWeatherEmoji(current.weather[0].main);
        }

        // Update forecast
        this.updateForecastUI();
    }

    updateForecastUI() {
        const forecastGrid = document.getElementById('forecastGrid');
        if (!forecastGrid || !this.weatherData.forecast) return;

        forecastGrid.innerHTML = '';

        this.weatherData.forecast.forEach(item => {
            const date = new Date(item.dt * 1000);
            const forecastItem = document.createElement('div');
            forecastItem.className = 'forecast-item';
            forecastItem.innerHTML = `
                <div class="forecast-day">${Utils.formatDate(date)}</div>
                <div class="forecast-icon">${this.getWeatherEmoji(item.weather[0].main)}</div>
                <div class="forecast-temp">${Math.round(item.main.temp)}°F</div>
            `;
            forecastGrid.appendChild(forecastItem);
        });
    }

    getWeatherEmoji(weatherMain) {
        const weatherEmojis = {
            'Clear': '☀️',
            'Clouds': '☁️',
            'Rain': '🌧️',
            'Drizzle': '🌦️',
            'Thunderstorm': '⛈️',
            'Snow': '❄️',
            'Mist': '🌫️',
            'Fog': '🌫️',
            'Haze': '🌫️'
        };
        return weatherEmojis[weatherMain] || '🌤️';
    }

    showFallbackWeather() {
        // Show sample weather data when API is not available
        const cityElement = document.getElementById('weatherCity');
        if (cityElement) {
            cityElement.textContent = 'Sample Location';
        }

        const tempElement = document.getElementById('currentTemp');
        if (tempElement) {
            tempElement.textContent = '72';
        }

        const conditionElement = document.getElementById('weatherCondition');
        if (conditionElement) {
            conditionElement.textContent = 'Partly Cloudy';
        }

        const windElement = document.getElementById('weatherWind');
        if (windElement) {
            windElement.textContent = '8 mph winds';
        }

        const humidityElement = document.getElementById('weatherHumidity');
        if (humidityElement) {
            humidityElement.textContent = '65% humidity';
        }

        const iconElement = document.getElementById('weatherIcon');
        if (iconElement) {
            iconElement.textContent = '🌤️';
        }

        // Sample forecast
        const forecastGrid = document.getElementById('forecastGrid');
        if (forecastGrid) {
            forecastGrid.innerHTML = `
                <div class="forecast-item">
                    <div class="forecast-day">Today</div>
                    <div class="forecast-icon">☀️</div>
                    <div class="forecast-temp">75°F</div>
                </div>
                <div class="forecast-item">
                    <div class="forecast-day">Tue</div>
                    <div class="forecast-icon">☁️</div>
                    <div class="forecast-temp">68°F</div>
                </div>
                <div class="forecast-item">
                    <div class="forecast-day">Wed</div>
                    <div class="forecast-icon">🌧️</div>
                    <div class="forecast-temp">63°F</div>
                </div>
                <div class="forecast-item">
                    <div class="forecast-day">Thu</div>
                    <div class="forecast-icon">🌤️</div>
                    <div class="forecast-temp">70°F</div>
                </div>
                <div class="forecast-item">
                    <div class="forecast-day">Fri</div>
                    <div class="forecast-icon">☀️</div>
                    <div class="forecast-temp">78°F</div>
                </div>
            `;
        }
    }

    setupEventListeners() {
        const locationBtn = document.getElementById('locationBtn');
        if (locationBtn) {
            locationBtn.addEventListener('click', async () => {
                try {
                    Utils.showLoading();
                    localStorage.removeItem(CONFIG.STORAGE_KEYS.USER_LOCATION);
                    await this.getUserLocation();
                    await this.loadWeatherData();
                } catch (error) {
                    console.error('Failed to refresh location:', error);
                    alert('Failed to refresh location. Please check your location permissions.');
                } finally {
                    Utils.hideLoading();
                }
            });
        }
    }
}

// ===========================================================================
// MAP MODULE
// ===========================================================================

class MapModule {
    constructor() {
        this.map = null;
        this.userLocation = null;
        this.cleanupMarkers = [];
        this.init();
    }

    async init() {
        try {
            await this.getUserLocation();
            this.initializeMap();
            this.loadCleanupLocations();
        } catch (error) {
            console.error('Map module initialization failed:', error);
        }
    }

    async getUserLocation() {
        try {
            const storedLocation = localStorage.getItem(CONFIG.STORAGE_KEYS.USER_LOCATION);
            if (storedLocation) {
                this.userLocation = JSON.parse(storedLocation);
                return;
            }

            const position = await Utils.getCurrentPosition();
            this.userLocation = position;
            localStorage.setItem(CONFIG.STORAGE_KEYS.USER_LOCATION, JSON.stringify(position));
            
        } catch (error) {
            console.error('Failed to get user location for map:', error);
            this.userLocation = { lat: 34.0522, lng: -118.2437 }; // Default to LA
        }
    }

    initializeMap() {
        const mapContainer = document.getElementById('heroMap');
        if (!mapContainer) return;

        const center = this.userLocation ? 
            [this.userLocation.lat, this.userLocation.lng] : 
            CONFIG.MAP_CENTER;

        this.map = L.map('heroMap', {
            zoomControl: false,
            attributionControl: false
        }).setView(center, this.userLocation ? 10 : CONFIG.MAP_ZOOM);

        // Add tile layer with ocean-themed styling
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors'
        }).addTo(this.map);

        // Add user location marker if available
        if (this.userLocation) {
            const userMarker = L.circleMarker([this.userLocation.lat, this.userLocation.lng], {
                radius: 8,
                fillColor: '#FF6B6B',
                color: '#FFFFFF',
                weight: 2,
                opacity: 1,
                fillOpacity: 0.8
            }).addTo(this.map);

            userMarker.bindPopup('<strong>You are here!</strong>');
        }

        // Disable map interaction for hero section
        this.map.dragging.disable();
        this.map.touchZoom.disable();
        this.map.doubleClickZoom.disable();
        this.map.scrollWheelZoom.disable();
        this.map.keyboard.disable();
    }

    loadCleanupLocations() {
        // Sample cleanup data
        const sampleCleanups = [
            {
                id: 1,
                name: 'Sunset Beach Cleanup',
                lat: this.userLocation ? this.userLocation.lat + 0.01 : 34.0622,
                lng: this.userLocation ? this.userLocation.lng + 0.01 : -118.2337,
                date: new Date(Date.now() + 86400000), // Tomorrow
                attendees: 12,
                organizer: 'Ocean Warriors'
            },
            {
                id: 2,
                name: 'Marina Del Rey Cleanup',
                lat: this.userLocation ? this.userLocation.lat - 0.015 : 34.0422,
                lng: this.userLocation ? this.userLocation.lng - 0.02 : -118.2537,
                date: new Date(Date.now() + 172800000), // Day after tomorrow
                attendees: 8,
                organizer: 'Coastal Guardians'
            }
        ];

        sampleCleanups.forEach(cleanup => {
            this.addCleanupMarker(cleanup);
        });
    }

    addCleanupMarker(cleanup) {
        if (!this.map) return;

        const marker = L.circleMarker([cleanup.lat, cleanup.lng], {
            radius: 10,
            fillColor: '#4ECDC4',
            color: '#FFFFFF',
            weight: 2,
            opacity: 1,
            fillOpacity: 0.9
        }).addTo(this.map);

        const popupContent = `
            <div style="text-align: center; min-width: 150px;">
                <strong>${cleanup.name}</strong><br>
                <small>${Utils.formatDate(cleanup.date)}</small><br>
                <small>${cleanup.attendees} attending</small>
            </div>
        `;

        marker.bindPopup(popupContent);
        this.cleanupMarkers.push(marker);
    }
}

// ===========================================================================
// CLEANUP MODULE
// ===========================================================================

class CleanupModule {
    constructor() {
        this.cleanups = [];
        this.filteredCleanups = [];
        this.userLocation = null;
        this.init();
    }

    async init() {
        try {
            await this.getUserLocation();
            this.loadSampleCleanups();
            this.setupEventListeners();
            this.renderCleanups();
        } catch (error) {
            console.error('Cleanup module initialization failed:', error);
        }
    }

    async getUserLocation() {
        try {
            const storedLocation = localStorage.getItem(CONFIG.STORAGE_KEYS.USER_LOCATION);
            if (storedLocation) {
                this.userLocation = JSON.parse(storedLocation);
            }
        } catch (error) {
            console.error('Failed to get user location for cleanups:', error);
        }
    }

    loadSampleCleanups() {
        const now = new Date();
        const baseLocation = this.userLocation || { lat: 34.0522, lng: -118.2437 };

        this.cleanups = [
            {
                id: 1,
                title: 'Sunset Beach Cleanup',
                location: 'Sunset Beach, CA',
                date: new Date(now.getTime() + 86400000), // Tomorrow
                time: new Date(now.getTime() + 86400000 + 9 * 60 * 60 * 1000), // 9 AM tomorrow
                attendees: 12,
                maxAttendees: 25,
                organizer: 'Ocean Warriors',
                description: 'Join us for a morning beach cleanup with coffee and pastries!',
                coordinates: {
                    lat: baseLocation.lat + 0.01,
                    lng: baseLocation.lng + 0.01
                }
            },
            {
                id: 2,
                title: 'Marina Del Rey Cleanup',
                location: 'Marina Del Rey, CA',
                date: new Date(now.getTime() + 172800000), // Day after tomorrow
                time: new Date(now.getTime() + 172800000 + 10 * 60 * 60 * 1000), // 10 AM
                attendees: 8,
                maxAttendees: 20,
                organizer: 'Coastal Guardians',
                description: 'Family-friendly cleanup with educational activities for kids.',
                coordinates: {
                    lat: baseLocation.lat - 0.015,
                    lng: baseLocation.lng - 0.02
                }
            },
            {
                id: 3,
                title: 'Venice Beach Earth Day',
                location: 'Venice Beach, CA',
                date: new Date(now.getTime() + 259200000), // 3 days from now
                time: new Date(now.getTime() + 259200000 + 8 * 60 * 60 * 1000), // 8 AM
                attendees: 25,
                maxAttendees: 50,
                organizer: 'Venice Eco Squad',
                description: 'Big Earth Day celebration cleanup with live music and food trucks!',
                coordinates: {
                    lat: baseLocation.lat + 0.005,
                    lng: baseLocation.lng - 0.01
                }
            }
        ];

        this.filteredCleanups = [...this.cleanups];
    }

    renderCleanups() {
        const grid = document.getElementById('cleanupsGrid');
        if (!grid) return;

        if (this.filteredCleanups.length === 0) {
            grid.innerHTML = '<p style="text-align: center; grid-column: 1 / -1; color: #6C757D;">No cleanups found matching your filters.</p>';
            return;
        }

        grid.innerHTML = '';

        this.filteredCleanups.forEach(cleanup => {
            const distance = this.userLocation ? 
                Utils.calculateDistance(
                    this.userLocation.lat, 
                    this.userLocation.lng,
                    cleanup.coordinates.lat,
                    cleanup.coordinates.lng
                ) : null;

            const card = document.createElement('div');
            card.className = 'cleanup-card';
            card.innerHTML = `
                <div class="cleanup-card__header">
                    <div class="cleanup-card__date">${Utils.formatDate(cleanup.date)}</div>
                </div>
                <h3 class="cleanup-card__title">${cleanup.title}</h3>
                <p class="cleanup-card__location">📍 ${cleanup.location}</p>
                <div class="cleanup-card__details">
                    <span class="cleanup-card__attendees">${cleanup.attendees}/${cleanup.maxAttendees} attending</span>
                    ${distance ? `<span class="cleanup-card__distance">${distance.toFixed(1)} mi away</span>` : ''}
                </div>
                <div class="cleanup-card__actions">
                    <button class="btn btn--primary btn--small" onclick="app.cleanup.joinCleanup(${cleanup.id})">
                        Join Cleanup
                    </button>
                    <button class="btn btn--secondary btn--small" onclick="app.cleanup.viewDetails(${cleanup.id})">
                        Details
                    </button>
                </div>
            `;

            grid.appendChild(card);
        });
    }

    filterCleanups() {
        const distanceFilter = document.getElementById('distanceFilter')?.value || '25';
        const dateFilter = document.getElementById('dateFilter')?.value || 'all';

        let filtered = [...this.cleanups];

        // Filter by distance
        if (this.userLocation && distanceFilter !== 'all') {
            const maxDistance = parseFloat(distanceFilter);
            filtered = filtered.filter(cleanup => {
                const distance = Utils.calculateDistance(
                    this.userLocation.lat,
                    this.userLocation.lng,
                    cleanup.coordinates.lat,
                    cleanup.coordinates.lng
                );
                return distance <= maxDistance;
            });
        }

        // Filter by date
        const now = new Date();
        switch (dateFilter) {
            case 'today':
                filtered = filtered.filter(cleanup => {
                    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
                    const cleanupDate = new Date(cleanup.date.getFullYear(), cleanup.date.getMonth(), cleanup.date.getDate());
                    return cleanupDate.getTime() === today.getTime();
                });
                break;
            case 'week':
                const weekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
                filtered = filtered.filter(cleanup => cleanup.date <= weekFromNow);
                break;
            case 'month':
                const monthFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
                filtered = filtered.filter(cleanup => cleanup.date <= monthFromNow);
                break;
        }

        this.filteredCleanups = filtered;
        this.renderCleanups();
    }

    joinCleanup(id) {
        const cleanup = this.cleanups.find(c => c.id === id);
        if (!cleanup) return;

        if (cleanup.attendees >= cleanup.maxAttendees) {
            alert('This cleanup is full! You can join the waitlist.');
            return;
        }

        // Simulate joining
        cleanup.attendees++;
        this.renderCleanups();

        Utils.showModal('Cleanup Joined!', `
            <div style="text-align: center;">
                <p>🎉 You've successfully joined <strong>${cleanup.title}</strong>!</p>
                <p>📅 ${Utils.formatDate(cleanup.date)} at ${Utils.formatTime(cleanup.time)}</p>
                <p>📍 ${cleanup.location}</p>
                <p style="margin-top: 20px; color: #6C757D;">
                    Check your email for event details and what to bring.
                </p>
                <button class="btn btn--primary" onclick="Utils.hideModal()" style="margin-top: 15px;">
                    Got it!
                </button>
            </div>
        `);
    }

    viewDetails(id) {
        const cleanup = this.cleanups.find(c => c.id === id);
        if (!cleanup) return;

        Utils.showModal(cleanup.title, `
            <div>
                <p><strong>📍 Location:</strong> ${cleanup.location}</p>
                <p><strong>📅 Date:</strong> ${Utils.formatDate(cleanup.date)}</p>
                <p><strong>⏰ Time:</strong> ${Utils.formatTime(cleanup.time)}</p>
                <p><strong>👥 Attendees:</strong> ${cleanup.attendees}/${cleanup.maxAttendees}</p>
                <p><strong>🌟 Organizer:</strong> ${cleanup.organizer}</p>
                
                <div style="margin: 20px 0; padding: 15px; background: #F8F9FA; border-radius: 8px;">
                    <h4 style="margin: 0 0 10px 0;">Description</h4>
                    <p style="margin: 0;">${cleanup.description}</p>
                </div>
                
                <div style="display: flex; gap: 10px; margin-top: 20px;">
                    <button class="btn btn--primary" onclick="app.cleanup.joinCleanup(${cleanup.id}); Utils.hideModal();">
                        Join Cleanup
                    </button>
                    <button class="btn btn--secondary" onclick="Utils.hideModal();">
                        Close
                    </button>
                </div>
            </div>
        `);
    }

    createCleanup() {
        Utils.showModal('Create New Cleanup', `
            <form id="createCleanupForm">
                <div class="form-group">
                    <label for="cleanupTitle" class="form-label">Cleanup Title</label>
                    <input type="text" id="cleanupTitle" class="form-input" required>
                </div>
                
                <div class="form-group">
                    <label for="cleanupLocation" class="form-label">Location</label>
                    <input type="text" id="cleanupLocation" class="form-input" required>
                </div>
                
                <div class="form-group">
                    <label for="cleanupDate" class="form-label">Date</label>
                    <input type="date" id="cleanupDate" class="form-input" required>
                </div>
                
                <div class="form-group">
                    <label for="cleanupTime" class="form-label">Time</label>
                    <input type="time" id="cleanupTime" class="form-input" required>
                </div>
                
                <div class="form-group">
                    <label for="cleanupDescription" class="form-label">Description</label>
                    <textarea id="cleanupDescription" class="form-textarea" rows="4"></textarea>
                </div>
                
                <div style="display: flex; gap: 10px; margin-top: 20px;">
                    <button type="submit" class="btn btn--primary">Create Cleanup</button>
                    <button type="button" class="btn btn--secondary" onclick="Utils.hideModal()">Cancel</button>
                </div>
            </form>
        `);

        const form = document.getElementById('createCleanupForm');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                // Simulate creating cleanup
                alert('Cleanup created successfully! (This is a demo)');
                Utils.hideModal();
            });
        }
    }

    setupEventListeners() {
        // Filter listeners
        const distanceFilter = document.getElementById('distanceFilter');
        const dateFilter = document.getElementById('dateFilter');

        if (distanceFilter) {
            distanceFilter.addEventListener('change', () => this.filterCleanups());
        }

        if (dateFilter) {
            dateFilter.addEventListener('change', () => this.filterCleanups());
        }

        // Create cleanup button
        const createBtn = document.getElementById('createCleanupBtn');
        if (createBtn) {
            createBtn.addEventListener('click', () => this.createCleanup());
        }
    }
}

// ===========================================================================
// SQUAD MODULE
// ===========================================================================

class SquadModule {
    constructor() {
        this.squadMembers = [];
        this.activityFeed = [];
        this.init();
    }

    init() {
        this.loadSampleData();
        this.renderSquadMembers();
        this.renderActivityFeed();
        this.setupEventListeners();
    }

    loadSampleData() {
        this.squadMembers = [
            {
                id: 1,
                name: 'Alex Chen',
                avatar: 'AC',
                cleanups: 15,
                pounds: 47
            },
            {
                id: 2,
                name: 'Maya Patel',
                avatar: 'MP',
                cleanups: 23,
                pounds: 73
            },
            {
                id: 3,
                name: 'Jordan Smith',
                avatar: 'JS',
                cleanups: 8,
                pounds: 29
            },
            {
                id: 4,
                name: 'Sam Rodriguez',
                avatar: 'SR',
                cleanups: 31,
                pounds: 94
            }
        ];

        this.activityFeed = [
            {
                id: 1,
                type: 'cleanup',
                icon: '🏖️',
                text: 'Maya completed Malibu Beach cleanup',
                time: '2 hours ago'
            },
            {
                id: 2,
                type: 'milestone',
                icon: '🏆',
                text: 'Alex reached 50 pounds collected!',
                time: '5 hours ago'
            },
            {
                id: 3,
                type: 'join',
                icon: '👋',
                text: 'Jordan joined Venice Beach cleanup',
                time: '1 day ago'
            },
            {
                id: 4,
                type: 'create',
                icon: '➕',
                text: 'Sam created Santa Monica cleanup',
                time: '2 days ago'
            }
        ];
    }

    renderSquadMembers() {
        const membersList = document.getElementById('membersList');
        if (!membersList) return;

        membersList.innerHTML = '';

        this.squadMembers.forEach(member => {
            const memberItem = document.createElement('div');
            memberItem.className = 'member-item';
            memberItem.innerHTML = `
                <div class="member-avatar">${member.avatar}</div>
                <div class="member-info">
                    <div class="member-name">${member.name}</div>
                    <div class="member-stats">${member.cleanups} cleanups • ${member.pounds} lbs collected</div>
                </div>
            `;
            membersList.appendChild(memberItem);
        });
    }

    renderActivityFeed() {
        const activityFeed = document.getElementById('activityFeed');
        if (!activityFeed) return;

        activityFeed.innerHTML = '';

        this.activityFeed.forEach(activity => {
            const activityItem = document.createElement('div');
            activityItem.className = 'activity-item';
            activityItem.innerHTML = `
                <div class="activity-icon">${activity.icon}</div>
                <div class="activity-content">
                    <div class="activity-text">${activity.text}</div>
                    <div class="activity-time">${activity.time}</div>
                </div>
            `;
            activityFeed.appendChild(activityItem);
        });
    }

    inviteFriends() {
        Utils.showModal('Invite Friends', `
            <div style="text-align: center;">
                <p>Share ShoreSquad with your friends!</p>
                
                <div style="margin: 20px 0; padding: 15px; background: #F8F9FA; border-radius: 8px; text-align: left;">
                    <strong>Invitation Link:</strong><br>
                    <code style="word-break: break-all;">https://shoresquad.app/invite/abc123</code>
                </div>
                
                <div style="display: flex; gap: 10px; justify-content: center; margin: 20px 0;">
                    <button class="btn btn--secondary btn--small">📱 Text</button>
                    <button class="btn btn--secondary btn--small">📧 Email</button>
                    <button class="btn btn--secondary btn--small">📋 Copy Link</button>
                </div>
                
                <button class="btn btn--primary" onclick="Utils.hideModal()">Done</button>
            </div>
        `);
    }

    setupEventListeners() {
        const inviteBtn = document.getElementById('inviteBtn');
        if (inviteBtn) {
            inviteBtn.addEventListener('click', () => this.inviteFriends());
        }
    }
}

// ===========================================================================
// UI MODULE
// ===========================================================================

class UIModule {
    constructor() {
        this.init();
    }

    init() {
        this.setupNavigation();
        this.setupScrollAnimations();
        this.setupCounterAnimations();
        this.setupModalHandlers();
        this.setupFormValidation();
    }

    setupNavigation() {
        // Mobile menu toggle
        const navToggle = document.querySelector('.nav__toggle');
        const navMenu = document.querySelector('.nav__menu');

        if (navToggle && navMenu) {
            navToggle.addEventListener('click', () => {
                const isExpanded = navToggle.getAttribute('aria-expanded') === 'true';
                navToggle.setAttribute('aria-expanded', !isExpanded);
                navMenu.classList.toggle('nav__menu--open');
            });
        }

        // Smooth scrolling for navigation links
        const navLinks = document.querySelectorAll('.nav__link[href^="#"]');
        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const targetId = link.getAttribute('href').substring(1);
                const targetElement = document.getElementById(targetId);
                
                if (targetElement) {
                    const headerHeight = 70; // Fixed header height
                    const targetPosition = targetElement.offsetTop - headerHeight;
                    
                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });
                }

                // Close mobile menu
                if (navMenu.classList.contains('nav__menu--open')) {
                    navMenu.classList.remove('nav__menu--open');
                    navToggle.setAttribute('aria-expanded', 'false');
                }
            });
        });

        // Header scroll effect
        let lastScrollY = window.scrollY;
        window.addEventListener('scroll', () => {
            const header = document.querySelector('.header');
            const currentScrollY = window.scrollY;

            if (header) {
                if (currentScrollY > 100) {
                    header.style.backgroundColor = 'rgba(255, 255, 255, 0.95)';
                    header.style.backdropFilter = 'blur(10px)';
                } else {
                    header.style.backgroundColor = 'rgba(255, 255, 255, 0.95)';
                    header.style.backdropFilter = 'blur(10px)';
                }
            }

            lastScrollY = currentScrollY;
        });
    }

    setupScrollAnimations() {
        const animateOnScroll = () => {
            const elements = document.querySelectorAll('[data-animate]');
            
            elements.forEach(element => {
                const elementTop = element.getBoundingClientRect().top;
                const elementVisible = 150;
                
                if (elementTop < window.innerHeight - elementVisible) {
                    element.classList.add('animate-fade-in-up');
                }
            });
        };

        // Add data-animate attribute to elements that should animate
        const animatedElements = document.querySelectorAll('.section__title, .section__subtitle, .cleanup-card, .impact__card');
        animatedElements.forEach(element => {
            element.setAttribute('data-animate', 'true');
        });

        window.addEventListener('scroll', Utils.debounce(animateOnScroll, 50));
        animateOnScroll(); // Run on load
    }

    setupCounterAnimations() {
        const counters = document.querySelectorAll('[data-count]');
        const animateCounters = () => {
            counters.forEach(counter => {
                const rect = counter.getBoundingClientRect();
                if (rect.top < window.innerHeight && rect.bottom > 0 && !counter.classList.contains('animated')) {
                    const target = parseInt(counter.getAttribute('data-count'));
                    Utils.animateCounter(counter, target);
                    counter.classList.add('animated');
                }
            });
        };

        window.addEventListener('scroll', Utils.debounce(animateCounters, 100));
        animateCounters(); // Run on load
    }

    setupModalHandlers() {
        // Modal close handlers
        const modal = document.getElementById('modal');
        const modalClose = document.querySelector('.modal__close');
        const modalBackdrop = document.querySelector('.modal__backdrop');

        if (modalClose) {
            modalClose.addEventListener('click', () => Utils.hideModal());
        }

        if (modalBackdrop) {
            modalBackdrop.addEventListener('click', () => Utils.hideModal());
        }

        // ESC key to close modal
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && modal && modal.getAttribute('aria-hidden') === 'false') {
                Utils.hideModal();
            }
        });
    }

    setupFormValidation() {
        // Generic form validation
        const forms = document.querySelectorAll('form');
        forms.forEach(form => {
            form.addEventListener('submit', (e) => {
                const requiredFields = form.querySelectorAll('[required]');
                let isValid = true;

                requiredFields.forEach(field => {
                    if (!field.value.trim()) {
                        field.style.borderColor = '#FF6B6B';
                        isValid = false;
                    } else {
                        field.style.borderColor = '#DEE2E6';
                    }
                });

                if (!isValid) {
                    e.preventDefault();
                    alert('Please fill in all required fields.');
                }
            });
        });
    }

    // Button click handlers
    setupButtonHandlers() {
        // Hero buttons
        const getStartedBtn = document.getElementById('getStartedBtn');
        const findCleanupBtn = document.getElementById('findCleanupBtn');
        const joinBtn = document.getElementById('joinBtn');

        if (getStartedBtn) {
            getStartedBtn.addEventListener('click', () => {
                Utils.showModal('Welcome to ShoreSquad!', `
                    <div style="text-align: center;">
                        <p>🌊 Ready to make a difference?</p>
                        <p>Join thousands of ocean protectors cleaning our beaches!</p>
                        
                        <form id="signupForm" style="margin: 20px 0; text-align: left;">
                            <div class="form-group">
                                <label for="userName" class="form-label">Your Name</label>
                                <input type="text" id="userName" class="form-input" required>
                            </div>
                            <div class="form-group">
                                <label for="userEmail" class="form-label">Email Address</label>
                                <input type="email" id="userEmail" class="form-input" required>
                            </div>
                        </form>
                        
                        <div style="display: flex; gap: 10px; justify-content: center;">
                            <button class="btn btn--primary" onclick="app.ui.handleSignup()">Join ShoreSquad</button>
                            <button class="btn btn--secondary" onclick="Utils.hideModal()">Maybe Later</button>
                        </div>
                    </div>
                `);
            });
        }

        if (findCleanupBtn) {
            findCleanupBtn.addEventListener('click', () => {
                document.getElementById('cleanups').scrollIntoView({ behavior: 'smooth' });
            });
        }

        if (joinBtn) {
            joinBtn.addEventListener('click', () => {
                getStartedBtn.click(); // Reuse the signup modal
            });
        }
    }

    handleSignup() {
        const form = document.getElementById('signupForm');
        if (form) {
            const formData = new FormData(form);
            const name = formData.get('userName') || document.getElementById('userName')?.value;
            const email = formData.get('userEmail') || document.getElementById('userEmail')?.value;

            if (name && email) {
                Utils.hideModal();
                setTimeout(() => {
                    Utils.showModal('Welcome Aboard! 🎉', `
                        <div style="text-align: center;">
                            <p>Thanks for joining, <strong>${name}</strong>!</p>
                            <p>We've sent a welcome email to <strong>${email}</strong></p>
                            <p>🏖️ Let's find your first beach cleanup!</p>
                            <button class="btn btn--primary" onclick="Utils.hideModal(); document.getElementById('cleanups').scrollIntoView({ behavior: 'smooth' })">
                                Find Cleanups
                            </button>
                        </div>
                    `);
                }, 500);
            }
        }
    }
}

// ===========================================================================
// MAIN APP CONTROLLER
// ===========================================================================

class ShoreSquadApp {
    constructor() {
        this.weather = null;
        this.map = null;
        this.cleanup = null;
        this.squad = null;
        this.ui = null;
        this.init();
    }

    init() {
        // Wait for DOM to be ready
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.initModules());
        } else {
            this.initModules();
        }
    }

    initModules() {
        try {
            // Initialize UI first
            this.ui = new UIModule();
            
            // Initialize other modules
            this.weather = new WeatherModule();
            this.map = new MapModule();
            this.cleanup = new CleanupModule();
            this.squad = new SquadModule();
            
            // Setup button handlers after UI is initialized
            this.ui.setupButtonHandlers();
            
            console.log('🌊 ShoreSquad App initialized successfully!');
        } catch (error) {
            console.error('Failed to initialize ShoreSquad App:', error);
        }
    }
}

// ===========================================================================
// INITIALIZE APP
// ===========================================================================

// Create global app instance
window.app = new ShoreSquadApp();

// ===========================================================================
// SERVICE WORKER REGISTRATION (Progressive Web App)
// ===========================================================================

if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('SW registered: ', registration);
            })
            .catch(registrationError => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}

// ===========================================================================
// EXPORT FOR MODULE USAGE
// ===========================================================================

export { ShoreSquadApp, WeatherModule, MapModule, CleanupModule, SquadModule, UIModule, Utils };