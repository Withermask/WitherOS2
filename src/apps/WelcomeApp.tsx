import { ArrowRight, Cloud, HardDrive, PackageCheck, ShieldCheck, Smartphone } from "lucide-react";
import { useOS } from "../os-context";

export function WelcomeApp() {
  const { launchApp, installPrompt, canInstall } = useOS();
  return (
    <div className="app-page welcome-app">
      <section className="welcome-hero">
        <div className="welcome-copy"><span className="eyebrow light">Your space, your device</span><h1>A little computer<br />inside your browser.</h1><p>WAOS keeps your apps, notes, and files close at hand—even when the internet takes a break.</p><div className="hero-actions"><button className="primary-button light" onClick={() => launchApp("files")}>Open my files <ArrowRight size={17} /></button>{canInstall && <button className="ghost-button light" onClick={installPrompt}>Install WAOS</button>}</div></div>
        <div className="orbital-mark"><div className="orbit orbit-one" /><div className="orbit orbit-two" /><span>W</span><small>local first</small></div>
      </section>
      <section className="welcome-content"><div className="section-heading"><div><span className="eyebrow">Ready from day one</span><h2>Everything has a place</h2></div><button className="text-button" onClick={() => launchApp("settings")}>Personalize</button></div>
        <div className="feature-grid">
          <button className="feature-card lilac" onClick={() => launchApp("files")}><HardDrive /><span><strong>Private files</strong><small>Stored in this browser</small></span></button>
          <button className="feature-card mint" onClick={() => launchApp("store")}><PackageCheck /><span><strong>.wa apps</strong><small>Install from GitHub</small></span></button>
          <div className="feature-card peach"><Cloud /><span><strong>Works offline</strong><small>Cached automatically</small></span></div>
          <div className="feature-card blue"><ShieldCheck /><span><strong>Sandboxed apps</strong><small>Limited, explicit access</small></span></div>
        </div>
        <div className="welcome-tip"><Smartphone size={20} /><div><strong>Made for every screen</strong><p>On smaller devices, apps become focused full-screen views with a touch-friendly dock.</p></div></div>
      </section>
    </div>
  );
}
