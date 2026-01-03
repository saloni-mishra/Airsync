# AirSync – Airline Crisis Management System

## Hackathon Build Guide

### 1. Project Overview

**AirSync** is a dual-interface application designed to handle airline disruptions efficiently. It consists of:

1.  **Passenger App**: For travelers to check status and rebook instantly.
2.  **Operations Dashboard**: For airline staff to manage flights and handle crises.

### 2. Tech Stack

- **Frontend**: React + TypeScript + Vite (Fast, modern, type-safe).
- **UI Library**: Tailwind CSS + shadcn/ui (Professional look with minimal effort).
- **State Management**: React Context API (Simple, no external backend needed for demo).
- **Icons**: Lucide React.

### 3. Key Features & How to Demo

#### A. Passenger App (The "User" View)

- **Scenario**: A passenger arrives at the airport and wants to check their flight.
- **Demo Step 1**: Open the "Passenger App" tab.
- **Demo Step 2**: Enter flight number `AS101` (On Time) -> Show green status.
- **Demo Step 3**: Enter flight number `AS103` (Delayed) -> Show yellow status.
- **Demo Step 4**: (After triggering crisis) Enter `AS101` again -> Show **Cancelled** status with a red alert.
- **Demo Step 5**: Click "Rebook Now" -> Show success message and new flight details.

#### B. Operations Dashboard (The "Admin" View)

- **Scenario**: The airline control center monitoring live traffic.
- **Demo Step 1**: Open "Admin Dashboard". Show the live table of flights.
- **Demo Step 2**: Manually delay a flight by clicking the "Delay" button.
- **Demo Step 3**: **THE WOW MOMENT**: Click the large red **"INITIATE CRISIS MODE"** button.
  - Explain: "This simulates a major weather event cancelling multiple flights instantly."
  - Observe: Stats update immediately, multiple flights turn red.
- **Demo Step 4**: Switch back to Passenger App to show the real-time update for the passenger.

### 4. Code Structure

- `src/context/FlightContext.tsx`: The "Brain" of the app. Holds the flight data and logic for the Crisis Mode.
- `src/components/PassengerView.tsx`: The mobile-friendly passenger interface.
- `src/components/AdminDashboard.tsx`: The complex-looking admin panel.
- `src/lib/data.ts`: Contains the mock flight data.

### 5. Next Steps for the Hackathon

1.  **Customize**: Add your team name and logo.
2.  **Expand**: Add a "Weather Map" (just an image) to the dashboard for extra visual flair.
3.  **Notifications**: Add a "toast" notification when rebooking happens.
4.  **Deploy**: Use Vercel or Netlify for a live link to share with judges.

Good luck! Build fast, demo clearly.
