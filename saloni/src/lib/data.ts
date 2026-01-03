export type FlightStatus = "On Time" | "Delayed" | "Cancelled";

export interface Flight {
  id: string;
  flightNumber: string;
  origin: string;
  destination: string;
  time: string;
  status: FlightStatus;
  gate: string;
  totalSeats: number;
  availableSeats: number;
  alternateFlights?: string[]; // Array of alternate flight IDs if cancelled
}
