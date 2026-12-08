import React, { useState, useEffect } from "react";
import { supabase } from "./supabaseClient";
import Auth from "./Auth";
import { HARDWARE_DATA } from "./hardwareData";
import "./App.css";

export default function App() {
  const [user, setUser] = useState(null);
  const [step, setStep] = useState(1);
  const [selectedCpu, setSelectedCpu] = useState(HARDWARE_DATA.cpus[0]);
  const [selectedGpu, setSelectedGpu] = useState(HARDWARE_DATA.gpus[0]);
  const [selectedRam, setSelectedRam] = useState(HARDWARE_DATA.ram[0]);
  const [selectedPsu, setSelectedPsu] = useState(HARDWARE_DATA.psus[0]);
  const [selectedMotherboard, setSelectedMotherboard] = useState(
    HARDWARE_DATA.motherboards[0],
  );
  const [selectedStorage, setSelectedStorage] = useState(
    HARDWARE_DATA.storages[0],
  );
  const [selectedCase, setSelectedCase] = useState(HARDWARE_DATA.cases[0]);
  const [selectedCooling, setSelectedCooling] = useState(
    HARDWARE_DATA.coolings[0],
  );
  const [buildName, setBuildName] = useState("");
  const [useCase, setUseCase] = useState("Gaming");
  const [savedBuilds, setSavedBuilds] = useState([]);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session?.user) setUser(data.session.user);
    });
  }, []);

  const loadBuilds = async () => {
    const { data } = await supabase
      .from("builds")
      .select("*")
      .order("created_at", { ascending: false });
    if (data) setSavedBuilds(data);
  };
  useEffect(() => {
    loadBuilds();
  }, []);

  const total =
    selectedCpu.price +
    selectedGpu.price +
    selectedRam.price +
    selectedPsu.price +
    selectedMotherboard.price +
    selectedStorage.price +
    selectedCase.price +
    selectedCooling.price;

  const isIntel = selectedCpu.name.includes("Intel");
  const isAmd = selectedCpu.name.includes("Ryzen");
  const boardIsAmd =
    selectedMotherboard.name.includes("B650") ||
    selectedMotherboard.name.includes("X670");
  const boardIsIntel = selectedMotherboard.name.includes("B760");
  const compatible = (isIntel && boardIsIntel) || (isAmd && boardIsAmd);
  const compatMsg = compatible
    ? "✅ Compatible: CPU fits Motherboard"
    : "❌ Not Compatible: Intel CPU needs B760 board, Ryzen needs B650 / X670 board";

  const saveBuild = async () => {
    if (!user) return alert("Please login first!");
    if (!buildName.trim()) return alert("Please enter a build name!");
    const { error } = await supabase.from("builds").insert([
      {
        user_id: user.id,
        name: buildName,
        use_case: useCase,
        total: total,
        parts: {
          cpu: selectedCpu.name,
          gpu: selectedGpu.name,
          ram: selectedRam.name,
          psu: selectedPsu.name,
          motherboard: selectedMotherboard.name,
          storage: selectedStorage.name,
          case: selectedCase.name,
          cooling: selectedCooling.name,
        },
      },
    ]);
    if (error) alert("Error: " + error.message);
    else {
      alert("Build saved! ✅");
      setBuildName("");
      loadBuilds();
      setStep(4);
    }
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  const pick = (label, list, value, setValue) => (
    <div
      style={{
        background: "#1e293b",
        padding: 16,
        borderRadius: 12,
        marginBottom: 12,
        border: "1px solid #334155",
      }}
    >
      <h3 style={{ margin: "0 0 8px 0", fontSize: 16 }}>{label}</h3>
      <select
        value={value.name}
        onChange={(e) => setValue(list.find((x) => x.name === e.target.value))}
        style={{
          width: "100%",
          padding: 12,
          borderRadius: 8,
          background: "#0f172a",
          color: "white",
          border: "1px solid #475569",
          fontSize: 15,
        }}
      >
        {list.map((item) => (
          <option key={item.name} value={item.name}>
            {item.name} - ${item.price}
          </option>
        ))}
      </select>
    </div>
  );

  return (
    <div
      className="container"
      style={{
        background: "#0f172a",
        color: "white",
        minHeight: "100vh",
        padding: 20,
        fontFamily: "Arial, sans-serif",
      }}
    >
      {!user ? (
        <Auth onLogin={setUser} />
      ) : (
        <div
          style={{
            background: "#1a1a1a",
            padding: 15,
            borderRadius: 10,
            textAlign: "center",
            color: "white",
            marginBottom: 20,
          }}
        >
          <p>Logged in as: {user.email} ✅</p>
          <button onClick={logout}>Logout</button>
        </div>
      )}
      <h1>Custom PC Builder</h1>
      <div
        style={{
          display: "flex",
          gap: 10,
          justifyContent: "center",
          marginBottom: 20,
        }}
      >
        <button onClick={() => setStep(1)}>1. CPU & GPU</button>
        <button onClick={() => setStep(2)}>2. RAM & PSU</button>
        <button onClick={() => setStep(3)}>3. Summary & Save</button>
        <button onClick={() => setStep(4)}>4. Saved Builds</button>
      </div>
      {step === 1 && (
        <div>
          {pick("Choose CPU", HARDWARE_DATA.cpus, selectedCpu, setSelectedCpu)}
          {pick("Choose GPU", HARDWARE_DATA.gpus, selectedGpu, setSelectedGpu)}
          <button onClick={() => setStep(2)}>Next →</button>
        </div>
      )}
      {step === 2 && (
        <div>
          {pick("Choose RAM", HARDWARE_DATA.ram, selectedRam, setSelectedRam)}
          {pick("Choose PSU", HARDWARE_DATA.psus, selectedPsu, setSelectedPsu)}
          {pick(
            "Choose Motherboard",
            HARDWARE_DATA.motherboards,
            selectedMotherboard,
            setSelectedMotherboard,
          )}
          {pick(
            "Choose Storage",
            HARDWARE_DATA.storages,
            selectedStorage,
            setSelectedStorage,
          )}
          {pick(
            "Choose Case",
            HARDWARE_DATA.cases,
            selectedCase,
            setSelectedCase,
          )}
          {pick(
            "Choose Cooling",
            HARDWARE_DATA.coolings,
            selectedCooling,
            setSelectedCooling,
          )}
          <button onClick={() => setStep(3)}>Next →</button>
        </div>
      )}
      {step === 3 && (
        <div>
          <h2>Summary</h2>
          <p>
            CPU: {selectedCpu.name} - ${selectedCpu.price}
          </p>
          <p>
            GPU: {selectedGpu.name} - ${selectedGpu.price}
          </p>
          <p>
            RAM: {selectedRam.name} - ${selectedRam.price}
          </p>
          <p>
            PSU: {selectedPsu.name} - ${selectedPsu.price}
          </p>
          <p>
            Motherboard: {selectedMotherboard.name} - $
            {selectedMotherboard.price}
          </p>
          <p>
            Storage: {selectedStorage.name} - ${selectedStorage.price}
          </p>
          <p>
            Case: {selectedCase.name} - ${selectedCase.price}
          </p>
          <p>
            Cooling: {selectedCooling.name} - ${selectedCooling.price}
            <p
              style={{
                fontWeight: "bold",
                color: compatible ? "#4ade80" : "#f87171",
              }}
            >
              {compatMsg}
            </p>
          </p>
          <h3>Total: ${total}</h3>
          <input
            value={buildName}
            onChange={(e) => setBuildName(e.target.value)}
            placeholder="Enter Build Name (e.g. Gaming Rig)"
            style={{ width: "100%", padding: 10, marginBottom: 10 }}
          />
          <select
            value={useCase}
            onChange={(e) => setUseCase(e.target.value)}
            style={{ width: "100%", padding: 10, marginBottom: 10 }}
          >
            <option>Gaming</option>
            <option>Editing</option>
            <option>Office</option>
          </select>
          <button
            onClick={saveBuild}
            disabled={!buildName.trim()}
            style={{ width: "100%", padding: 12 }}
          >
            Save to Dashboard
          </button>
        </div>
      )}
      {step === 4 && (
        <div>
          <h2>Saved Builds Dashboard</h2>
          {savedBuilds.length === 0 && <p>No builds saved yet.</p>}
          {savedBuilds.map((b) => (
            <div
              key={b.id}
              style={{
                background: "#222",
                color: "white",
                padding: 15,
                borderRadius: 10,
                marginBottom: 10,
              }}
            >
              <h3>{b.name}</h3>
              <p>
                Target: {b.use_case} | Total: ${b.total}
              </p>
              <p>
                {b.parts?.cpu} | {b.parts?.gpu} | {b.parts?.ram} |{" "}
                {b.parts?.psu} | {b.parts?.motherboard} | {b.parts?.storage} |{" "}
                {b.parts?.case} | {b.parts?.cooling}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
