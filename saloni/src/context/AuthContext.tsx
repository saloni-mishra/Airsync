/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { auth } from "../lib/firebase";
import {
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import type { User } from "firebase/auth";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  passengerSignup: (email: string, password: string) => Promise<void>;
  passengerLogin: (email: string, password: string) => Promise<void>;
  adminLogin: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  isAdmin: boolean;
  error: string | null;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// List of admin emails
const ADMIN_EMAILS = ["admin@airsync.com", "staff@airsync.com"];

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      // Check if user is admin based on email
      setIsAdmin(
        currentUser ? ADMIN_EMAILS.includes(currentUser.email || "") : false
      );
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const passengerSignup = async (email: string, password: string) => {
    try {
      setError(null);
      await createUserWithEmailAndPassword(auth, email, password);
    } catch (e) {
      const errorMessage = e instanceof Error ? e.message : "Signup failed";
      setError(errorMessage);
      throw e;
    }
  };

  const passengerLogin = async (email: string, password: string) => {
    try {
      setError(null);
      await signInWithEmailAndPassword(auth, email, password);
    } catch (e) {
      const errorMessage = e instanceof Error ? e.message : "Login failed";
      setError(errorMessage);
      throw e;
    }
  };

  const adminLogin = async (email: string, password: string) => {
    try {
      setError(null);
      if (!ADMIN_EMAILS.includes(email)) {
        throw new Error("Not authorized as admin");
      }
      await signInWithEmailAndPassword(auth, email, password);
    } catch (e) {
      const errorMessage =
        e instanceof Error ? e.message : "Admin login failed";
      setError(errorMessage);
      throw e;
    }
  };

  const logout = async () => {
    try {
      setError(null);
      await signOut(auth);
    } catch (e) {
      const errorMessage = e instanceof Error ? e.message : "Logout failed";
      setError(errorMessage);
      throw e;
    }
  };

  const clearError = () => setError(null);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        passengerSignup,
        passengerLogin,
        adminLogin,
        logout,
        isAdmin,
        error,
        clearError,
      }}
    >
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
