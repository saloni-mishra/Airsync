/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState, useEffect } from "react";
import type { ReactNode } from "react";
import type { Flight, FlightStatus } from "../lib/data";
import { db, isFirebaseInitialized } from "../lib/firebase";
import { useAuth } from "./AuthContext";
import {
  collection,
  onSnapshot,
  doc,
  updateDoc,
  writeBatch,
  addDoc,
  query,
  orderBy,
  getDocs,
  serverTimestamp,
  where,
} from "firebase/firestore";
import { toast } from "sonner";

interface FlightContextType {
  flights: Flight[];
  updateFlightStatus: (id: string, status: FlightStatus) => Promise<void>;
  triggerCrisisMode: () => Promise<void>;
  resetSystem: () => Promise<void>;
  rebookPassenger: (flightId: string) => Promise<boolean>;
  bookFlight: (flightId: string) => Promise<boolean>;
  cancelBooking: (flightId: string) => Promise<boolean>;
  addFlight: (flight: Omit<Flight, "id">) => Promise<void>;
  deleteFlight: (id: string) => Promise<void>;
  updateFlight: (
    id: string,
    flight: Partial<Omit<Flight, "id">>
  ) => Promise<void>;
  rebookedCount: number;
  userBookings: string[];
  loading: boolean;
}

const FlightContext = createContext<FlightContextType | undefined>(undefined);

export const FlightProvider = ({ children }: { children: ReactNode }) => {
  const [flights, setFlights] = useState<Flight[]>([]);
  const [rebookedCount, setRebookedCount] = useState(0);
  const [userBookings, setUserBookings] = useState<string[]>([]);
  const [loading, setLoading] = useState(isFirebaseInitialized);
  const { user } = useAuth();

  // Initialize Firestore collection if empty
  const initializeFlightsCollection = async () => {
    if (!isFirebaseInitialized) return;
    try {
      const flightsRef = collection(db, "flights");
      const snapshot = await getDocs(flightsRef);

      // If collection is empty, skip initialization
      if (snapshot.empty) {
        console.log(
          "📦 Flights collection is empty. Please add flights via the dashboard."
        );
      }
    } catch (error) {
      console.error("⚠️ Error initializing flights collection:", error);
    }
  };

  // Real-time sync with Firestore
  useEffect(() => {
    if (!isFirebaseInitialized) return;

    // Initialize collection first, then set up listener
    initializeFlightsCollection().then(() => {
      const q = query(collection(db, "flights"), orderBy("time"));
      const unsubscribeFlights = onSnapshot(
        q,
        (snapshot) => {
          const flightData: Flight[] = snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
          })) as Flight[];

          setFlights(flightData);
          setLoading(false);
        },
        (error) => {
          console.error("Error fetching flights:", error);
          // No fallback to static data - requires Firebase
          setLoading(false);
        }
      );

      // Listen for rebookings count
      const rebookingsQuery = query(collection(db, "rebookings"));
      const unsubscribeRebookings = onSnapshot(rebookingsQuery, (snapshot) => {
        setRebookedCount(snapshot.size);
      });

      return () => {
        unsubscribeFlights();
        unsubscribeRebookings();
      };
    });
  }, []);

  // Listen for user bookings
  useEffect(() => {
    if (!isFirebaseInitialized || !user) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setUserBookings([]);
      return;
    }

    const q = query(
      collection(db, "bookings"),
      where("userId", "==", user.uid)
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const bookings = snapshot.docs.map((doc) => doc.data().flightId);
      setUserBookings(bookings);
    });

    return () => unsubscribe();
  }, [user]);

  const updateFlightStatus = async (id: string, status: FlightStatus) => {
    if (isFirebaseInitialized) {
      try {
        const flightRef = doc(db, "flights", id);
        await updateDoc(flightRef, { status });
        return;
      } catch (e) {
        console.error("Error updating flight:", e);
      }
    }

    // Fallback for local demo without firebase
    setFlights((prev) => prev.map((f) => (f.id === id ? { ...f, status } : f)));
  };

  const triggerCrisisMode = async () => {
    if (isFirebaseInitialized) {
      try {
        const batch = writeBatch(db);
        flights.forEach((f) => {
          const ref = doc(db, "flights", f.id);
          if (
            f.id === "1" ||
            f.id === "4" ||
            f.id === "5" ||
            Math.random() > 0.5
          ) {
            batch.update(ref, { status: "Cancelled" });
          } else {
            batch.update(ref, { status: "Delayed" });
          }
        });
        await batch.commit();
        return;
      } catch (e) {
        console.error("Error triggering crisis:", e);
      }
    }

    // Fallback
    setFlights((prev) =>
      prev.map((f) => {
        if (f.id === "1" || f.id === "4" || f.id === "5") {
          return { ...f, status: "Cancelled" };
        }
        return { ...f, status: "Delayed" };
      })
    );
  };

  const resetSystem = async () => {
    if (isFirebaseInitialized) {
      try {
        // Delete all existing flights
        const batch = writeBatch(db);
        flights.forEach((f) => {
          batch.delete(doc(db, "flights", f.id));
        });
        await batch.commit();

        console.log("✅ All flights have been deleted");
        setRebookedCount(0);
        return;
      } catch (e) {
        console.error("Error resetting system:", e);
      }
    }

    // If Firebase is not initialized, we can't reset
    console.error("Cannot reset system - Firebase is not initialized");
  };

  const rebookPassenger = async (flightId: string): Promise<boolean> => {
    if (!isFirebaseInitialized) {
      console.error("Firebase is not initialized");
      return false;
    }

    if (!user) {
      toast.error("You must be logged in to rebook.");
      return false;
    }

    try {
      // Check if already rebooked for this flight
      const q = query(
        collection(db, "rebookings"),
        where("flightId", "==", flightId),
        where("userId", "==", user.uid)
      );
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        toast.error("You have already rebooked for this flight.");
        return false;
      }

      await addDoc(collection(db, "rebookings"), {
        flightId,
        userId: user.uid,
        userEmail: user.email,
        timestamp: serverTimestamp(),
        status: "confirmed",
      });

      toast.success("Rebooking confirmed successfully!");
      return true;
    } catch (error) {
      console.error("Error rebooking passenger:", error);
      toast.error("Failed to rebook passenger.");
      return false;
    }
  };

  const bookFlight = async (flightId: string): Promise<boolean> => {
    if (!isFirebaseInitialized) {
      setUserBookings((prev) => [...prev, flightId]);
      setFlights((prev) =>
        prev.map((f) =>
          f.id === flightId
            ? { ...f, availableSeats: Math.max(0, f.availableSeats - 1) }
            : f
        )
      );
      toast.success("Flight booked successfully (Local Mode)");
      return true;
    }

    if (!user) {
      toast.error("You must be logged in to book a flight.");
      return false;
    }

    try {
      // Check if already booked
      if (userBookings.includes(flightId)) {
        toast.error("You have already booked this flight.");
        return false;
      }

      const flightRef = doc(db, "flights", flightId);
      // We should use a transaction here to ensure seat availability
      // For simplicity, we'll just check and update
      // In a real app, use runTransaction

      await addDoc(collection(db, "bookings"), {
        flightId,
        userId: user.uid,
        userEmail: user.email,
        timestamp: serverTimestamp(),
        status: "confirmed",
      });

      // Decrement available seats
      // Note: This is optimistic and not race-condition safe without transaction
      // But sufficient for this demo
      const flight = flights.find((f) => f.id === flightId);
      if (flight && flight.availableSeats > 0) {
        await updateDoc(flightRef, {
          availableSeats: flight.availableSeats - 1,
        });
      }

      toast.success("Flight booked successfully!");
      return true;
    } catch (error) {
      console.error("Error booking flight:", error);
      toast.error("Failed to book flight.");
      return false;
    }
  };

  const cancelBooking = async (flightId: string): Promise<boolean> => {
    if (!isFirebaseInitialized) {
      setUserBookings((prev) => prev.filter((id) => id !== flightId));
      setFlights((prev) =>
        prev.map((f) =>
          f.id === flightId ? { ...f, availableSeats: f.availableSeats + 1 } : f
        )
      );
      toast.success("Booking cancelled successfully (Local Mode)");
      return true;
    }

    if (!user) {
      toast.error("You must be logged in to cancel a booking.");
      return false;
    }

    try {
      // Find the booking
      const q = query(
        collection(db, "bookings"),
        where("flightId", "==", flightId),
        where("userId", "==", user.uid)
      );
      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        toast.error("Booking not found.");
        return false;
      }

      // Delete the booking(s) - theoretically should be one
      const batch = writeBatch(db);
      querySnapshot.docs.forEach((doc) => {
        batch.delete(doc.ref);
      });

      // Increment available seats
      const flightRef = doc(db, "flights", flightId);
      const flight = flights.find((f) => f.id === flightId);
      if (flight) {
        batch.update(flightRef, {
          availableSeats: flight.availableSeats + 1,
        });
      }

      await batch.commit();

      toast.success("Booking cancelled successfully!");
      return true;
    } catch (error) {
      console.error("Error cancelling booking:", error);
      toast.error("Failed to cancel booking.");
      return false;
    }
  };

  const addFlight = async (flight: Omit<Flight, "id">) => {
    if (!isFirebaseInitialized) {
      console.error("Firebase is not initialized - cannot add flights");
      return;
    }

    try {
      // Add to Firebase
      const docRef = await addDoc(collection(db, "flights"), flight);
      // The onSnapshot listener will automatically sync this new flight
      console.log("Flight added successfully to Firebase:", docRef.id);
    } catch (e) {
      console.error("Error adding flight to Firebase:", e);
      throw e;
    }
  };

  const deleteFlight = async (id: string) => {
    if (!isFirebaseInitialized) {
      console.error("Firebase is not initialized - cannot delete flights");
      return;
    }

    try {
      const flightRef = doc(db, "flights", id);
      await updateDoc(flightRef, { status: "Cancelled" });
      toast.success("Flight cancelled successfully");
    } catch (e) {
      console.error("Error deleting flight:", e);
      toast.error("Failed to cancel flight");
      throw e;
    }
  };

  const updateFlight = async (
    id: string,
    flight: Partial<Omit<Flight, "id">>
  ) => {
    if (!isFirebaseInitialized) {
      console.error("Firebase is not initialized - cannot update flights");
      return;
    }

    try {
      const flightRef = doc(db, "flights", id);
      await updateDoc(flightRef, flight);
      toast.success("Flight updated successfully");
    } catch (e) {
      console.error("Error updating flight:", e);
      toast.error("Failed to update flight");
      throw e;
    }
  };

  return (
    <FlightContext.Provider
      value={{
        flights,
        updateFlightStatus,
        triggerCrisisMode,
        resetSystem,
        rebookPassenger,
        bookFlight,
        cancelBooking,
        addFlight,
        deleteFlight,
        updateFlight,
        rebookedCount,
        userBookings,
        loading,
      }}
    >
      {children}
    </FlightContext.Provider>
  );
};

export const useFlights = () => {
  const context = useContext(FlightContext);
  if (!context) {
    throw new Error("useFlights must be used within a FlightProvider");
  }
  return context;
};
