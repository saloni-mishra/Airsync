import { useState } from "react";
import { useFlights } from "../context/FlightContext";
import type { Flight } from "../lib/data";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Alert, AlertDescription, AlertTitle } from "./ui/alert";
import { RadioGroup, RadioGroupItem } from "./ui/radio-group";
import { Label } from "./ui/label";
import {
  Plane,
  AlertTriangle,
  CheckCircle,
  Search,
  Info,
  ArrowRight,
  Activity,
  Luggage,
  Utensils,
  Wifi,
  MapPin,
  Calendar,
  CreditCard,
  Ticket,
  User,
} from "lucide-react";
import { PassengerChat } from "./PassengerChat";

export function PassengerView({
  view = "search",
}: {
  view?: "home" | "search" | "bookings" | "flights";
}) {
  const { flights, rebookPassenger, bookFlight, cancelBooking, userBookings } =
    useFlights();
  const [searchQuery, setSearchQuery] = useState("");
  const [searchedFlight, setSearchedFlight] = useState<string | null>(null);
  const [isRebooked, setIsRebooked] = useState(false);
  const [showClouds, setShowClouds] = useState(false);
  const [selectedAlternateFlight, setSelectedAlternateFlight] = useState<
    string | null
  >(null);
  const [rebookedFlightNumber, setRebookedFlightNumber] = useState<string>("");

  const handleSearch = () => {
    if (searchQuery.trim()) {
      setSearchedFlight(searchQuery.toUpperCase());
      setIsRebooked(false);
      setSelectedAlternateFlight(null);
      setRebookedFlightNumber("");
    }
  };

  const flight = flights.find((f) => f.flightNumber === searchedFlight);

  // Get available alternate flights based on alternateFlights array
  const getAlternateFlights = (): Flight[] => {
    if (!flight?.alternateFlights || flight.alternateFlights.length === 0) {
      return [];
    }
    return flights.filter(
      (f) =>
        flight.alternateFlights?.includes(f.id) &&
        f.status === "On Time" &&
        f.availableSeats > 0
    );
  };

  const alternateFlights = flight ? getAlternateFlights() : [];

  const handleRebook = async () => {
    if (flight && selectedAlternateFlight) {
      const success = await rebookPassenger(flight.id);
      if (success) {
        const rebookedFlight = flights.find(
          (f) => f.id === selectedAlternateFlight
        );
        setRebookedFlightNumber(rebookedFlight?.flightNumber || "");
        setIsRebooked(true);
      }
    }
  };

  const handleBookFlight = async (flightId: string) => {
    const success = await bookFlight(flightId);
    if (success) {
      setShowClouds(true);
      setTimeout(() => setShowClouds(false), 4000);
    }
  };

  const handleCancelFlight = async (flightId: string) => {
    if (window.confirm("Are you sure you want to cancel this booking?")) {
      await cancelBooking(flightId);
    }
  };

  return (
    <div className="min-h-[80vh] w-full flex flex-col items-center p-4 md:p-8 animate-fade-in">
      {/* Cloud Animation Overlay */}
      {showClouds && (
        <div className="cloud-container">
          <div className="cloud cloud-1"></div>
          <div className="cloud cloud-2"></div>
          <div className="cloud cloud-3"></div>
        </div>
      )}

      {/* Background Elements */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-primary/5 rounded-full blur-[120px]" />
      </div>

      <div className="w-full flex flex-col items-center">
        {view === "home" && (
          <div className="w-full max-w-5xl flex flex-col items-center space-y-16 animate-fade-in">
            {/* Hero Section */}
            <div className="text-center space-y-8 animate-fade-up w-full">
              <div className="relative inline-block">
                <div className="absolute inset-0 bg-primary/20 blur-2xl rounded-full animate-pulse" />
                <div className="relative inline-flex items-center justify-center p-6 glass rounded-3xl shadow-2xl mb-4 transition-transform hover:scale-110 duration-500 animate-float border border-white/10">
                  <Plane className="h-16 w-16 text-primary drop-shadow-lg" />
                </div>
              </div>

              <div className="space-y-4">
                <h1 className="text-6xl lg:text-8xl font-black tracking-tighter text-foreground">
                  Travel <br />
                  <span className="text-gradient">Reimagined</span>
                </h1>
                <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed font-light">
                  Experience the future of flight management with AirSync.
                </p>
              </div>

              {/* Quick Actions */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full max-w-4xl mx-auto mt-8">
                {[
                  {
                    icon: Ticket,
                    title: "Check-in",
                    desc: "Get your boarding pass",
                  },
                  { icon: Luggage, title: "Baggage", desc: "Track your bags" },
                  { icon: Utensils, title: "Dining", desc: "Pre-order meals" },
                  {
                    icon: Wifi,
                    title: "Wi-Fi",
                    desc: "In-flight connectivity",
                  },
                ].map((action, i) => (
                  <button
                    key={i}
                    className="flex flex-col items-center p-6 rounded-2xl glass-card border border-white/5 hover:border-primary/20 hover:bg-primary/5 transition-all duration-300 hover:-translate-y-1 group text-center"
                  >
                    <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary text-primary group-hover:text-primary-foreground transition-all duration-300 shadow-sm group-hover:shadow-primary/25 group-hover:shadow-lg">
                      <action.icon className="h-6 w-6" />
                    </div>
                    <h3 className="font-bold text-base mb-1">{action.title}</h3>
                    <p className="text-xs text-muted-foreground">
                      {action.desc}
                    </p>
                  </button>
                ))}
              </div>

              {/* Feature Highlights */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-5xl mx-auto">
                {[
                  {
                    icon: Activity,
                    title: "Real-time Tracking",
                    desc: "Precision flight monitoring with live map updates.",
                    color: "bg-blue-500/10 text-blue-600",
                  },
                  {
                    icon: AlertTriangle,
                    title: "Smart Disruption",
                    desc: "Instant rebooking options when things go wrong.",
                    color: "bg-orange-500/10 text-orange-600",
                  },
                  {
                    icon: User,
                    title: "Personalized Travel",
                    desc: "Tailored recommendations for your journey.",
                    color: "bg-purple-500/10 text-purple-600",
                  },
                ].map((feature, i) => (
                  <div
                    key={i}
                    className="p-6 rounded-3xl glass-card border border-white/5 hover:border-primary/20 transition-all duration-300 hover:shadow-xl group relative overflow-hidden"
                  >
                    <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
                      <feature.icon className="h-24 w-24" />
                    </div>
                    <div
                      className={`h-12 w-12 rounded-2xl ${feature.color} flex items-center justify-center mb-4`}
                    >
                      <feature.icon className="h-6 w-6" />
                    </div>
                    <h3 className="font-bold text-xl mb-2">{feature.title}</h3>
                    <p className="text-muted-foreground leading-relaxed">
                      {feature.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Trending Destinations */}
            <div className="w-full max-w-5xl space-y-6 animate-fade-up delay-300 pt-8">
              <div className="flex items-center justify-between px-2">
                <h3 className="text-2xl font-bold flex items-center gap-2">
                  <MapPin className="h-6 w-6 text-primary" />
                  Trending Destinations
                </h3>
                <Button variant="outline" className="rounded-full">
                  Explore All
                </Button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  {
                    city: "Paris",
                    country: "France",
                    price: "$450",
                    image:
                      "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?q=80&w=2073&auto=format&fit=crop",
                  },
                  {
                    city: "Tokyo",
                    country: "Japan",
                    price: "$890",
                    image:
                      "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?q=80&w=1988&auto=format&fit=crop",
                  },
                  {
                    city: "New York",
                    country: "USA",
                    price: "$320",
                    image:
                      "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?q=80&w=2070&auto=format&fit=crop",
                  },
                ].map((dest, i) => (
                  <div
                    key={i}
                    className="group relative h-64 rounded-3xl overflow-hidden cursor-pointer shadow-lg hover:shadow-2xl transition-all duration-500 hover:-translate-y-2"
                  >
                    <img
                      src={dest.image}
                      alt={dest.city}
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-80 transition-opacity duration-500 group-hover:opacity-70" />
                    <div className="absolute bottom-0 left-0 p-6 text-white w-full">
                      <div className="flex justify-between items-end">
                        <div>
                          <p className="text-sm font-medium opacity-90 mb-1">
                            {dest.country}
                          </p>
                          <h4 className="text-3xl font-bold">{dest.city}</h4>
                        </div>
                        <div className="bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-sm font-bold border border-white/10">
                          {dest.price}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Newsletter Section */}
            <div className="w-full max-w-4xl mx-auto mt-16 mb-8 p-8 rounded-3xl bg-primary/5 border border-primary/10 text-center space-y-6 animate-fade-up delay-500">
              <div className="inline-flex items-center justify-center p-3 bg-primary/10 rounded-full mb-2">
                <Calendar className="h-6 w-6 text-primary" />
              </div>
              <h2 className="text-3xl font-bold">Stay Updated</h2>
              <p className="text-muted-foreground max-w-lg mx-auto">
                Subscribe to our newsletter for exclusive travel deals, flight
                updates, and destination guides.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
                <Input
                  placeholder="Enter your email"
                  className="bg-background/50 border-primary/20 h-12"
                />
                <Button className="h-12 px-8 font-semibold">Subscribe</Button>
              </div>
            </div>
          </div>
        )}

        {view === "search" && (
          <div className="w-full max-w-2xl space-y-8 animate-fade-in">
            <Card className="w-full border-0 glass-card overflow-hidden shadow-2xl ring-1 ring-white/20 relative z-10">
              <div className="absolute inset-0 bg-card/50 pointer-events-none" />
              <CardHeader className="relative text-center pb-2 pt-8">
                <CardTitle className="text-3xl font-bold text-foreground">
                  Track Your Flight
                </CardTitle>
                <CardDescription className="text-lg">
                  Enter your flight number to get real-time status
                </CardDescription>
              </CardHeader>
              <CardContent className="relative space-y-6 p-8">
                <div className="flex gap-3">
                  <div className="relative flex-1 group">
                    <Input
                      placeholder="e.g. AS101"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                      className="pl-6 h-16 text-xl bg-background/50 border-2 border-transparent focus:border-primary/50 focus:ring-4 focus:ring-primary/20 transition-all rounded-2xl shadow-inner group-hover:bg-background/80"
                    />
                  </div>
                  <Button
                    onClick={handleSearch}
                    size="icon"
                    className="h-16 w-16 rounded-2xl bg-primary hover:bg-primary/90 shadow-lg shadow-primary/30 transition-all hover:scale-105 active:scale-95"
                  >
                    <Search className="h-6 w-6 text-primary-foreground" />
                  </Button>
                </div>

                {flights.length === 0 && (
                  <Alert className="bg-muted/50 border-border backdrop-blur-sm">
                    <Info className="h-5 w-5 text-muted-foreground" />
                    <AlertTitle className="font-semibold text-foreground">
                      No Flights Available
                    </AlertTitle>
                    <AlertDescription className="text-muted-foreground">
                      System is currently updating. Please check back later.
                    </AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>

            {/* Live Flight Board Preview */}
            <div className="w-full space-y-4">
              <div className="flex items-center justify-between px-2">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <Activity className="h-4 w-4 text-primary animate-pulse" />
                  Live Flight Board
                </h3>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-muted-foreground hover:text-primary"
                >
                  View All <ArrowRight className="ml-1 h-4 w-4" />
                </Button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {flights.slice(0, 4).map((f) => (
                  <div
                    key={f.id}
                    className="p-4 rounded-xl glass-card border border-white/5 flex items-center justify-between hover:bg-card/60 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`h-10 w-10 rounded-full flex items-center justify-center ${
                          f.status === "Cancelled"
                            ? "bg-destructive/10 text-destructive"
                            : f.status === "Delayed"
                            ? "bg-yellow-500/10 text-yellow-600"
                            : "bg-green-500/10 text-green-600"
                        }`}
                      >
                        <Plane className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="font-bold">{f.flightNumber}</div>
                        <div className="text-xs text-muted-foreground">
                          {f.origin} → {f.destination}
                        </div>
                      </div>
                    </div>
                    <Badge
                      variant={
                        f.status === "On Time" ? "default" : "destructive"
                      }
                      className={
                        f.status === "On Time"
                          ? "bg-green-500/10 text-green-600 hover:bg-green-500/20 border-0"
                          : f.status === "Delayed"
                          ? "bg-yellow-500/10 text-yellow-600 hover:bg-yellow-500/20 border-0"
                          : "bg-destructive/10 text-destructive hover:bg-destructive/20 border-0"
                      }
                    >
                      {f.status}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>

            {/* Search Results */}
            {searchedFlight && !flight && (
              <Card className="w-full shadow-lg border-l-4 border-l-orange-500 glass-card animate-fade-up">
                <CardContent className="pt-6">
                  <div className="flex items-start gap-4">
                    <div className="p-2 bg-orange-100 dark:bg-orange-900/30 rounded-full">
                      <AlertTriangle className="h-5 w-5 text-orange-600" />
                    </div>
                    <div className="space-y-1">
                      <h3 className="font-semibold text-lg">
                        Flight Not Found
                      </h3>
                      <p className="text-muted-foreground text-sm">
                        We couldn't locate flight "{searchedFlight}".
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {flight && (
              <Card
                className={`w-full shadow-2xl border-0 overflow-hidden animate-fade-up duration-500 ${
                  flight.status === "Cancelled"
                    ? "shadow-red-500/20"
                    : flight.status === "Delayed"
                    ? "shadow-yellow-500/20"
                    : "shadow-green-500/20"
                }`}
              >
                {/* Status Header Bar */}
                <div
                  className={`h-2 w-full ${
                    flight.status === "Cancelled"
                      ? "bg-red-500"
                      : flight.status === "Delayed"
                      ? "bg-yellow-500"
                      : "bg-green-500"
                  }`}
                />

                <CardHeader className="pb-4 bg-card/50 backdrop-blur-sm">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground mb-1">
                        Flight Status
                      </p>
                      <CardTitle className="text-4xl font-black tracking-tight">
                        {flight.flightNumber}
                      </CardTitle>
                    </div>
                    <Badge
                      className={`text-sm px-4 py-1.5 rounded-full font-bold shadow-lg ${
                        flight.status === "Delayed"
                          ? "bg-yellow-500 hover:bg-yellow-600 text-white shadow-yellow-500/25"
                          : flight.status === "On Time"
                          ? "bg-green-500 hover:bg-green-600 text-white shadow-green-500/25"
                          : "bg-red-500 hover:bg-red-600 text-white shadow-red-500/25"
                      }`}
                    >
                      {flight.status}
                    </Badge>
                  </div>
                </CardHeader>

                <CardContent className="space-y-6 pt-6 bg-linear-to-b from-transparent to-muted/20">
                  {/* Route Visualization */}
                  <div className="flex items-center justify-between px-2">
                    <div className="text-center">
                      <p className="text-2xl font-bold">
                        {flight.origin.substring(0, 3).toUpperCase()}
                      </p>
                      <p className="text-xs text-muted-foreground font-medium">
                        {flight.origin}
                      </p>
                    </div>
                    <div className="flex-1 px-4 flex flex-col items-center">
                      <div className="w-full h-0.5 bg-border relative">
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-background p-1 rounded-full border">
                          <Plane className="h-4 w-4 text-muted-foreground rotate-90" />
                        </div>
                      </div>
                      <p className="text-xs font-mono text-muted-foreground mt-2">
                        {flight.time}
                      </p>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold">
                        {flight.destination.substring(0, 3).toUpperCase()}
                      </p>
                      <p className="text-xs text-muted-foreground font-medium">
                        {flight.destination}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl bg-muted/50 border border-border/50">
                      <p className="text-xs text-muted-foreground font-bold uppercase tracking-wider mb-1">
                        Gate
                      </p>
                      <p className="text-2xl font-mono font-bold">
                        {flight.gate}
                      </p>
                    </div>
                    <div className="p-4 rounded-xl bg-muted/50 border border-border/50">
                      <p className="text-xs text-muted-foreground font-bold uppercase tracking-wider mb-1">
                        Terminal
                      </p>
                      <p className="text-2xl font-mono font-bold">T1</p>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/20">
                    <div className="flex justify-between items-center mb-2">
                      <p className="text-sm font-medium text-blue-600">
                        Seat Availability
                      </p>
                      <span className="text-sm font-bold">
                        {flight.availableSeats} / {flight.totalSeats}
                      </span>
                    </div>
                    <div className="w-full h-2 bg-blue-200 dark:bg-blue-900 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-600 transition-all duration-500"
                        style={{
                          width: `${
                            (flight.availableSeats / (flight.totalSeats || 1)) *
                            100
                          }%`,
                        }}
                      />
                    </div>
                  </div>

                  {flight.status === "Cancelled" && !isRebooked && (
                    <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 space-y-4 animate-in zoom-in-95">
                      <div className="flex items-center gap-2 text-red-600 font-semibold">
                        <AlertTriangle className="h-5 w-5" />
                        <span>Flight Cancelled</span>
                      </div>

                      {alternateFlights.length > 0 ? (
                        <>
                          <p className="text-sm text-muted-foreground">
                            Please select an alternative flight from the options
                            below:
                          </p>
                          <RadioGroup
                            value={selectedAlternateFlight || ""}
                            onValueChange={setSelectedAlternateFlight}
                            className="space-y-2"
                          >
                            {alternateFlights.map((altFlight) => (
                              <div
                                key={altFlight.id}
                                className={`flex items-center space-x-3 p-3 rounded-lg border transition-all cursor-pointer ${
                                  selectedAlternateFlight === altFlight.id
                                    ? "border-blue-500 bg-blue-500/10"
                                    : "border-border/50 bg-background/50 hover:border-blue-300"
                                }`}
                                onClick={() =>
                                  setSelectedAlternateFlight(altFlight.id)
                                }
                              >
                                <RadioGroupItem
                                  value={altFlight.id}
                                  id={altFlight.id}
                                />
                                <Label
                                  htmlFor={altFlight.id}
                                  className="flex-1 cursor-pointer"
                                >
                                  <div className="flex items-center justify-between">
                                    <div>
                                      <span className="font-bold text-lg">
                                        {altFlight.flightNumber}
                                      </span>
                                      <p className="text-sm text-muted-foreground">
                                        {altFlight.origin} →{" "}
                                        {altFlight.destination}
                                      </p>
                                    </div>
                                    <div className="text-right">
                                      <p className="font-mono text-sm">
                                        {altFlight.time}
                                      </p>
                                      <Badge
                                        variant="outline"
                                        className="text-xs bg-green-500/10 text-green-600"
                                      >
                                        {altFlight.availableSeats} seats
                                      </Badge>
                                    </div>
                                  </div>
                                </Label>
                              </div>
                            ))}
                          </RadioGroup>
                        </>
                      ) : (
                        <div className="p-3 bg-background/50 rounded-lg border border-red-200/50 dark:border-red-900/30">
                          <p className="text-sm text-muted-foreground">
                            No alternative flights are currently available.
                            Please contact customer support.
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {isRebooked && (
                    <div className="p-4 rounded-xl bg-green-500/10 border border-green-500/20 space-y-3 animate-in zoom-in-95">
                      <div className="flex items-center gap-2 text-green-600 font-semibold">
                        <CheckCircle className="h-5 w-5" />
                        <span>Rebooked Successfully</span>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        You are now confirmed on flight{" "}
                        <strong>{rebookedFlightNumber}</strong>.
                      </p>
                    </div>
                  )}
                </CardContent>

                <CardFooter className="bg-muted/30 pt-6 flex flex-col gap-3">
                  {flight.status === "Cancelled" && !isRebooked ? (
                    <Button
                      className="w-full h-12 text-lg font-semibold bg-linear-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg shadow-blue-500/20 disabled:opacity-50"
                      onClick={handleRebook}
                      disabled={
                        !selectedAlternateFlight ||
                        alternateFlights.length === 0
                      }
                    >
                      {selectedAlternateFlight
                        ? `Confirm Rebooking to ${
                            flights.find(
                              (f) => f.id === selectedAlternateFlight
                            )?.flightNumber
                          }`
                        : "Select a Flight to Rebook"}
                    </Button>
                  ) : userBookings.includes(flight.id) ? (
                    <Button
                      className="w-full h-12 text-lg font-semibold"
                      variant="destructive"
                      onClick={() => handleCancelFlight(flight.id)}
                    >
                      Cancel Booking
                    </Button>
                  ) : flight.availableSeats > 0 &&
                    flight.status !== "Cancelled" ? (
                    <Button
                      className="w-full h-12 text-lg font-semibold bg-linear-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 shadow-lg shadow-green-500/20"
                      onClick={() => handleBookFlight(flight.id)}
                    >
                      Book Seat
                    </Button>
                  ) : null}

                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => {
                      setSearchedFlight(null);
                      setSearchQuery("");
                    }}
                  >
                    Search Another Flight
                  </Button>
                </CardFooter>
              </Card>
            )}
          </div>
        )}

        {view === "bookings" && (
          <div className="w-full max-w-5xl animate-fade-in">
            {userBookings.length > 0 ? (
              <div className="w-full animate-fade-up delay-300">
                <h2 className="text-3xl font-bold mb-6 text-center">
                  My Bookings
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {flights
                    .filter((f) => userBookings.includes(f.id))
                    .map((booking) => (
                      <Card
                        key={booking.id}
                        className="glass-card border-l-4 border-l-blue-500"
                      >
                        <CardHeader>
                          <div className="flex justify-between items-start">
                            <CardTitle>{booking.flightNumber}</CardTitle>
                            <Badge
                              variant={
                                booking.status === "Cancelled"
                                  ? "destructive"
                                  : "default"
                              }
                            >
                              {booking.status}
                            </Badge>
                          </div>
                          <CardDescription>
                            {booking.origin} to {booking.destination}
                          </CardDescription>
                        </CardHeader>
                        <CardContent>
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">Time:</span>
                            <span className="font-mono">{booking.time}</span>
                          </div>
                          <div className="flex justify-between text-sm mt-2">
                            <span className="text-muted-foreground">Gate:</span>
                            <span className="font-mono">{booking.gate}</span>
                          </div>

                          {booking.status !== "Cancelled" && (
                            <Button
                              size="sm"
                              variant="destructive"
                              className="w-full mt-4"
                              onClick={() => handleCancelFlight(booking.id)}
                            >
                              Cancel Booking
                            </Button>
                          )}

                          {booking.status === "Cancelled" && (
                            <div className="mt-4 p-3 bg-red-500/10 rounded-lg border border-red-500/20">
                              <p className="text-sm text-red-600 font-medium mb-2">
                                Flight Cancelled
                              </p>
                              <Button
                                size="sm"
                                variant="destructive"
                                className="w-full"
                                onClick={() => {
                                  setSearchQuery(booking.flightNumber);
                                  setSearchedFlight(booking.flightNumber);
                                  window.scrollTo({
                                    top: 0,
                                    behavior: "smooth",
                                  });
                                }}
                              >
                                Find Alternative
                              </Button>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-20">
                <div className="inline-flex items-center justify-center p-6 bg-muted rounded-full mb-4">
                  <Ticket className="h-12 w-12 text-muted-foreground" />
                </div>
                <h2 className="text-2xl font-bold mb-2">No Bookings Yet</h2>
                <p className="text-muted-foreground">
                  You haven't booked any flights yet. Go to the Search tab to
                  find your next trip!
                </p>
              </div>
            )}
          </div>
        )}

        {view === "flights" && (
          <div className="w-full max-w-6xl animate-fade-in">
            <Card className="glass-card">
              <CardHeader>
                <CardTitle>Available Flights</CardTitle>
                <CardDescription>
                  Browse and book your next destination
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="text-xs text-muted-foreground uppercase bg-muted/50">
                      <tr>
                        <th className="px-6 py-3">Flight</th>
                        <th className="px-6 py-3">Route</th>
                        <th className="px-6 py-3">Time</th>
                        <th className="px-6 py-3">Status</th>
                        <th className="px-6 py-3">Seats</th>
                        <th className="px-6 py-3">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {flights.map((f) => (
                        <tr
                          key={f.id}
                          className="border-b border-border/50 hover:bg-muted/20 transition-colors"
                        >
                          <td className="px-6 py-4 font-medium">
                            {f.flightNumber}
                          </td>
                          <td className="px-6 py-4">
                            {f.origin}{" "}
                            <ArrowRight className="inline h-3 w-3 mx-1" />{" "}
                            {f.destination}
                          </td>
                          <td className="px-6 py-4 font-mono">{f.time}</td>
                          <td className="px-6 py-4">
                            <Badge
                              variant="outline"
                              className={
                                f.status === "On Time"
                                  ? "text-green-500 border-green-500/20"
                                  : f.status === "Delayed"
                                  ? "text-yellow-500 border-yellow-500/20"
                                  : "text-red-500 border-red-500/20"
                              }
                            >
                              {f.status}
                            </Badge>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <div className="w-full max-w-20 h-2 bg-muted rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-blue-500"
                                  style={{
                                    width: `${
                                      (f.availableSeats / (f.totalSeats || 1)) *
                                      100
                                    }%`,
                                  }}
                                />
                              </div>
                              <span className="text-xs text-muted-foreground">
                                {f.availableSeats} left
                              </span>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            {userBookings.includes(f.id) ? (
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => handleCancelFlight(f.id)}
                              >
                                Cancel
                              </Button>
                            ) : f.status === "Cancelled" ? (
                              <Badge variant="destructive">Unavailable</Badge>
                            ) : f.availableSeats === 0 ? (
                              <Badge variant="outline">Full</Badge>
                            ) : (
                              <Button
                                size="sm"
                                onClick={() => handleBookFlight(f.id)}
                                className="bg-blue-600 hover:bg-blue-700 text-white"
                              >
                                Book Seat
                              </Button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
      <PassengerChat />
    </div>
  );
}
