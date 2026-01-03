import { Button } from "./ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { useNavigate } from "react-router-dom";
import { Plane, ShieldCheck, LogIn } from "lucide-react";

export function Login() {
  const navigate = useNavigate();

  return (
    <div className="flex items-center justify-center min-h-[80vh] animate-fade-in p-4">
      <div className="absolute inset-0 overflow-hidden -z-10">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/30 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/30 rounded-full blur-[120px] animate-pulse delay-1000" />
      </div>

      <Card className="w-full max-w-lg glass-card animate-fade-up border-0 shadow-2xl ring-1 ring-white/20">
        <CardHeader className="text-center space-y-4 pb-8">
          <div className="mx-auto glass p-6 rounded-3xl w-fit shadow-xl ring-1 ring-white/30 transition-transform hover:scale-110 duration-500 animate-float">
            <Plane className="h-12 w-12 text-blue-600 drop-shadow-md" />
          </div>
          <div className="space-y-2">
            <CardTitle className="text-5xl font-black tracking-tight bg-linear-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
              Welcome to AirSync
            </CardTitle>
            <CardDescription className="text-xl font-light">
              Choose your portal to continue
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="px-8 pb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Passenger Section */}
            <div className="group relative overflow-hidden border-0 bg-white/40 dark:bg-black/20 rounded-2xl p-6 space-y-4 hover:bg-white/60 dark:hover:bg-black/40 transition-all duration-300 hover:shadow-xl hover:-translate-y-1 ring-1 ring-black/5 dark:ring-white/10">
              <div className="absolute inset-0 bg-linear-to-br from-blue-500/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="relative flex items-center gap-3">
                <div className="p-3 bg-blue-100 dark:bg-blue-900/50 rounded-xl group-hover:scale-110 transition-transform shadow-sm">
                  <Plane className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                </div>
                <h3 className="font-bold text-lg">Passenger</h3>
              </div>
              <p className="relative text-sm text-muted-foreground leading-relaxed">
                Book flights, check status, and manage your travel plans
              </p>
              <div className="relative pt-2">
                <Button
                  onClick={() => navigate("/passenger/login")}
                  className="w-full h-11 bg-linear-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 shadow-lg shadow-blue-500/25 rounded-xl font-semibold transition-all hover:scale-[1.02] active:scale-[0.98]"
                  size="lg"
                >
                  <LogIn className="mr-2 h-4 w-4" /> Sign In
                </Button>
                <Button
                  onClick={() => navigate("/passenger/signup")}
                  variant="outline"
                  className="w-full border-blue-200 hover:bg-blue-50 hover:text-blue-700 dark:border-blue-800 dark:hover:bg-blue-900/30"
                  size="lg"
                >
                  Create Account
                </Button>
              </div>
            </div>

            {/* Admin Section */}
            <div className="group border border-amber-200/50 dark:border-amber-800/50 rounded-xl p-6 space-y-4 hover:bg-amber-50/50 dark:hover:bg-amber-900/20 transition-all duration-300 hover:shadow-lg hover:-translate-y-1 bg-white/50 dark:bg-black/20">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-amber-100 dark:bg-amber-900/50 rounded-lg group-hover:scale-110 transition-transform">
                  <ShieldCheck className="h-6 w-6 text-amber-600 dark:text-amber-400" />
                </div>
                <h3 className="font-bold text-lg">Airline Staff</h3>
              </div>
              <p className="text-sm text-muted-foreground">
                Access operations dashboard, manage flights and crew
              </p>
              <div className="pt-2">
                <Button
                  onClick={() => navigate("/admin/login")}
                  className="w-full bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 shadow-md text-white"
                  size="lg"
                >
                  <ShieldCheck className="mr-2 h-4 w-4" /> Admin Login
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
