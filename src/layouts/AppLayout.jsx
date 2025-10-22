import React from "react";
import "../App.css";
import Navbar from "../components/navbar";

export default function AppLayout({ children }) {
  return (
    <>
      <div className="app-background">
        <div className="app-content">
          <Navbar />
          {children}
        </div>
      </div>
    </>
  );
}
