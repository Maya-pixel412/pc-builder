import { useState } from "react";
import { supabase } from "./supabaseClient";

export default function Auth({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);

  const handleAuth = async () => {
    if (!email || !password) return setMessage("Enter email and password");
    if (isSignUp) {
      const { error } = await supabase.auth.signUp({ email, password });
      if (error) setMessage(error.message);
      else setMessage("Account created! Now click Login.");
    } else {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) setMessage("Login error: " + error.message);
      else {
        setMessage("Logged in!");
        onLogin(data.user);
      }
    }
  };

  const handleForgot = async () => {
    if (!email) return setMessage("Type your email first");
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: window.location.origin,
    });
    if (error) setMessage(error.message);
    else setMessage("Check your email for reset link!");
  };

  return (
    // Overlay - soft dark + blur, not solid blue
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(15, 10, 30, 0.6)",
        backdropFilter: "blur(6px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 50,
        padding: "16px",
      }}
    >
      {/* Card - white, rounded, clean */}
      <div
        style={{
          width: "100%",
          maxWidth: "380px",
          background: "white",
          padding: "28px",
          borderRadius: "16px",
          boxShadow: "0 20px 50px rgba(0,0,0,0.25)",
          textAlign: "center",
          color: "#111",
          boxSizing: "border-box",
        }}
      >
        <h2 style={{ fontSize: "22px", fontWeight: "700", margin: "0 0 6px" }}>
          {isSignUp ? "Create Account" : "Welcome Back"}
        </h2>
        <p style={{ color: "#666", fontSize: "13px", margin: "0 0 20px" }}>
          {isSignUp
            ? "Sign up to save your PC builds"
            : "Log in to continue building your PC"}
        </p>

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={{
            width: "100%",
            padding: "12px",
            marginBottom: "12px",
            borderRadius: "10px",
            border: "1px solid #e5e5e5",
            boxSizing: "border-box",
            outline: "none",
            fontSize: "14px",
          }}
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{
            width: "100%",
            padding: "12px",
            marginBottom: "16px",
            borderRadius: "10px",
            border: "1px solid #e5e5e5",
            boxSizing: "border-box",
            outline: "none",
            fontSize: "14px",
          }}
        />

        <button
          onClick={handleAuth}
          style={{
            width: "100%",
            padding: "12px",
            border: "none",
            borderRadius: "10px",
            color: "white",
            fontWeight: "600",
            fontSize: "14px",
            cursor: "pointer",
            background: "linear-gradient(90deg, #ec4899, #8b5cf6)",
          }}
        >
          {isSignUp ? "Create Account" : "Login"}
        </button>

        <button
          onClick={handleForgot}
          style={{
            background: "none",
            border: "none",
            color: "#8b5cf6",
            cursor: "pointer",
            marginTop: "12px",
            fontSize: "13px",
          }}
        >
          Forgot Password?
        </button>

        <p
          onClick={() => setIsSignUp(!isSignUp)}
          style={{
            cursor: "pointer",
            color: "#ec4899",
            fontSize: "13px",
            fontWeight: "600",
            marginTop: "14px",
          }}
        >
          {isSignUp ? "Already have account? Login" : "No account? Create one"}
        </p>

        {message && (
          <p style={{ fontSize: "13px", color: "#333", marginTop: "10px" }}>
            {message}
          </p>
        )}
      </div>
    </div>
  );
}
