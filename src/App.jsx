import React, { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom'; 

// Component Imports
import Navbar from './components/Navbar';
import Hero from './sections/Hero';
import Features from './sections/Features';
import HowItWorks from './sections/HowItWorks';
import Footer from './components/Footer';
import AuthModal from './components/AuthModal';
import AuraDashboard from './components/Dashboard'; // Ensure this matches your file name

function App() {
  // State to manage the Auth Modal visibility on the landing page
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  return (
    // 1. BrowserRouter must wrap the entire application
    <BrowserRouter>
      <div className="bg-aura-black min-h-screen text-white selection:bg-cyan-500/30">
        
        <Routes>
          {/* --- Route 1: The Landing Page (Public) --- */}
          <Route path="/" element={
            <>
              {/* Pass the function to open the modal to the Navbar */}
              <Navbar onOpenAuth={() => setIsAuthOpen(true)} />
              
              <main>
                <Hero />
                <Features />
                <HowItWorks />
              </main>
              
              <Footer />

              {/* The AuthModal lives here so it overlays the landing page */}
              <AuthModal 
                isOpen={isAuthOpen} 
                onClose={() => setIsAuthOpen(false)} 
              />
            </>
          } />

          {/* --- Route 2: The Dashboard (Private) --- */}
          {/* When users log in via AuthModal, they are navigated here */}
          <Route path="/dashboard" element={<AuraDashboard />} />
          
        </Routes>

      </div>
    </BrowserRouter>
  );
}

export default App;