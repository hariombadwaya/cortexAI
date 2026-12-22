"use client";

import { useEffect, useState } from "react";
import { signInWithPopup } from "firebase/auth";
import { useDispatch, useSelector } from "react-redux";

import { auth, googleProvider } from "../../utils/firebase";
import api from "../../utils/axios";

import { setUserData } from "../redux/userSlice";
import getCurrentUser from "../features/getCurrentUser";

import SideBar from "../components/SideBar";
import ChatArea from "../components/ChatArea";
import Artifact from "../components/Artifact";

export default function Home() {
  const dispatch = useDispatch();
  const { userData } = useSelector((state) => state.user);
  const [showLoginModal, setShowLoginModal] = useState(false);

  const [loading, setLoading] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [error, setError] = useState("");

  // Check existing backend session on page load
  useEffect(() => {
    let cancelled = false;

    const checkUser = async () => {
      try {
        const data = await getCurrentUser();

        if (cancelled) return;

        if (data?.success && data?.user) {
          dispatch(setUserData(data.user));
        } else {
          dispatch(setUserData(null));
        }
      } catch (error) {
        if (!cancelled) {
          dispatch(setUserData(null));
        }
      } finally {
        if (!cancelled) {
          setCheckingAuth(false);
        }
      }
    };

    checkUser();

    return () => {
      cancelled = true;
    };
  }, [dispatch]);

  // Google Login
  const googleLogin = async () => {
    try {
      setLoading(true);
      setError("");

      const result = await signInWithPopup(auth, googleProvider);

      const token = await result.user.getIdToken();

      const { data } = await api.post("/api/auth/login", {
        token,
      });

      if (!data?.success || !data?.user) {
        throw new Error(data?.message || "Login failed");
      }

      // Update Redux immediately
      dispatch(setUserData(data.user));

      dispatch(setUserData(data.user));
setShowLoginModal(false);

      console.log("Login successful:", data.user);
    } catch (error) {
      console.error("Login error:", error);

      setError(
        error.response?.data?.message ||
        error.message ||
        "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-[#050711] text-white">

      <SideBar onLoginClick={() => setShowLoginModal(true)} />

      <main className="flex min-w-0 flex-1">
        <ChatArea />
        <Artifact />
      </main>

      {/* Authentication Modal */}
      {!checkingAuth && showLoginModal && !userData && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 px-4 backdrop-blur-sm">

          <div className="w-full max-w-md rounded-2xl border border-gray-800 bg-gray-900 p-8 shadow-2xl">

            <div className="mb-8 text-center">
              <h1 className="mb-3 text-3xl font-bold text-white">
                Welcome to CortexAI
              </h1>

              <p className="text-sm text-gray-400">
                Sign in to continue to your account
              </p>
            </div>

            <button
              type="button"
              onClick={googleLogin}
              disabled={loading}
              className="flex w-full items-center justify-center gap-3 rounded-xl bg-white px-5 py-3.5 font-semibold text-gray-800 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-gray-400 border-t-transparent" />
                  Signing in...
                </>
              ) : (
                <>
                  <svg className="h-5 w-5" viewBox="0 0 48 48">
                    <path
                      fill="#EA4335"
                      d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                    />
                    <path
                      fill="#4285F4"
                      d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.76 7.18l7.73 6C44.42 38.03 46.98 31.86 46.98 24.55z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M10.53 28.59a14.4 14.4 0 0 1 0-9.18l-7.98-6.19a23.9 23.9 0 0 0 0 21.56l7.98-6.19z"
                    />
                    <path
                      fill="#34A853"
                      d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6c-2.15 1.45-4.92 2.3-8.18 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                    />
                  </svg>

                  Continue with Google
                </>
              )}
            </button>

            {error && (
              <p className="mt-4 text-center text-sm text-red-400">
                {error}
              </p>
            )}

            <p className="mt-8 text-center text-xs text-gray-500">
              By continuing, you agree to our Terms & Privacy Policy.
            </p>

          </div>
        </div>
      )}
    </div>
  );
}