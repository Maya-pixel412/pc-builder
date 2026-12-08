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
    <div
      style={{
        maxWidth: "280px",
        margin: "0 auto 12px",
        background: "#1e1e1e",
        padding: "12px",
        borderRadius: "10px",
        textAlign: "center",
        color: "white",
      }}
    >
      <h2>Login</h2>
      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        style={{
          width: "100%",
          padding: "10px",
          marginBottom: "10px",
          boxSizing: "border-box",
        }}
      />
      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        style={{
          width: "100%",
          padding: "10px",
          marginBottom: "10px",
          boxSizing: "border-box",
        }}
      />
      <button
        onClick={handleAuth}
        style={{ width: "100%", padding: "10px", boxSizing: "border-box" }}
      >
        {isSignUp ? "Create Account" : "Login"}
      </button>
      <button
        onClick={handleForgot}
        style={{
          background: "none",
          border: "none",
          color: "#4da3ff",
          cursor: "pointer",
          marginTop: "10px",
        }}
      >
        Forgot Password?
      </button>
      <p
        onClick={() => setIsSignUp(!isSignUp)}
        style={{ cursor: "pointer", color: "#4da3ff" }}
      >
        {isSignUp ? "Already have account? Login" : "No account? Create one"}
      </p>
      {message && <p>{message}</p>}
    </div>
  );
}
