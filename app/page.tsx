"use client";
import Link from "next/link";
import "./auth.css";

export default function HomeIndex() {
  return (
    <div className="ion-home">
      <div className="hero">
        <div className="logo-box">
          <div className="logo-icon">I</div>
          <h1>
            <span className="ion">ION</span>
            <span className="cloud">CLOUD</span>
          </h1>
          <p className="subtitle">NEURAL MEDIA STORAGE PROTOCOL</p>
        </div>

        <div className="features">
          <div className="card">
            <h4>ARCHITECTURE</h4>
            <p>
              Light Protocol synchronization for near-zero latency file access.
            </p>
          </div>
          <div className="card">
            <h4>SECURITY</h4>
            <p>
              End-to-end encrypted neural vaults protecting your digital
              identity.
            </p>
          </div>
          <div className="card">
            <h4>INTELLIGENCE</h4>
            <p>Context-aware file organization powered by Ion Intelligence.</p>
          </div>
        </div>

        <div className="actions">
          <Link href="/login" className="btn outline">
            VAULT LOGIN
          </Link>
          <Link href="/signup" className="btn gradient">
            CLEARANCE SETUP
          </Link>
        </div>
      </div>
    </div>
  );
}
