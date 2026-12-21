
"use client";

import { useState } from "react";
import { signInWithPopup } from "firebase/auth";

import { auth, googleProvider } from "../../utils/firebase";
import api from "../../utils/axios";
import { useDispatch, useSelector } from "react-redux";
import { setUserData } from "../redux/userSlice";

import SideBar from "../components/SideBar"
import ChatArea from "../components/ChatArea";
import Artifact from "../components/Artifact";

export default function Home() {

  const {userData} = useSelector(state=> state.user)
  const dispatch = useDispatch()

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const googleLogin = async () => {
    try {
      setLoading(true);
      setError("");

      // 1. Google authentication
      const result = await signInWithPopup(auth, googleProvider);

      // 2. Get Firebase ID token
      const token = await result.user.getIdToken();

      // 3. Send token to backend
      const response = await api.post("/api/auth/login", {
        token,
      });
      dispatch(setUserData(response))

      console.log("Login successful:", response.data);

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
    <div className="min-h-screen bg-gray-950 flex items-center justify-center px-4">

<SideBar/>
<ChatArea/>
<Artifact/>

    {!userData &&
      <div className="w-full max-w-md bg-gray-900 border border-gray-800 rounded-2xl p-8 shadow-2xl">

        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-3">
            Welcome to CortexAI
          </h1>

          <p className="text-gray-400 text-sm">
            Sign in to continue to your account
          </p>
        </div>

        {/* Google Login Button */}
        <button
          onClick={googleLogin}
          disabled={loading}
          className="w-full flex items-center justify-center gap-3
          bg-white text-gray-800 font-semibold
          py-3.5 px-5 rounded-xl
          hover:bg-gray-100 transition-all duration-200
          disabled:opacity-60 disabled:cursor-not-allowed"
        >
          {loading ? (
            <>
              <span className="w-5 h-5 border-2 border-gray-400
              border-t-transparent rounded-full animate-spin" />

              <span>Signing in...</span>
            </>
          ) : (
            <>
              {/* Google Icon */}
              <svg
                className="w-5 h-5"
                viewBox="0 0 48 48"
              >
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

              <span>Continue with Google</span>
            </>
          )}
        </button>

        {/* Error Message */}
        {error && (
          <p className="text-red-400 text-sm text-center mt-4">
            {error}
          </p>
        )}

        {/* Footer */}
        <p className="text-gray-500 text-xs text-center mt-8">
          By continuing, you agree to our Terms & Privacy Policy.
        </p>

      </div> 
      }
    </div>
  );
}
