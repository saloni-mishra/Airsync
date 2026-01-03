/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from "react";
import { useFlights } from "../context/FlightContext";
import type { Flight } from "../lib/data";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import { Checkbox } from "./ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "./ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "./ui/form";
import {
  AlertTriangle,
  RefreshCw,
  Users,
  Activity,
  Plus,
  Search,
  Filter,
  ChevronLeft,
  ChevronRight,
  MoreVertical,
  Edit,
  Trash2,
  Clock,
  CheckCircle,
  XCircle,
  Plane,
  ArrowRight,
} from "lucide-react";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";

const flightSchema = z.object({
  flightNumber: z.string().min(1, "Flight number is required"),
  origin: z.string().min(1, "Origin is required"),
  destination: z.string().min(1, "Destination is required"),
  time: z.string().min(1, "Time is required"),
  gate: z.string().min(1, "Gate is required"),
  status: z.enum(["On Time", "Delayed", "Cancelled"]),
  alternateFlights: z.array(z.string()).optional(),
  totalSeats: z.coerce.number().min(1, "Total seats must be at least 1"),
});

export function AdminDashboard() {
  const {
    flights,
    updateFlightStatus,
    resetSystem,
    rebookedCount,
    addFlight,
    deleteFlight,
    updateFlight,
  } = useFlights();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [selectedFlight, setSelectedFlight] = useState<Flight | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const form = useForm<z.infer<typeof flightSchema>>({
    resolver: zodResolver(flightSchema) as any,
    defaultValues: {
      flightNumber: "",
      origin: "",
      destination: "",
      time: "",
      gate: "",
      status: "On Time",
      alternateFlights: [],
      totalSeats: 150,
    },
  });

  const editForm = useForm<z.infer<typeof flightSchema>>({
    resolver: zodResolver(flightSchema) as any,
    defaultValues: {
      flightNumber: "",
      origin: "",
      destination: "",
      time: "",
      gate: "",
      status: "On Time",
      alternateFlights: [],
      totalSeats: 150,
    },
  });

  const cancelledCount = flights.filter((f) => f.status === "Cancelled").length;
  const delayedCount = flights.filter((f) => f.status === "Delayed").length;

  // Filter and Search Logic
  const filteredFlights = flights.filter((flight) => {
    const matchesSearch =
      flight.flightNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      flight.origin.toLowerCase().includes(searchQuery.toLowerCase()) ||
      flight.destination.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter =
      statusFilter === "All" || flight.status === statusFilter;
    return matchesSearch && matchesFilter;
  });

  // Pagination Logic
  const totalPages = Math.ceil(filteredFlights.length / itemsPerPage);
  const paginatedFlights = filteredFlights.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const onSubmit = async (values: z.infer<typeof flightSchema>) => {
    // Validation: Check for duplicate flight number
    if (flights.some((f) => f.flightNumber === values.flightNumber)) {
      form.setError("flightNumber", {
        type: "manual",
        message: "Flight number already exists",
      });
      toast.error("Duplicate flight number detected");
      return;
    }

    // Validation: Check for gate and time clash
    if (flights.some((f) => f.gate === values.gate && f.time === values.time)) {
      form.setError("gate", {
        type: "manual",
        message: "Gate is already occupied at this time",
      });
      toast.error("Gate scheduling conflict detected");
      return;
    }

    try {
      await addFlight({
        ...values,
        availableSeats: values.totalSeats,
      });
      toast.success(`Flight ${values.flightNumber} added to Firebase`);
      setIsAddOpen(false);
      form.reset();
    } catch (error) {
      toast.error("Failed to add flight. Please try again.");
      console.error(error);
    }
  };

  const onEdit = async (values: z.infer<typeof flightSchema>) => {
    if (!selectedFlight) return;

    // Validation: Check for duplicate flight number (excluding current flight)
    if (
      flights.some(
        (f) =>
          f.flightNumber === values.flightNumber && f.id !== selectedFlight.id
      )
    ) {
      editForm.setError("flightNumber", {
        type: "manual",
        message: "Flight number already exists",
      });
      toast.error("Duplicate flight number detected");
      return;
    }

    // Validation: Check for gate and time clash (excluding current flight)
    if (
      flights.some(
        (f) =>
          f.gate === values.gate &&
          f.time === values.time &&
          f.id !== selectedFlight.id
      )
    ) {
      editForm.setError("gate", {
        type: "manual",
        message: "Gate is already occupied at this time",
      });
      toast.error("Gate scheduling conflict detected");
      return;
    }

    try {
      await updateFlight(selectedFlight.id, {
        ...values,
        availableSeats: values.totalSeats,
      });
      setIsEditOpen(false);
      setSelectedFlight(null);
      editForm.reset();
    } catch (error) {
      toast.error("Failed to update flight. Please try again.");
      console.error(error);
    }
  };

  const handleEdit = (flight: Flight) => {
    setSelectedFlight(flight);
    editForm.reset({
      flightNumber: flight.flightNumber,
      origin: flight.origin,
      destination: flight.destination,
      time: flight.time,
      gate: flight.gate,
      status: flight.status,
      alternateFlights: flight.alternateFlights || [],
      totalSeats: flight.totalSeats,
    });
    setIsEditOpen(true);
  };

  const handleDelete = (flight: Flight) => {
    setSelectedFlight(flight);
    setIsDeleteOpen(true);
  };

  const confirmDelete = async () => {
    if (!selectedFlight) return;
    try {
      await deleteFlight(selectedFlight.id);
      setIsDeleteOpen(false);
      setSelectedFlight(null);
    } catch (error) {
      console.error("Failed to delete flight:", error);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in p-4 md:p-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 glass p-6 rounded-3xl shadow-xl">
        <div>
          <h1 className="text-4xl font-black tracking-tight text-foreground">
            Operations Center
          </h1>
          <p className="text-muted-foreground font-medium mt-1">
            Real-time Flight Management System
          </p>
        </div>
        <div className="flex gap-3 w-full md:w-auto flex-wrap">
          <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
            <DialogTrigger asChild>
              <Button className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/25 border-0 transition-transform hover:scale-105">
                <Plus className="mr-2 h-4 w-4" /> Add Flight
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New Flight</DialogTitle>
              </DialogHeader>
              <Form {...form}>
                <form
                  onSubmit={form.handleSubmit(onSubmit)}
                  className="space-y-4"
                >
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="flightNumber"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Flight Number</FormLabel>
                          <FormControl>
                            <Input placeholder="AS..." {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="time"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Time</FormLabel>
                          <FormControl>
                            <Input type="time" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="origin"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Origin</FormLabel>
                          <FormControl>
                            <Input {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="destination"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Destination</FormLabel>
                          <FormControl>
                            <Input {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="gate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Gate</FormLabel>
                          <FormControl>
                            <Input {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="totalSeats"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Total Seats</FormLabel>
                          <FormControl>
                            <Input type="number" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  {/* Alternate Flights Multi-Select for Add Form */}
                  <FormField
                    control={form.control}
                    name="alternateFlights"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Alternate Flights (optional)</FormLabel>
                        <div className="border rounded-md p-3 max-h-32 overflow-y-auto space-y-2">
                          {flights
                            .filter((f) => f.status === "On Time")
                            .map((f) => (
                              <div
                                key={f.id}
                                className="flex items-center space-x-2"
                              >
                                <Checkbox
                                  id={`add-${f.id}`}
                                  checked={field.value?.includes(f.id)}
                                  onCheckedChange={(checked) => {
                                    const current = field.value || [];
                                    if (checked) {
                                      field.onChange([...current, f.id]);
                                    } else {
                                      field.onChange(
                                        current.filter((id) => id !== f.id)
                                      );
                                    }
                                  }}
                                />
                                <label
                                  htmlFor={`add-${f.id}`}
                                  className="text-sm cursor-pointer"
                                >
                                  {f.flightNumber} - {f.origin} →{" "}
                                  {f.destination}
                                </label>
                              </div>
                            ))}
                          {flights.filter((f) => f.status === "On Time")
                            .length === 0 && (
                            <p className="text-sm text-muted-foreground">
                              No on-time flights available
                            </p>
                          )}
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <Button type="submit" className="w-full">
                    Add Flight
                  </Button>
                </form>
              </Form>
            </DialogContent>
          </Dialog>

          <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
            <DialogContent className="max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Edit Flight Details</DialogTitle>
              </DialogHeader>
              <Form {...editForm}>
                <form
                  onSubmit={editForm.handleSubmit(onEdit)}
                  className="space-y-4"
                >
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={editForm.control}
                      name="flightNumber"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Flight Number</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="AS..."
                              {...field}
                              disabled
                              className="bg-muted cursor-not-allowed"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={editForm.control}
                      name="time"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Time</FormLabel>
                          <FormControl>
                            <Input
                              type="time"
                              {...field}
                              disabled
                              className="bg-muted cursor-not-allowed"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={editForm.control}
                      name="origin"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Origin</FormLabel>
                          <FormControl>
                            <Input {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={editForm.control}
                      name="destination"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Destination</FormLabel>
                          <FormControl>
                            <Input {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={editForm.control}
                      name="gate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Gate</FormLabel>
                          <FormControl>
                            <Input {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={editForm.control}
                      name="totalSeats"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Total Seats</FormLabel>
                          <FormControl>
                            <Input type="number" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={editForm.control}
                      name="status"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Status</FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            defaultValue={field.value}
                            value={field.value}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select status" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="On Time">On Time</SelectItem>
                              <SelectItem value="Delayed">Delayed</SelectItem>
                              <SelectItem value="Cancelled">
                                Cancelled
                              </SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  {/* Alternate Flights Multi-Select */}
                  <FormField
                    control={editForm.control}
                    name="alternateFlights"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          Alternate Flights (for cancelled/delayed)
                        </FormLabel>
                        <div className="border rounded-md p-3 max-h-40 overflow-y-auto space-y-2">
                          {flights
                            .filter(
                              (f) =>
                                f.status === "On Time" &&
                                f.id !== selectedFlight?.id
                            )
                            .map((f) => (
                              <div
                                key={f.id}
                                className="flex items-center space-x-2"
                              >
                                <Checkbox
                                  id={f.id}
                                  checked={field.value?.includes(f.id)}
                                  onCheckedChange={(checked) => {
                                    const current = field.value || [];
                                    if (checked) {
                                      field.onChange([...current, f.id]);
                                    } else {
                                      field.onChange(
                                        current.filter((id) => id !== f.id)
                                      );
                                    }
                                  }}
                                />
                                <label
                                  htmlFor={f.id}
                                  className="text-sm cursor-pointer flex-1"
                                >
                                  <span className="font-medium">
                                    {f.flightNumber}
                                  </span>{" "}
                                  - {f.origin} → {f.destination} ({f.time})
                                  <Badge
                                    variant="outline"
                                    className="ml-2 text-xs bg-green-500/10 text-green-600"
                                  >
                                    {f.availableSeats} seats
                                  </Badge>
                                </label>
                              </div>
                            ))}
                          {flights.filter(
                            (f) =>
                              f.status === "On Time" &&
                              f.id !== selectedFlight?.id
                          ).length === 0 && (
                            <p className="text-sm text-muted-foreground">
                              No on-time flights available as alternates
                            </p>
                          )}
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      className="flex-1"
                      onClick={() => {
                        setIsEditOpen(false);
                        setSelectedFlight(null);
                      }}
                    >
                      Cancel
                    </Button>
                    <Button type="submit" className="flex-1">
                      Update Flight
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>

          <AlertDialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Cancel Flight?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will set the status of flight{" "}
                  <span className="font-semibold">
                    {selectedFlight?.flightNumber}
                  </span>{" "}
                  to "Cancelled". This action will notify all passengers and
                  trigger rebooking options.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel
                  onClick={() => {
                    setIsDeleteOpen(false);
                    setSelectedFlight(null);
                  }}
                >
                  Keep Flight
                </AlertDialogCancel>
                <AlertDialogAction
                  onClick={confirmDelete}
                  className="bg-red-600 hover:bg-red-700"
                >
                  Cancel Flight
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>

          <Button
            variant="outline"
            onClick={resetSystem}
            className="flex-1 md:flex-none"
          >
            <RefreshCw className="mr-2 h-4 w-4" /> Reset
          </Button>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 animate-fade-up delay-200">
        <Card className="glass-card border-0 bg-primary/5 hover:bg-primary/10 relative overflow-hidden group">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative">
            <CardTitle className="text-sm font-bold text-primary">
              Total Flights
            </CardTitle>
            <div className="p-2.5 bg-primary/10 rounded-xl shadow-sm">
              <Activity className="h-5 w-5 text-primary" />
            </div>
          </CardHeader>
          <CardContent className="relative">
            <div className="text-4xl font-black text-foreground tracking-tight">
              {flights.length}
            </div>
            <p className="text-xs text-muted-foreground mt-1 font-medium">
              +2 from yesterday
            </p>
          </CardContent>
        </Card>

        <Card className="glass-card border-0 bg-destructive/5 hover:bg-destructive/10 relative overflow-hidden group">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative">
            <CardTitle className="text-sm font-bold text-destructive">
              Cancelled
            </CardTitle>
            <div className="p-2.5 bg-destructive/10 rounded-xl shadow-sm">
              <AlertTriangle className="h-5 w-5 text-destructive" />
            </div>
          </CardHeader>
          <CardContent className="relative">
            <div className="text-4xl font-black text-destructive tracking-tight">
              {cancelledCount}
            </div>
            <p className="text-xs text-destructive/80 mt-1 font-medium">
              Requires attention
            </p>
          </CardContent>
        </Card>

        <Card className="glass-card border-0 bg-yellow-500/5 hover:bg-yellow-500/10 relative overflow-hidden group">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative">
            <CardTitle className="text-sm font-bold text-yellow-600 dark:text-yellow-400">
              Delayed
            </CardTitle>
            <div className="p-2.5 bg-yellow-500/10 rounded-xl shadow-sm">
              <Clock className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
            </div>
          </CardHeader>
          <CardContent className="relative">
            <div className="text-4xl font-black text-yellow-600 dark:text-yellow-400 tracking-tight">
              {delayedCount}
            </div>
            <p className="text-xs text-yellow-600/80 dark:text-yellow-400/80 mt-1 font-medium">
              Avg delay: 45m
            </p>
          </CardContent>
        </Card>

        <Card className="glass-card border-0 bg-green-500/5 hover:bg-green-500/10 relative overflow-hidden group">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative">
            <CardTitle className="text-sm font-bold text-green-600 dark:text-green-400">
              Rebooked
            </CardTitle>
            <div className="p-2.5 bg-green-500/10 rounded-xl shadow-sm">
              <Users className="h-5 w-5 text-green-600 dark:text-green-400" />
            </div>
          </CardHeader>
          <CardContent className="relative">
            <div className="text-4xl font-black text-green-600 dark:text-green-400 tracking-tight">
              {rebookedCount}
            </div>
            <p className="text-xs text-green-600/80 dark:text-green-400/80 mt-1 font-medium">
              Passengers moved
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Flight Table */}
      <Card className="glass-card overflow-hidden animate-fade-up delay-300 border-0 shadow-2xl ring-1 ring-white/20">
        <CardHeader className="bg-muted/30 border-b border-border/50 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-6">
          <CardTitle className="flex items-center gap-3 text-xl">
            <div className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
            </div>
            Live Flight Status
          </CardTitle>
          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <div className="relative group">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
              <Input
                placeholder="Search flights..."
                className="pl-10 w-full sm:w-64 bg-background/50 border-transparent focus:border-primary/50 focus:ring-2 focus:ring-primary/20 transition-all rounded-xl shadow-sm"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
              />
            </div>
            <Select
              value={statusFilter}
              onValueChange={(value) => {
                setStatusFilter(value);
                setCurrentPage(1);
              }}
            >
              <SelectTrigger className="w-full sm:w-48 bg-background/50 border-transparent focus:border-primary/50 focus:ring-2 focus:ring-primary/20 rounded-xl shadow-sm">
                <div className="flex items-center gap-2">
                  <Filter className="h-4 w-4 text-muted-foreground" />
                  <SelectValue placeholder="Filter by status" />
                </div>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Statuses</SelectItem>
                <SelectItem value="On Time">On Time</SelectItem>
                <SelectItem value="Delayed">Delayed</SelectItem>
                <SelectItem value="Cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-muted/30">
                <TableRow className="hover:bg-transparent border-b border-border/50">
                  <TableHead className="font-bold text-muted-foreground pl-6">
                    Flight
                  </TableHead>
                  <TableHead className="font-bold text-muted-foreground">
                    Route
                  </TableHead>
                  <TableHead className="font-bold text-muted-foreground">
                    Schedule
                  </TableHead>
                  <TableHead className="font-bold text-muted-foreground">
                    Status
                  </TableHead>
                  <TableHead className="font-bold text-muted-foreground">
                    Seats
                  </TableHead>
                  <TableHead className="text-right font-bold text-muted-foreground pr-6">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedFlights.map((flight, index) => (
                  <TableRow
                    key={flight.id}
                    className="group hover:bg-muted/40 transition-colors border-b border-border/30 animate-fade-in"
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    <TableCell className="font-mono font-bold text-base pl-6">
                      <div className="flex items-center gap-3">
                        <div
                          className={`p-2 rounded-lg ${
                            flight.status === "Cancelled"
                              ? "bg-red-100 dark:bg-red-900/30 text-red-600"
                              : flight.status === "Delayed"
                              ? "bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600"
                              : "bg-blue-100 dark:bg-blue-900/30 text-blue-600"
                          }`}
                        >
                          <Plane className="h-4 w-4" />
                        </div>
                        {flight.flightNumber}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2 font-medium">
                        <span className="text-muted-foreground">
                          {flight.origin}
                        </span>
                        <ArrowRight className="h-3 w-3 text-muted-foreground/50" />
                        <span>{flight.destination}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-bold text-base">
                          {flight.time}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          Gate {flight.gate}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        className={`px-3 py-1 rounded-full text-xs font-bold shadow-sm border-0 ${
                          flight.status === "On Time"
                            ? "bg-green-500/15 text-green-700 dark:text-green-400 hover:bg-green-500/25"
                            : flight.status === "Delayed"
                            ? "bg-yellow-500/15 text-yellow-700 dark:text-yellow-400 hover:bg-yellow-500/25 animate-pulse"
                            : "bg-red-500/15 text-red-700 dark:text-red-400 hover:bg-red-500/25"
                        }`}
                      >
                        {flight.status === "On Time" && (
                          <CheckCircle className="h-3 w-3 mr-1.5" />
                        )}
                        {flight.status === "Delayed" && (
                          <Clock className="h-3 w-3 mr-1.5" />
                        )}
                        {flight.status === "Cancelled" && (
                          <XCircle className="h-3 w-3 mr-1.5" />
                        )}
                        {flight.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="w-24 h-2 bg-muted rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              flight.availableSeats < 20
                                ? "bg-red-500"
                                : "bg-blue-500"
                            }`}
                            style={{
                              width: `${
                                (flight.availableSeats / flight.totalSeats) *
                                100
                              }%`,
                            }}
                          />
                        </div>
                        <span className="text-xs font-medium text-muted-foreground">
                          {flight.availableSeats}/{flight.totalSeats}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right pr-6">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <span className="sr-only">Open menu</span>
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuItem onClick={() => handleEdit(flight)}>
                            <Edit className="mr-2 h-4 w-4" /> Edit Details
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuLabel>Update Status</DropdownMenuLabel>
                          <DropdownMenuItem
                            onClick={() =>
                              updateFlightStatus(flight.id, "On Time")
                            }
                            className="text-green-600 focus:text-green-600 focus:bg-green-50 dark:focus:bg-green-900/20"
                          >
                            <CheckCircle className="mr-2 h-4 w-4" /> Mark On
                            Time
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() =>
                              updateFlightStatus(flight.id, "Delayed")
                            }
                            className="text-yellow-600 focus:text-yellow-600 focus:bg-yellow-50 dark:focus:bg-yellow-900/20"
                          >
                            <Clock className="mr-2 h-4 w-4" /> Mark Delayed
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleDelete(flight)}
                            className="text-red-600 focus:text-red-600 focus:bg-red-50 dark:focus:bg-red-900/20"
                          >
                            <XCircle className="mr-2 h-4 w-4" /> Cancel Flight
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            onClick={() => handleDelete(flight)}
                            className="text-red-600 focus:text-red-600 focus:bg-red-50 dark:focus:bg-red-900/20"
                          >
                            <Trash2 className="mr-2 h-4 w-4" /> Delete Record
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
                {paginatedFlights.length === 0 && (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="h-32 text-center text-muted-foreground"
                    >
                      <div className="flex flex-col items-center justify-center gap-2">
                        <Search className="h-8 w-8 opacity-20" />
                        <p>No flights found matching your criteria</p>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-6 py-4 border-t border-border/50 bg-muted/10">
              <div className="text-xs text-muted-foreground">
                Showing{" "}
                <span className="font-medium">
                  {(currentPage - 1) * itemsPerPage + 1}
                </span>{" "}
                to{" "}
                <span className="font-medium">
                  {Math.min(currentPage * itemsPerPage, filteredFlights.length)}
                </span>{" "}
                of <span className="font-medium">{filteredFlights.length}</span>{" "}
                flights
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="h-8 w-8 p-0 rounded-lg"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <div className="text-sm font-medium px-2">
                  Page {currentPage} of {totalPages}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }
                  disabled={currentPage === totalPages}
                  className="h-8 w-8 p-0 rounded-lg"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
