"use client";

import Link from 'next/link';
import Image from 'next/image';
import { Search, MapPin, Star, Activity, ShieldPlus } from 'lucide-react';
import { motion } from 'framer-motion';
import SearchBar from './search/SearchBar';

const HeroSection = () => {
  return (
    <div className="relative bg-white dark:bg-gray-900 overflow-hidden pt-24 pb-16 sm:pt-32 sm:pb-24 lg:pb-32">
      {/* Background Decor */}
      <div className="absolute inset-x-0 -top-40 -z-10 transform-gpu overflow-hidden blur-3xl sm:-top-80">
        <div className="relative left-[calc(50%-11rem)] aspect-[1155/678] w-[36.125rem] -translate-x-1/2 rotate-[30deg] bg-gradient-to-tr from-[#ff80b5] to-[#9089fc] opacity-20 sm:left-[calc(50%-30rem)] sm:w-[72.1875rem]" style={{ clipPath: 'polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)' }}></div>
      </div>

      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="lg:grid lg:grid-cols-12 lg:gap-16">
          <div className="text-center lg:text-left lg:col-span-6 flex flex-col justify-center">
            <motion.div 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-sm font-medium mb-8 border border-blue-200 dark:border-blue-800/50 w-fit mx-auto lg:mx-0 shadow-sm"
            >
              <ShieldPlus className="w-4 h-4" />
              <span>Your Trusted Healthcare Partner</span>
            </motion.div>
            
            <motion.h1 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.1 }}
              className="text-4xl font-extrabold tracking-tight text-gray-900 dark:text-white sm:text-6xl mb-6 leading-tight"
            >
              Find <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400">Quality Care</span> <br /> Near You
            </motion.h1>
            
            <motion.p 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="mt-4 text-lg leading-8 text-gray-600 dark:text-gray-300 mb-10 max-w-2xl mx-auto lg:mx-0"
            >
              Skip the waiting room. Instantly connect with thousands of specialists, read verified reviews, and book your appointment online 24/7.
            </motion.p>
            
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
            >
              <SearchBar />
            </motion.div>
            
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1, delay: 0.6 }}
              className="mt-10 flex items-center justify-center lg:justify-start gap-6 text-sm text-gray-500 dark:text-gray-400"
            >
              <div className="flex items-center gap-1.5">
                <Activity className="w-5 h-5 text-green-500" />
                <span>10k+ Providers</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Star className="w-5 h-5 text-yellow-400 fill-current" />
                <span>4.9/5 Average Rating</span>
              </div>
            </motion.div>
          </div>
          
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="hidden lg:block lg:col-span-6 relative mt-16 lg:mt-0"
          >
            <div className="absolute inset-0 bg-gradient-to-tr from-blue-100 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-[3rem] transform rotate-3 scale-105 -z-10"></div>
            <div className="relative h-full w-full rounded-[3rem] overflow-hidden shadow-2xl border-8 border-white/50 dark:border-gray-800/50 backdrop-blur-sm min-h-[500px]">
              <Image
                src="https://images.unsplash.com/photo-1638202993928-7267aad84c31?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"
                alt="Doctor with patient"
                fill
                style={{ objectFit: 'cover' }}
                priority
              />
              <div className="absolute bottom-6 left-6 right-6 bg-white/90 dark:bg-gray-900/90 backdrop-blur-md p-4 rounded-2xl shadow-lg flex items-center gap-4">
                <Image 
                  src="https://images.unsplash.com/photo-1612349317150-e410f624c427?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&q=80" 
                  alt="Dr. Sarah Johnson" 
                  width={48}
                  height={48}
                  className="rounded-full border-2 border-white shadow-sm"
                />
                <div>
                  <h4 className="font-bold text-gray-900 dark:text-white">Dr. Sarah Johnson</h4>
                  <p className="text-sm text-blue-600 dark:text-blue-400">Cardiologist • Available Today</p>
                </div>
                <button className="ml-auto bg-blue-50 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-100 dark:hover:bg-blue-900/60 transition-colors">
                  Book
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default HeroSection;
