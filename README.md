# 🌊 ShoreSquad

Rally your crew, track weather, and hit the next beach cleanup with our dope map app!

## 🚀 About ShoreSquad

ShoreSquad creates value by mobilizing young people to clean beaches, using weather and maps for easy planning and social features to make eco-action fun and connected.

### ✨ Features

- **🗺️ Interactive Maps** - Find beach cleanups near you with real-time location data
- **🌤️ Weather Tracking** - Check perfect conditions for your cleanup adventure
- **👥 Squad Building** - Connect with fellow ocean protectors and build your crew
- **📊 Impact Metrics** - Track your environmental impact and celebrate achievements
- **📱 Mobile-First Design** - Optimized for smartphones and tablets
- **♿ Accessible** - Built with screen readers and keyboard navigation in mind

## 🎨 Design Philosophy

### Color Palette
- **Primary**: Ocean Blue (#006B96) - Trust, reliability, ocean connection
- **Secondary**: Sandy Beige (#F4E4BC) - Beach environment, warmth  
- **Accent**: Coral (#FF6B6B) - Energy, youth, call-to-action
- **Success**: Sea Green (#4ECDC4) - Environmental success, growth
- **Warning**: Sunset Orange (#FFD93D) - Weather alerts, attention

### UX Principles
- **Mobile-First**: Touch-friendly buttons, gesture navigation
- **Accessibility**: High contrast ratios, screen reader support
- **Micro-interactions**: Smooth animations, loading states, feedback
- **Social Proof**: Show active users, recent cleanups, impact metrics
- **Performance**: Lazy loading, optimized images, minimal bundle size

## 🛠️ Technology Stack

- **HTML5** - Semantic markup with accessibility features
- **CSS3** - Modern styling with CSS Grid, Flexbox, and custom properties
- **Vanilla JavaScript** - Modular ES6+ code with classes and modules
- **Leaflet.js** - Interactive maps for cleanup locations
- **OpenWeatherMap API** - Real-time weather data
- **Progressive Web App** - Offline capability and app-like experience

## 🚦 Getting Started

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn
- Modern web browser

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/your-username/shoresquad.git
   cd shoresquad
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm start
   ```

4. **Open your browser**
   Navigate to `http://localhost:3000`

### Environment Setup

1. **Get API Keys**
   - Sign up for [OpenWeatherMap API](https://openweathermap.org/api)
   - Get your free API key

2. **Configure API Key**
   - Open `js/app.js`
   - Replace `'your_openweathermap_api_key'` with your actual API key

## 📁 Project Structure

```
shoresquad/
├── index.html          # Main HTML file
├── css/
│   └── styles.css      # All styles with CSS custom properties
├── js/
│   └── app.js          # Modular JavaScript application
├── assets/             # Images, icons, and other assets
├── package.json        # npm configuration and scripts
├── .gitignore         # Git ignore rules
└── README.md          # Project documentation
```

## 🏗️ Development

### Available Scripts

- `npm start` - Start development server with live reload
- `npm run dev` - Start development server with file watching
- `npm run build` - Create production build (to be configured)
- `npm test` - Run tests (to be configured)

### Code Organization

The JavaScript is organized into modular classes:

- **`ShoreSquadApp`** - Main application controller
- **`WeatherModule`** - Handles weather data and UI
- **`MapModule`** - Manages interactive maps and locations
- **`CleanupModule`** - Handles cleanup events and filtering
- **`SquadModule`** - Manages social features and squad data
- **`UIModule`** - Handles navigation, animations, and interactions
- **`Utils`** - Shared utility functions

### CSS Architecture

The CSS follows a organized structure:

- CSS Custom Properties (variables) for consistent theming
- Mobile-first responsive design
- Component-based naming convention
- Accessibility features built-in
- Performance optimizations

## 🌱 Contributing

We welcome contributions! Here's how you can help:

1. **Fork the repository**
2. **Create a feature branch** (`git checkout -b feature/amazing-feature`)
3. **Commit your changes** (`git commit -m 'Add amazing feature'`)
4. **Push to the branch** (`git push origin feature/amazing-feature`)
5. **Open a Pull Request**

### Contribution Guidelines

- Follow semantic HTML practices
- Maintain accessibility standards (WCAG 2.1 AA)
- Write clean, commented code
- Test on multiple devices and browsers
- Keep the mobile-first approach

## 📱 Browser Support

- Chrome (last 2 versions)
- Firefox (last 2 versions)
- Safari (last 2 versions)
- Edge (last 2 versions)
- iOS Safari (last 2 versions)
- Android Chrome (last 2 versions)

## ♿ Accessibility

ShoreSquad is built with accessibility in mind:

- Semantic HTML structure
- ARIA labels and roles
- Keyboard navigation support
- Screen reader compatibility
- High contrast color ratios
- Focus management for modals
- Alt text for images

## 📊 Performance

- Lazy loading for images and maps
- Debounced scroll and resize handlers
- Optimized CSS with minimal specificity
- Compressed assets
- Progressive Web App capabilities

## 🗺️ Roadmap

### Phase 1 - MVP (Current)
- [x] Basic UI and responsive design
- [x] Weather integration
- [x] Interactive maps
- [x] Sample cleanup data
- [x] Social features mockup

### Phase 2 - Backend Integration
- [ ] User authentication
- [ ] Real cleanup database
- [ ] Photo upload functionality
- [ ] Push notifications
- [ ] Real-time updates

### Phase 3 - Advanced Features
- [ ] Gamification system
- [ ] Leaderboards
- [ ] Event creation tools
- [ ] Payment integration
- [ ] Analytics dashboard

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🤝 Acknowledgments

- [OpenWeatherMap](https://openweathermap.org/) for weather data
- [Leaflet](https://leafletjs.com/) for mapping functionality
- [Inter Font](https://rsms.me/inter/) for typography
- Ocean cleanup organizations worldwide for inspiration

## 📞 Contact

- **Website**: [shoresquad.app](https://shoresquad.app)
- **Email**: team@shoresquad.app
- **Twitter**: [@ShoreSquadApp](https://twitter.com/ShoreSquadApp)

---

**Made with 🌊 for our oceans and 🌍 for our planet**