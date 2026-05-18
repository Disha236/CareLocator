"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MapPin, UserCheck, ShieldCheck } from "lucide-react";

export default function HowItWorks() {
  const containerRef = useRef<HTMLDivElement>(null);
  const leftPanelRef = useRef<HTMLDivElement>(null);
  const rightPanelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Register ScrollTrigger inside useEffect to avoid SSR mismatch
    gsap.registerPlugin(ScrollTrigger);

    if (!containerRef.current || !leftPanelRef.current || !rightPanelRef.current) return;

    // We select all the feature cards inside the right panel
    const cards = gsap.utils.toArray<HTMLElement>('.feature-card');

    // Create a master timeline linked to the scroll position of the container
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: containerRef.current,
        start: "top top",
        end: "+=2000", // The section remains pinned for 2000px of scrolling
        pin: true,
        scrub: 1, // Smooth scrubbing
        anticipatePin: 1,
      }
    });

    // Animate each card sliding in from the bottom/right and stacking
    cards.forEach((card, i) => {
      if (i > 0) {
        // First card is already visible, the subsequent cards slide over
        tl.fromTo(
          card,
          { y: '100%', opacity: 0 },
          { 
            y: '0%', 
            opacity: 1, 
            duration: 1,
            ease: "power2.out"
          },
          i * 0.5 // staggered start
        );
      }
    });

    // Cleanup function when component unmounts
    return () => {
      ScrollTrigger.getAll().forEach(t => t.kill());
    };
  }, []);

  const steps = [
    {
      icon: <MapPin className="w-10 h-10 text-blue-500" />,
      title: "Select Location",
      desc: "Find top-rated hospitals and clinics located right in your neighborhood."
    },
    {
      icon: <UserCheck className="w-10 h-10 text-indigo-500" />,
      title: "Choose Doctor",
      desc: "Browse through hundreds of verified specialists and read patient reviews."
    },
    {
      icon: <ShieldCheck className="w-10 h-10 text-emerald-500" />,
      title: "Secure Payment",
      desc: "Book your slot instantly with our encrypted, hassle-free checkout."
    }
  ];

  return (
    <div ref={containerRef} className="h-screen w-full bg-slate-50 dark:bg-gray-950 flex items-center overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 lg:px-8 w-full flex flex-col lg:flex-row items-center gap-12 lg:gap-24">
        
        {/* Left Side: Static Pinned Content */}
        <div ref={leftPanelRef} className="w-full lg:w-1/2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 text-sm font-medium mb-6 border border-indigo-200 dark:border-indigo-800/50">
            Simple Process
          </div>
          <h2 className="text-4xl md:text-5xl font-extrabold text-gray-900 dark:text-white leading-tight mb-6">
            Healthcare made <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">effortless</span>.
          </h2>
          <p className="text-lg text-gray-600 dark:text-gray-400">
            Skip the waiting room. We have streamlined the entire medical booking experience into three simple steps. Let us do the heavy lifting so you can focus on what matters most: your health.
          </p>
        </div>

        {/* Right Side: The Stacking Cards Container */}
        <div ref={rightPanelRef} className="w-full lg:w-1/2 relative h-[400px] flex items-center justify-center">
          {steps.map((step, index) => (
            <div 
              key={index} 
              className={`feature-card absolute w-full max-w-md p-8 rounded-[2rem] shadow-2xl backdrop-blur-md bg-white/70 dark:bg-gray-900/70 border border-slate-200/50 dark:border-gray-700/50 transform-gpu ${index === 0 ? 'z-10' : index === 1 ? 'z-20' : 'z-30'}`}
              style={{ top: '10%' }}
            >
              <div className="w-16 h-16 rounded-2xl bg-white dark:bg-gray-800 shadow-sm flex items-center justify-center mb-6">
                {step.icon}
              </div>
              <span className="text-sm font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-2 block">
                Step 0{index + 1}
              </span>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                {step.title}
              </h3>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                {step.desc}
              </p>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}
