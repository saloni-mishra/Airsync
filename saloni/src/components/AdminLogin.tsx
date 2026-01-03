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
import { ShieldCheck, AlertCircle, Info } from "lucide-react";
import { Alert, AlertDescription } from "./ui/alert";

export function AdminLogin() {
  const { adminLogin, error, clearError } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();

    try {
      setIsLoading(true);
      await adminLogin(email, password);
      navigate("/admin");
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[80vh] animate-fade-in p-4 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute inset-0 overflow-hidden -z-10">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-amber-500/20 rounded-full blur-[100px] animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-orange-500/20 rounded-full blur-[100px] animate-pulse delay-1000" />
      </div>

      <Card className="w-full max-w-md glass-card animate-fade-up border-0 shadow-2xl ring-1 ring-white/20 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-2 bg-linear-to-r from-amber-500 via-orange-500 to-red-500"></div>

        <CardHeader className="text-center space-y-4 pb-2">
          <div className="mx-auto relative">
            <div className="absolute inset-0 bg-amber-500/20 blur-xl rounded-full animate-pulse"></div>
            <div className="relative glass p-5 rounded-2xl w-fit mx-auto shadow-xl ring-1 ring-white/40 transition-transform hover:scale-110 duration-500 animate-float">
              <ShieldCheck className="h-12 w-12 text-amber-600 dark:text-amber-400" />
            </div>
          </div>

          <div className="space-y-1">
            <CardTitle className="text-4xl font-black tracking-tight">
              <span className="bg-linear-to-r from-amber-600 via-orange-600 to-red-600 bg-clip-text text-transparent drop-shadow-sm">
                Admin Portal
              </span>
            </CardTitle>
            <CardDescription className="text-lg font-medium text-muted-foreground/80">
              Restricted access for airline staff
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent className="pt-6">
          <form onSubmit={handleLogin} className="space-y-5">
            {error && (
              <Alert variant="destructive" className="animate-shake">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {error && error.includes("configuration-not-found") && (
              <Alert className="bg-amber-50 dark:bg-amber-950/50 border-amber-200 dark:border-amber-800">
                <Info className="h-4 w-4 text-amber-600" />
                <AlertDescription className="text-amber-800 dark:text-amber-200 text-sm">
                  <strong>Firebase Setup Required:</strong> Follow the steps in{" "}
                  <code className="bg-amber-100 dark:bg-amber-900 px-2 py-1 rounded font-mono text-xs">
                    FIREBASE_SETUP_GUIDE.md
                  </code>
                </AlertDescription>
              </Alert>
            )}

            <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4 text-sm text-amber-700 dark:text-amber-400 shadow-inner">
              <strong className="block mb-2 text-amber-800 dark:text-amber-300">
                Demo Credentials:
              </strong>
              <div className="space-y-1 font-mono text-xs opacity-90">
                <div className="flex justify-between">
                  <span>Email:</span>
                  <span className="font-bold">admin@airsync.com</span>
                </div>
                <div className="flex justify-between">
                  <span>Password:</span>
                  <span className="font-bold">Use your Firebase password</span>
                </div>
              </div>
            </div>

            <div className="space-y-2 group">
              <Label htmlFor="email" className="text-sm font-semibold ml-1">
                Email Address
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="admin@airsync.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
                required
                className="h-12 px-4 bg-white/50 dark:bg-black/20 border-transparent focus:border-amber-500/50 focus:ring-4 focus:ring-amber-500/10 rounded-xl transition-all shadow-inner"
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
                className="h-12 px-4 bg-white/50 dark:bg-black/20 border-transparent focus:border-amber-500/50 focus:ring-4 focus:ring-amber-500/10 rounded-xl transition-all shadow-inner"
              />
            </div>

            <Button
              type="submit"
              className="w-full h-12 text-lg font-bold rounded-xl bg-linear-to-r from-amber-600 via-orange-600 to-red-600 hover:from-amber-700 hover:via-orange-700 hover:to-red-700 text-white shadow-lg shadow-amber-500/25 hover:shadow-amber-500/40 hover:scale-[1.02] active:scale-[0.98] transition-all duration-300"
              disabled={isLoading}
            >
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Verifying Access...</span>
                </div>
              ) : (
                "Access Dashboard"
              )}
            </Button>

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-muted/30" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-background/50 backdrop-blur-sm px-2 text-muted-foreground font-medium">
                  Not an admin?
                </span>
              </div>
            </div>

            <Button
              variant="outline"
              className="w-full h-12 rounded-xl border-2 border-dashed border-muted-foreground/20 hover:border-blue-500/50 hover:bg-blue-50/50 dark:hover:bg-blue-950/20 hover:text-blue-600 transition-all"
              asChild
            >
              <Link to="/passenger/login" className="font-semibold">
                Go to Passenger Login
              </Link>
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
