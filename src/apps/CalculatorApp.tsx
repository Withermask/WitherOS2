import { useState } from "react";

const KEYS = ["C", "±", "%", "÷", "7", "8", "9", "×", "4", "5", "6", "−", "1", "2", "3", "+", "0", ".", "⌫", "="];

function calculate(input: string) {
  const normalized = input.replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-");
  if (!/^[\d+\-*/.()%\s]+$/.test(normalized)) return "Error";
  try { const value = Function(`"use strict"; return (${normalized})`)(); return Number.isFinite(value) ? String(Math.round(value * 1e10) / 1e10) : "Error"; } catch { return "Error"; }
}

export function CalculatorApp() {
  const [display, setDisplay] = useState("0");
  const press = (key: string) => {
    if (key === "C") return setDisplay("0"); if (key === "⌫") return setDisplay((value) => value.length > 1 ? value.slice(0, -1) : "0"); if (key === "=") return setDisplay(calculate(display));
    if (key === "±") return setDisplay((value) => value.startsWith("-") ? value.slice(1) : value === "0" ? value : `-${value}`);
    setDisplay((value) => value === "0" && /\d/.test(key) ? key : value + key);
  };
  return <div className="calculator-app"><div className="calculator-display"><span>WA Calculator</span><output>{display}</output></div><div className="calculator-grid">{KEYS.map((key) => <button key={key} className={`${["÷", "×", "−", "+", "="].includes(key) ? "operator" : ""} ${["C", "±", "%"].includes(key) ? "utility" : ""}`} onClick={() => press(key)}>{key}</button>)}</div></div>;
}
