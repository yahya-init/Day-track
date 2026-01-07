# Daily Routine Tracker

A mobile-first, professional web application to track Study, Workout, and Sleep.

## Features
- **Dashboard**: Quick access to all activities and metrics.
- **Activity Tracking**: Dedicated timers for Study, Workout, and Sleep.
- **Data Persistence**: All data is stored locally in your browser.
- **Analytics**: Weekly graphs and consistency calendars.
- **PWA Support**: Installable as a native-like app on mobile.

## Tech Stack
- React
- Tailwind CSS
- Framer Motion (Animations)
- Recharts (Graphs)
- Lucide React (Icons)
- Date-fns (Date Logic)
- Vite + Vite PWA

## How to Run

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

3. Build for production:
   ```bash
   npm run build
   ```

## Daily Logic
- Study/Workout reset at 12:00 AM (Midnight).
- Sleep resets at 12:00 PM (Noon) to handle overnight sleep.
