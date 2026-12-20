import React, { useState } from "react";
import { HARDWARE_DATA } from "./hardwareData";
import "./App.css";

export default function App() {
  const [step, setStep] = useState(1);
  const [useCase, setUseCase] = useState("Gaming");
  const [selectedCpu, setSelectedCpu] = useState(HARDWARE_DATA.cpus[0]);
  const [selectedGpu, setSelectedGpu] = useState(HARDWARE_DATA.gpus[0]);
  const [selectedRam, setSelectedRam] = useState(HARDWARE_DATA.ram[0]);
  const [selectedPsu, setSelectedPsu] = useState(HARDWARE_DATA.psus[0]);
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("pc_user");
    return saved ? JSON.parse(saved) : null;
  });
  const [showLogin, setShowLogin] = useState(false);
  const [authMode, setAuthMode] = useState("login"); // login | signup | forgot
  const [loginName, setLoginName] = useState("");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [authSuccess, setAuthSuccess] = useState("");
  const [pendingSave, setPendingSave] = useState(false);
  const [savedBuilds, setSavedBuilds] = useState(() => {
    const saved = localStorage.getItem("pc_builds");
    return saved ? JSON.parse(saved) : [];
  });
  const [buildName, setBuildName] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  const totalPrice =
    selectedCpu.price +
    selectedGpu.price +
    selectedRam.price +
    selectedPsu.price;
  const isPowerSufficient = selectedPsu.wattage >= selectedGpu.minPSU;

  const getUsers = () => JSON.parse(localStorage.getItem("pc_users") || "[]");
  const saveUsers = (users) =>
    localStorage.setItem("pc_users", JSON.stringify(users));

  const saveBuildNow = (currentUser) => {
    const newBuild = {
      id: Date.now(),
      name: buildName,
      useCase: useCase,
      cpu: selectedCpu.name,
      gpu: selectedGpu.name,
      ram: selectedRam.name,
      psu: selectedPsu.name,
      price: totalPrice,
      owner: currentUser ? currentUser.email : "guest",
    };
    const updated = [newBuild, ...savedBuilds];
    setSavedBuilds(updated);
    localStorage.setItem("pc_builds", JSON.stringify(updated));
    setBuildName("");
    setStep(4);
  };

  const handleSaveBuild = () => {
    if (!buildName.trim()) return;
    if (!user) {
      setPendingSave(true);
      setAuthMode("login");
      setShowLogin(true);
      return;
    }
    saveBuildNow(user);
  };

  const resetAuthForm = () => {
    setLoginName("");
    setLoginEmail("");
    setLoginPassword("");
    setNewPassword("");
    setAuthError("");
    setAuthSuccess("");
  };

  const openAuth = (mode) => {
    setAuthMode(mode);
    resetAuthForm();
    setShowLogin(true);
  };

  const finishLogin = (loggedUser) => {
    const publicUser = { name: loggedUser.name, email: loggedUser.email };
    setUser(publicUser);
    localStorage.setItem("pc_user", JSON.stringify(publicUser));
    setShowLogin(false);
    resetAuthForm();
    if (pendingSave) {
      setPendingSave(false);
      saveBuildNow(publicUser);
    }
  };

  const handleAuth = (e) => {
    e.preventDefault();
    setAuthError("");
    setAuthSuccess("");
    const users = getUsers();
    const email = loginEmail.trim().toLowerCase();

    if (authMode === "signup") {
      if (!loginName.trim() || !email || !loginPassword.trim()) {
        setAuthError("Fill in name, email and password.");
        return;
      }
      if (users.find((u) => u.email === email)) {
        setAuthError("Account already exists. Please login instead.");
        return;
      }
      const newUser = {
        name: loginName.trim(),
        email,
        password: btoa(loginPassword),
      };
      saveUsers([...users, newUser]);
      finishLogin(newUser);
      return;
    }

    if (authMode === "login") {
      if (!email || !loginPassword.trim()) {
        setAuthError("Enter email and password.");
        return;
      }
      const found = users.find((u) => u.email === email);
      if (!found) {
        setAuthError("No account found. Click 'Create one' below.");
        return;
      }
      if (found.password !== btoa(loginPassword)) {
        setAuthError("Wrong password. Try Forgot password?");
        return;
      }
      finishLogin(found);
      return;
    }
  };

  const handleForgot = (e) => {
    e.preventDefault();
    setAuthError("");
    setAuthSuccess("");
    const email = loginEmail.trim().toLowerCase();
    const users = getUsers();
    const found = users.find((u) => u.email === email);
    if (!found) {
      setAuthError("No account with that email.");
      return;
    }
    if (!newPassword.trim()) {
      setAuthError("Enter a new password.");
      return;
    }
    const updated = users.map((u) =>
      u.email === email ? { ...u, password: btoa(newPassword) } : u,
    );
    saveUsers(updated);
    setAuthSuccess("Password reset! Now login with your new password.");
    setAuthMode("login");
    setNewPassword("");
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem("pc_user");
  };

  const handleDeleteBuild = (id) => {
    const updated = savedBuilds.filter((b) => b.id !== id);
    setSavedBuilds(updated);
    localStorage.setItem("pc_builds", JSON.stringify(updated));
  };

  const filteredBuilds = savedBuilds.filter((build) => {
    return (
      build.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      build.useCase.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  const title =
    authMode === "signup"
      ? "Create Account"
      : authMode === "forgot"
        ? "Forgot Password"
        : "Login to Save Your Build";
  const subtitle =
    authMode === "signup"
      ? "Create an account to save your builds."
      : authMode === "forgot"
        ? "Enter your email and a new password to reset."
        : "You can build for free. Login is only needed to save.";

  return (
    <div className="container">
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <h1 style={{ margin: 0 }}>Custom PC Builder</h1>
        {user ? (
          <div>
            <span>Hi, {user.name} </span>
            <button
              className="nav-btn"
              onClick={handleLogout}
              style={{ padding: "6px 12px", marginLeft: 8 }}
            >
              Logout
            </button>
          </div>
        ) : (
          <button
            className="nav-btn"
            onClick={() => openAuth("login")}
            style={{ padding: "8px 16px" }}
          >
            Login
          </button>
        )}
      </div>

      {showLogin && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>{title}</h2>
            <p>{subtitle}</p>

            {authMode !== "forgot" ? (
              <form onSubmit={handleAuth}>
                {authMode === "signup" && (
                  <div className="field">
                    <label>Your Name</label>
                    <input
                      type="text"
                      placeholder="e.g. Mia"
                      value={loginName}
                      onChange={(e) => setLoginName(e.target.value)}
                    />
                  </div>
                )}
                <div className="field">
                  <label>Email</label>
                  <input
                    type="email"
                    placeholder="you@email.com"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label>Password</label>
                  <input
                    type="password"
                    placeholder="••••••••"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                  />
                </div>

                {authError && (
                  <p style={{ color: "red", fontSize: 14 }}>{authError}</p>
                )}
                {authSuccess && (
                  <p style={{ color: "green", fontSize: 14 }}>{authSuccess}</p>
                )}

                <button
                  className="nav-btn"
                  type="submit"
                  style={{ width: "100%" }}
                >
                  {authMode === "signup"
                    ? "Create Account & Save Build"
                    : "Login and Save Build"}
                </button>

                {authMode === "login" && (
                  <p
                    style={{ textAlign: "center", marginTop: 10, fontSize: 14 }}
                  >
                    <a
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        setAuthMode("forgot");
                        setAuthError("");
                        setAuthSuccess("");
                      }}
                    >
                      Forgot password?
                    </a>
                  </p>
                )}
                <p style={{ textAlign: "center", fontSize: 14 }}>
                  {authMode === "login" ? (
                    <>
                      No account?{" "}
                      <a
                        href="#"
                        onClick={(e) => {
                          e.preventDefault();
                          setAuthMode("signup");
                          setAuthError("");
                        }}
                      >
                        Create one
                      </a>
                    </>
                  ) : (
                    <>
                      Already have an account?{" "}
                      <a
                        href="#"
                        onClick={(e) => {
                          e.preventDefault();
                          setAuthMode("login");
                          setAuthError("");
                        }}
                      >
                        Login
                      </a>
                    </>
                  )}
                </p>
                <button
                  type="button"
                  className="nav-btn"
                  onClick={() => {
                    setShowLogin(false);
                    setPendingSave(false);
                  }}
                  style={{ width: "100%", background: "#666", marginTop: 8 }}
                >
                  Cancel
                </button>
              </form>
            ) : (
              <form onSubmit={handleForgot}>
                <div className="field">
                  <label>Email</label>
                  <input
                    type="email"
                    placeholder="you@email.com"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label>New Password</label>
                  <input
                    type="password"
                    placeholder="Enter new password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                </div>
                {authError && (
                  <p style={{ color: "red", fontSize: 14 }}>{authError}</p>
                )}
                {authSuccess && (
                  <p style={{ color: "green", fontSize: 14 }}>{authSuccess}</p>
                )}
                <button
                  className="nav-btn"
                  type="submit"
                  style={{ width: "100%" }}
                >
                  Reset Password
                </button>
                <p style={{ textAlign: "center", fontSize: 14 }}>
                  <a
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      setAuthMode("login");
                      setAuthError("");
                    }}
                  >
                    Back to Login
                  </a>
                </p>
                <button
                  type="button"
                  className="nav-btn"
                  onClick={() => {
                    setShowLogin(false);
                    setPendingSave(false);
                  }}
                  style={{ width: "100%", background: "#666", marginTop: 8 }}
                >
                  Cancel
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      <div className="stepper">
        <button
          className={step === 1 ? "active" : ""}
          onClick={() => setStep(1)}
        >
          1. Use Case
        </button>
        <button
          className={step === 2 ? "active" : ""}
          onClick={() => setStep(2)}
        >
          2. Hardware
        </button>
        <button
          className={step === 3 ? "active" : ""}
          onClick={() => setStep(3)}
        >
          3. Summary and Save
        </button>
        <button
          className={step === 4 ? "active" : ""}
          onClick={() => setStep(4)}
        >
          4. Saved Builds ({savedBuilds.length})
        </button>
      </div>
      <hr />
      {step === 1 && (
        <div className="step-content">
          <h2>Select Primary Use Case</h2>
          {["Gaming", "Workstation / Video Editing", "AI & Software Dev"].map(
            (mode) => (
              <button
                key={mode}
                className={
                  useCase === mode ? "use-case-btn selected" : "use-case-btn"
                }
                onClick={() => setUseCase(mode)}
              >
                {mode}
              </button>
            ),
          )}
          <br />
          <br />
          <button className="nav-btn" onClick={() => setStep(2)}>
            Next: Pick Components
          </button>
        </div>
      )}
      {step === 2 && (
        <div className="step-content">
          <h2>Select Hardware Components</h2>
          <div className="field">
            <label>Processor (CPU):</label>
            <select
              value={selectedCpu.id}
              onChange={(e) =>
                setSelectedCpu(
                  HARDWARE_DATA.cpus.find((c) => c.id === e.target.value),
                )
              }
            >
              {HARDWARE_DATA.cpus.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.price})
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Graphics Card (GPU):</label>
            <select
              value={selectedGpu.id}
              onChange={(e) =>
                setSelectedGpu(
                  HARDWARE_DATA.gpus.find((g) => g.id === e.target.value),
                )
              }
            >
              {HARDWARE_DATA.gpus.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name} ({g.price})
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Memory (RAM):</label>
            <select
              value={selectedRam.id}
              onChange={(e) =>
                setSelectedRam(
                  HARDWARE_DATA.ram.find((r) => r.id === e.target.value),
                )
              }
            >
              {HARDWARE_DATA.ram.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name} ({r.price})
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>Power Supply (PSU):</label>
            <select
              value={selectedPsu.id}
              onChange={(e) =>
                setSelectedPsu(
                  HARDWARE_DATA.psus.find((p) => p.id === e.target.value),
                )
              }
            >
              {HARDWARE_DATA.psus.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.price})
                </option>
              ))}
            </select>
          </div>
          {!isPowerSufficient && (
            <div className="warning">
              Power Warning: {selectedGpu.name} requires at least{" "}
              {selectedGpu.minPSU}W, but selected PSU is only{" "}
              {selectedPsu.wattage}W.
            </div>
          )}
          <br />
          <button className="nav-btn" onClick={() => setStep(1)}>
            Back
          </button>
          <button
            className="nav-btn"
            onClick={() => setStep(3)}
            disabled={!isPowerSufficient}
          >
            Next: Review and Save
          </button>
        </div>
      )}
      {step === 3 && (
        <div className="step-content">
          <h2>Build Summary</h2>
          <ul>
            <li>
              <strong>Use Case:</strong> {useCase}
            </li>
            <li>
              <strong>CPU:</strong> {selectedCpu.name} ({selectedCpu.price})
            </li>
            <li>
              <strong>GPU:</strong> {selectedGpu.name} ({selectedGpu.price})
            </li>
            <li>
              <strong>RAM:</strong> {selectedRam.name} ({selectedRam.price})
            </li>
            <li>
              <strong>PSU:</strong> {selectedPsu.name} ({selectedPsu.price})
            </li>
          </ul>
          <h3>Total Estimated Price: {totalPrice}</h3>
          <div className="field">
            <input
              type="text"
              placeholder="Enter Build Name (e.g. Gaming Rig)"
              value={buildName}
              onChange={(e) => setBuildName(e.target.value)}
            />
          </div>
          <button
            className="nav-btn"
            onClick={handleSaveBuild}
            disabled={!buildName.trim()}
          >
            Save to Dashboard
          </button>
          <button className="nav-btn" onClick={() => setStep(2)}>
            Back to Editing
          </button>
          {!user && <p>You will be asked to login when you click Save.</p>}
        </div>
      )}
      {step === 4 && (
        <div className="step-content">
          <h2>Saved Builds Dashboard</h2>
          <div className="filter-bar">
            <input
              type="text"
              placeholder="Search by name or use case..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ width: "100%" }}
            />
          </div>
          {filteredBuilds.length === 0 ? (
            <p>No builds found.</p>
          ) : (
            filteredBuilds.map((build) => (
              <div key={build.id} className="dashboard-card">
                <header>
                  <h3 style={{ margin: 0 }}>{build.name}</h3>
                  <button
                    className="nav-btn"
                    style={{ background: "var(--warning)", padding: "4px 8px" }}
                    onClick={() => handleDeleteBuild(build.id)}
                  >
                    Delete
                  </button>
                </header>
                <p>
                  <strong>Target:</strong> {build.useCase} |{" "}
                  <strong>Total:</strong> {build.price}
                </p>
                <small>
                  {build.cpu} - {build.gpu} - {build.ram} - {build.psu}
                </small>
              </div>
            ))
          )}
          <br />
          <button className="nav-btn" onClick={() => setStep(1)}>
            Create New Build
          </button>
        </div>
      )}
    </div>
  );
}
