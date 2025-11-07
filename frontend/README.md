# Apna Parivar - Frontend

React + Tailwind CSS frontend for the Apna Parivar family tree management platform.

## Quick Start

1. **Install Dependencies**
   ```bash
   cd frontend
   npm install
   ```

2. **Set up Environment Variables**
   
   Create a `.env` file in the `frontend` directory with:
   ```
   VITE_API_BASE_URL=http://localhost:8000
   VITE_FIREBASE_API_KEY=your_firebase_api_key
   VITE_FIREBASE_AUTH_DOMAIN=your_firebase_auth_domain
   VITE_FIREBASE_PROJECT_ID=your_firebase_project_id
   VITE_FIREBASE_STORAGE_BUCKET=your_firebase_storage_bucket
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_firebase_messaging_sender_id
   VITE_FIREBASE_APP_ID=your_firebase_app_id
   ```

3. **Start Development Server**
   ```bash
   npm run dev
   ```

   The app will be available at `http://localhost:5173`

4. **Make sure Backend is Running**
   
   The backend should be running on `http://localhost:8000` (as specified in your `.env`)

## Project Structure

```
frontend/
├── src/
│   ├── components/      # Reusable components (Navbar, ProtectedRoute)
│   ├── config/          # Firebase configuration
│   ├── context/         # Auth context for global state
│   ├── pages/           # All page components
│   │   ├── SuperAdmin/  # SuperAdmin dashboard
│   │   └── Family/      # Family management pages
│   ├── services/        # API service layer
│   ├── App.jsx          # Main app component with routing
│   └── main.jsx         # Entry point
├── index.html
├── package.json
└── vite.config.js
```

## Features

- ✅ Google Authentication via Firebase
- ✅ Role-based routing (SuperAdmin, Admin, Viewer)
- ✅ Family creation and joining
- ✅ Member management
- ✅ Family tree visualization
- ✅ Join request management
- ✅ Subscription management
- ✅ Responsive design with Tailwind CSS

## API Integration

The frontend automatically adds user email to API requests via axios interceptors. Make sure your backend endpoints match the expected structure:

- `/auth/google` - Google login
- `/family/create` - Create family
- `/family/join` - Join family
- `/family/members` - Member management
- `/family/tree` - Family tree data
- `/family/requests/pending` - Pending join requests
- `/superadmin/dashboard` - SuperAdmin stats
- `/superadmin/families` - Family list

## Build for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

## Notes

- The app uses React Router for navigation
- Authentication state is managed via React Context
- All API calls include authentication tokens automatically
- User email is automatically included in API requests for backend authorization

