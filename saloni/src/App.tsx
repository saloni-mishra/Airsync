import { FlightProvider } from "./context/FlightContext";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { PassengerView } from "./components/PassengerView";
import { AdminDashboard } from "./components/AdminDashboard";
import { Login } from "./components/Login";
import { PassengerLogin } from "./components/PassengerLogin";
import { PassengerSignup } from "./components/PassengerSignup";
import { AdminLogin } from "./components/AdminLogin";
import { Button } from "./components/ui/button";
import { ThemeProvider } from "./components/theme/themeProvider";
import { ModeToggle } from "./components/theme/mode-toggle";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  Navigate,
  useLocation,
} from "react-router-dom";

function NavBar() {
  const { user, logout, isAdmin } = useAuth();
  const location = useLocation();

  // Hide navbar on login-related routes
  if (
    location.pathname === "/login" ||
    location.pathname === "/passenger/login" ||
    location.pathname === "/passenger/signup" ||
    location.pathname === "/admin/login"
  ) {
    return null;
  }

  return (
    <nav className="glass px-6 py-3 flex justify-between items-center sticky top-0 z-50 transition-all duration-300">
      <div className="flex items-center gap-4">
        <Link
          to="/"
          className="font-bold text-xl tracking-tight flex items-center gap-2 hover:opacity-80 transition-opacity"
        >
          <span className="text-primary animate-pulse">✈️</span> AirSync
        </Link>
        <div className="hidden md:flex space-x-1 bg-muted/50 p-1 rounded-lg">
          {user && !isAdmin && (
            <Link to="/passenger">
              <Button
                variant={
                  location.pathname === "/passenger" ? "secondary" : "ghost"
                }
                size="sm"
                className="text-sm"
              >
                Passenger App
              </Button>
            </Link>
          )}
          {isAdmin && (
            <Link to="/admin">
              <Button
                variant={location.pathname === "/admin" ? "secondary" : "ghost"}
                size="sm"
                className="text-sm"
              >
                Admin Dashboard
              </Button>
            </Link>
          )}
        </div>

        {location.pathname.startsWith("/passenger") && (
          <div className="hidden md:flex items-center gap-2 ml-4">
            <Link to="/passenger/home">
              <Button
                variant={
                  location.pathname === "/passenger/home"
                    ? "secondary"
                    : "ghost"
                }
                size="sm"
              >
                Home
              </Button>
            </Link>
            <Link to="/passenger/search">
              <Button
                variant={
                  location.pathname === "/passenger/search"
                    ? "secondary"
                    : "ghost"
                }
                size="sm"
              >
                Search
              </Button>
            </Link>
            <Link to="/passenger/bookings">
              <Button
                variant={
                  location.pathname === "/passenger/bookings"
                    ? "secondary"
                    : "ghost"
                }
                size="sm"
              >
                Bookings
              </Button>
            </Link>
            <Link to="/passenger/flights">
              <Button
                variant={
                  location.pathname === "/passenger/flights"
                    ? "secondary"
                    : "ghost"
                }
                size="sm"
              >
                Flights
              </Button>
            </Link>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2">
        {user ? (
          <>
            <span className="text-sm text-muted-foreground">{user.email}</span>
            <Button variant="ghost" size="sm" onClick={logout}>
              Logout
            </Button>
          </>
        ) : (
          <Link to="/login">
            <Button size="sm">Login</Button>
          </Link>
        )}
        <ModeToggle />
      </div>
    </nav>
  );
}

function ProtectedRoute({
  children,
  adminOnly = false,
}: {
  children: React.ReactNode;
  adminOnly?: boolean;
}) {
  const { user, loading, isAdmin } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  if (adminOnly && !isAdmin) {
    return <Navigate to="/passenger" />;
  }

  return <>{children}</>;
}

function App() {
  return (
    <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
      <AuthProvider>
        <FlightProvider>
          <BrowserRouter>
            <div className="min-h-screen font-sans antialiased transition-colors duration-300">
              <NavBar />
              <main className="container mx-auto py-8 px-4">
                <Routes>
                  {/* Landing/Main Login */}
                  <Route path="/" element={<Navigate to="/login" />} />
                  <Route path="/login" element={<Login />} />

                  {/* Passenger Routes */}
                  <Route path="/passenger/login" element={<PassengerLogin />} />
                  <Route
                    path="/passenger/signup"
                    element={<PassengerSignup />}
                  />
                  <Route
                    path="/passenger"
                    element={<Navigate to="/passenger/home" />}
                  />
                  <Route
                    path="/passenger/home"
                    element={
                      <ProtectedRoute>
                        <PassengerView view="home" />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/passenger/search"
                    element={
                      <ProtectedRoute>
                        <PassengerView view="search" />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/passenger/bookings"
                    element={
                      <ProtectedRoute>
                        <PassengerView view="bookings" />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/passenger/flights"
                    element={
                      <ProtectedRoute>
                        <PassengerView view="flights" />
                      </ProtectedRoute>
                    }
                  />

                  {/* Admin Routes */}
                  <Route path="/admin/login" element={<AdminLogin />} />
                  <Route
                    path="/admin"
                    element={
                      <ProtectedRoute adminOnly>
                        <AdminDashboard />
                      </ProtectedRoute>
                    }
                  />

                  {/* Fallback */}
                  <Route path="*" element={<Navigate to="/login" />} />
                </Routes>
              </main>
            </div>
          </BrowserRouter>
        </FlightProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
