# AirSync - Flight Management System

## 📋 Project Overview

**AirSync** is a full-stack flight management system built with modern web technologies. It provides a comprehensive platform for passengers to search, book, and manage flights, while administrators can manage flight operations through a dedicated dashboard. The application features real-time chat capabilities powered by AI and supports multiple user roles with secure authentication.

---

## 🏗️ Architecture

The project is organized as a **monorepo** with two main components:

### **Frontend (Saloni)**
- React + TypeScript + Vite application
- Modern UI components using Radix UI and Tailwind CSS
- Real-time state management with context API
- Firebase authentication integration
- Responsive design with light/dark theme support

### **Backend**
- Express.js REST API server
- Built with Bun runtime for enhanced performance
- AI-powered chat functionality using Google Gemini API
- CORS-enabled for secure cross-origin requests

---

## 🛠️ Tech Stack

### **Frontend (Saloni)**
| Category | Technology |
|----------|-----------|
| **Framework** | React 18 + TypeScript |
| **Build Tool** | Vite |
| **Styling** | Tailwind CSS |
| **UI Components** | Radix UI, shadcn/ui |
| **State Management** | React Context API |
| **Authentication** | Firebase |
| **Routing** | React Router DOM |
| **Forms** | React Hook Form, Zod |
| **AI Integration** | Vercel AI SDK with Google Gemini |
| **Icons** | Lucide React |
| **Animations** | Embla Carousel, CSS Transitions |
| **Date Handling** | date-fns |

### **Backend**
| Category | Technology |
|----------|-----------|
| **Runtime** | Bun |
| **Framework** | Express.js |
| **Language** | TypeScript |
| **Validation** | Zod |
| **AI Integration** | Vercel AI SDK (@ai-sdk/google) |
| **CORS** | cors middleware |
| **API Mode** | Module (ES6 imports) |

### **Database & External Services**
- **Authentication**: Firebase
- **AI Services**: Google Gemini 2.5 Flash
- **Real-time Communication**: Firebase (optional)

---

## 📦 Key Dependencies

### Frontend Core
```json
{
  "react": "^18.x",
  "react-router-dom": "^6.x",
  "typescript": "^5.x",
  "@hookform/resolvers": "^5.2.2",
  "zod": "^4.3.4",
  "clsx": "^2.1.1"
}
```

### UI & Styling
```json
{
  "@radix-ui/*": "^1.x",
  "tailwindcss": "^4.x",
  "@tailwindcss/vite": "^4.1.18",
  "lucide-react": "^0.562.0"
}
```

### AI & Communication
```json
{
  "ai": "^6.0.5",
  "@ai-sdk/google": "^3.0.2"
}
```

---

## 🗺️ Application Routes

### **Public Routes**
| Route | Component | Description |
|-------|-----------|-------------|
| `/` | Redirect | Redirects to login |
| `/login` | `Login` | Initial login/role selection page |
| `/passenger/login` | `PassengerLogin` | Passenger login form |
| `/passenger/signup` | `PassengerSignup` | Passenger registration form |
| `/admin/login` | `AdminLogin` | Admin login form |

### **Protected Passenger Routes**
| Route | Component | View | Description |
|-------|-----------|------|-------------|
| `/passenger` | Redirect | - | Redirects to home |
| `/passenger/home` | `PassengerView` | `home` | Passenger dashboard & welcome |
| `/passenger/search` | `PassengerView` | `search` | Flight search & filtering |
| `/passenger/bookings` | `PassengerView` | `bookings` | View user's flight bookings |
| `/passenger/flights` | `PassengerView` | `flights` | Browse available flights |

### **Protected Admin Routes**
| Route | Component | Description |
|-------|-----------|-------------|
| `/admin` | `AdminDashboard` | Admin control panel |
| `/admin/login` | `AdminLogin` | Admin authentication |

### **Fallback**
| Route | Behavior |
|-------|----------|
| `/*` | Redirects to login |

---

## 🔌 Backend API Routes

### **Chat Endpoint**
```typescript
POST /chat
```

**Request Body:**
```json
{
  "message": "string (required)",
  "systemPrompt": "string (optional)"
}
```

**Response (Success - 200):**
```json
{
  "success": true,
  "text": "AI-generated response"
}
```

**Response (Validation Error - 400):**
```json
{
  "success": false,
  "errors": [/* Zod validation errors */]
}
```

**Response (Server Error - 500):**
```json
{
  "success": false,
  "message": "Internal Server Error"
}
```

**Features:**
- Powered by Google Gemini 2.5 Flash
- Validates input using Zod schema
- Custom system prompts support
- Comprehensive error handling

---

## 🧩 Project Structure

```
airproject/
├── backend/
│   ├── index.ts                 # Express server with chat API
│   ├── package.json            # Backend dependencies
│   ├── tsconfig.json           # TypeScript config
│   └── README.md
│
└── saloni/                       # Frontend React app
    ├── src/
    │   ├── App.tsx             # Main routing & layout
    │   ├── main.tsx            # Entry point
    │   ├── components/
    │   │   ├── AdminDashboard.tsx
    │   │   ├── AdminLogin.tsx
    │   │   ├── Login.tsx
    │   │   ├── PassengerChat.tsx
    │   │   ├── PassengerLogin.tsx
    │   │   ├── PassengerSignup.tsx
    │   │   ├── PassengerView.tsx
    │   │   ├── FirebaseSetupGuide.tsx
    │   │   ├── theme/
    │   │   │   ├── mode-toggle.tsx
    │   │   │   └── themeProvider.tsx
    │   │   └── ui/              # 50+ Radix UI components
    │   ├── context/
    │   │   ├── AuthContext.tsx  # Authentication state
    │   │   └── FlightContext.tsx # Flight data state
    │   ├── hooks/
    │   │   └── use-mobile.ts
    │   ├── lib/
    │   │   ├── firebase.ts      # Firebase config
    │   │   ├── data.ts          # Mock data
    │   │   └── utils.ts         # Utilities
    │   ├── assets/
    │   ├── index.css
    │   └── components.json
    ├── public/
    ├── vite.config.ts
    ├── tsconfig.json
    ├── package.json
    └── README.md
```

---

## 🔐 Authentication Flow

### **Passenger Flow**
1. User visits `/login` or `/passenger/login`
2. Creates account via Firebase or logs in
3. Redirected to `/passenger/home` (protected route)
4. Can navigate through: Home → Search → Bookings → Flights

### **Admin Flow**
1. User visits `/admin/login`
2. Authenticates with admin credentials via Firebase
3. Granted access to `/admin` dashboard
4. Full control over flight management operations

### **Protection**
- Routes require valid Firebase authentication
- Admin routes require `isAdmin` flag
- Automatic redirect to login if not authenticated
- Loading state during auth verification

---

## ⚙️ How It Works

### **Frontend Workflow**
1. **User lands on `/login`** - Presented with role selection
2. **Authentication** - Firebase handles user sign-up/login
3. **Context Providers** - `AuthProvider` & `FlightProvider` manage state globally
4. **Route Protection** - `ProtectedRoute` wrapper checks auth & role
5. **Component Rendering** - Appropriate component loaded based on user role & location
6. **Navigation** - NavBar shows contextual links based on current route
7. **Theme Support** - Dark/Light mode toggle persisted to localStorage

### **Backend Workflow**
1. **Server Initialization** - Express app starts on PORT (default: 5000)
2. **Middleware** - CORS & JSON body parsing enabled
3. **Chat Request** - POST request to `/chat` endpoint
4. **Validation** - Zod validates message and optional systemPrompt
5. **AI Processing** - Google Gemini 2.5 Flash generates response
6. **Response** - JSON response sent back to client

### **Data Flow**
```
User Action → React Component 
  → Context/State Update 
  → API Call (if needed) 
  → Backend Processing (AI) 
  → Response Handling 
  → UI Update
```

---

## 🚀 Getting Started

### **Frontend Setup**
```bash
cd saloni
npm install
npm run dev      # Start dev server (http://localhost:5173)
npm run build    # Build for production
npm run lint     # Run ESLint
```

### **Backend Setup**
```bash
cd backend
bun install
bun run dev      # Start server with watch mode (http://localhost:5000)
```

### **Environment Variables**
- Firebase configuration in `saloni/lib/firebase.ts`
- Backend runs on `http://localhost:5000` by default
- Frontend expects backend at configurable URL

---

## 🎨 UI Component Library

The project includes 50+ pre-built Radix UI components:
- Form elements (input, checkbox, radio, toggle)
- Layout (sidebar, card, accordion, tabs)
- Dialogs & modals (alert-dialog, dialog, dropdown-menu)
- Navigation (breadcrumb, menubar, pagination)
- Data display (table, carousel, chart)
- Feedback (toast/sonner, progress, skeleton)
- And more...

All styled consistently with Tailwind CSS and supporting dark mode.

---

## 🔄 State Management

### **Authentication Context** (`AuthContext.tsx`)
- Current user info
- Login/logout functions
- Admin role detection
- Loading state

### **Flight Context** (`FlightContext.tsx`)
- Available flights
- Passenger bookings
- Search filters
- Booking operations

---

## 📝 Key Features

✅ **Dual User Roles** - Passenger & Admin accounts  
✅ **Flight Search & Booking** - Browse and book flights  
✅ **Real-time Chat** - AI-powered assistant using Gemini  
✅ **Secure Authentication** - Firebase integration  
✅ **Responsive Design** - Works on all device sizes  
✅ **Dark/Light Theme** - User-preferred theme persistence  
✅ **Modern UI** - Radix UI components with Tailwind CSS  
✅ **Type Safety** - Full TypeScript coverage  
✅ **Input Validation** - Zod schema validation  
✅ **Error Handling** - Comprehensive error handling on backend  

---

## 📊 Development Tools

- **Vite** - Lightning-fast build tool
- **Bun** - All-in-one JavaScript runtime
- **TypeScript** - Type-safe code
- **ESLint** - Code quality checking
- **React DevTools** - Component debugging
- **Vite Plugin React** - Fast Refresh for development

---

## 🌐 Deployment Considerations

- **Frontend**: Deploy to Vercel, Netlify, or static host
- **Backend**: Deploy to Node.js host (express compatible)
- **Environment Variables**: Configure Firebase & API endpoints
- **CORS**: Whitelist production domains
- **AI API Keys**: Secure Google Cloud API credentials

---

**Last Updated**: January 2026  
**Version**: 1.0.0  
**Status**: Active Development
