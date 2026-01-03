import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Button } from "./ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { useNavigate, Link } from "react-router-dom";
import { Plane, AlertCircle, Info } from "lucide-react";
import { Alert, AlertDescription } from "./ui/alert";

export function PassengerSignup() {
  const { passengerSignup, error, clearError } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [localError, setLocalError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError("");
    clearError();

    // Validation
    if (!email || !password || !confirmPassword) {
      setLocalError("All fields are required");
      return;
    }

    if (password !== confirmPassword) {
      setLocalError("Passwords do not match");
      return;
    }

    if (password.length < 6) {
      setLocalError("Password must be at least 6 characters");
      return;
    }

    try {
      setIsLoading(true);
      await passengerSignup(email, password);
      navigate("/passenger");
    } catch (e) {
      console.error(e);
      const errorMsg = error || "Signup failed. Please try again.";
      if (errorMsg.includes("configuration-not-found")) {
        setLocalError(
          "⚠️ Firebase is not configured. Please follow the FIREBASE_SETUP_GUIDE.md"
        );
      } else if (errorMsg.includes("email-already-in-use")) {
        setLocalError(
          "This email is already registered. Try logging in instead."
        );
      } else if (errorMsg.includes("invalid-email")) {
        setLocalError("Please enter a valid email address.");
      } else if (errorMsg.includes("weak-password")) {
        setLocalError("Password is too weak. Please use a stronger password.");
      } else {
        setLocalError(errorMsg);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const displayError = localError || error;

  return (
    <div className="flex items-center justify-center min-h-[80vh] animate-fade-in p-4 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 overflow-hidden -z-10">
        <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-purple-500/20 rounded-full blur-[100px] animate-pulse" />
        <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-pink-500/20 rounded-full blur-[100px] animate-pulse delay-1000" />
      </div>

      <Card className="w-full max-w-md glass-card animate-fade-up border-0 shadow-2xl ring-1 ring-white/20 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-2 bg-linear-to-r from-purple-500 via-pink-500 to-rose-500"></div>

        <CardHeader className="text-center space-y-4 pb-2">
          <div className="mx-auto relative">
            <div className="absolute inset-0 bg-purple-500/20 blur-xl rounded-full animate-pulse"></div>
            <div className="relative glass p-5 rounded-2xl w-fit mx-auto shadow-xl ring-1 ring-white/40 transition-transform hover:scale-110 duration-500 animate-float">
              <Plane className="h-12 w-12 text-purple-600 dark:text-purple-400" />
            </div>
          </div>

          <div className="space-y-1">
            <CardTitle className="text-4xl font-black tracking-tight">
              <span className="bg-linear-to-r from-purple-600 via-pink-600 to-rose-600 bg-clip-text text-transparent drop-shadow-sm">
                Join AirSync
              </span>
            </CardTitle>
            <CardDescription className="text-lg font-medium text-muted-foreground/80">
              Start your journey with us today
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent className="pt-6">
          <form onSubmit={handleSignup} className="space-y-5">
            {displayError && (
              <Alert variant="destructive" className="animate-shake">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{displayError}</AlertDescription>
              </Alert>
            )}

            {displayError &&
              displayError.includes("Firebase is not configured") && (
                <Alert className="bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-800">
                  <Info className="h-4 w-4 text-amber-600" />
                  <AlertDescription className="text-amber-800 dark:text-amber-200 text-sm">
                    <strong>Firebase Setup Required:</strong> Follow the steps
                    in{" "}
                    <code className="bg-amber-100 dark:bg-amber-900 px-2 py-1 rounded font-mono text-xs">
                      FIREBASE_SETUP_GUIDE.md
                    </code>
                  </AlertDescription>
                </Alert>
              )}

            <div className="space-y-2 group">
              <Label htmlFor="email" className="text-sm font-semibold ml-1">
                Email Address
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
                required
                className="h-12 px-4 bg-white/50 dark:bg-black/20 border-transparent focus:border-purple-500/50 focus:ring-4 focus:ring-purple-500/10 rounded-xl transition-all shadow-inner"
              />
            </div>

            <div className="space-y-2 group">
              <Label htmlFor="password" className="text-sm font-semibold ml-1">
                Password
              </Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
                required
                className="h-12 px-4 bg-white/50 dark:bg-black/20 border-transparent focus:border-purple-500/50 focus:ring-4 focus:ring-purple-500/10 rounded-xl transition-all shadow-inner"
              />
            </div>

            <div className="space-y-2 group">
              <Label
                htmlFor="confirmPassword"
                className="text-sm font-semibold ml-1"
              >
                Confirm Password
              </Label>
              <Input
                id="confirmPassword"
                type="password"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={isLoading}
                required
                className="h-12 px-4 bg-white/50 dark:bg-black/20 border-transparent focus:border-purple-500/50 focus:ring-4 focus:ring-purple-500/10 rounded-xl transition-all shadow-inner"
              />
            </div>

            <Button
              type="submit"
              className="w-full h-12 text-lg font-bold rounded-xl bg-linear-to-r from-purple-600 via-pink-600 to-rose-600 hover:from-purple-700 hover:via-pink-700 hover:to-rose-700 text-white shadow-lg shadow-purple-500/25 hover:shadow-purple-500/40 hover:scale-[1.02] active:scale-[0.98] transition-all duration-300"
              disabled={isLoading}
            >
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Creating Account...</span>
                </div>
              ) : (
                "Create Account"
              )}
            </Button>

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-muted/30" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background/50 backdrop-blur-sm px-2 text-muted-foreground font-medium">
                  Already have an account?
                </span>
              </div>
            </div>

            <Button
              variant="outline"
              className="w-full h-12 rounded-xl border-2 border-dashed border-muted-foreground/20 hover:border-purple-500/50 hover:bg-purple-50/50 dark:hover:bg-purple-950/20 hover:text-purple-600 transition-all"
              asChild
            >
              <Link to="/passenger/login" className="font-semibold">
                Sign In Instead
              </Link>
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
