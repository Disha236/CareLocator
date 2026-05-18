"use client";

import { useState, useTransition } from "react";
import { Loader2, Plus, Trash2, Save } from "lucide-react";
import { updateAvailability } from "@/serverAction/updateAvailability";

interface Slot {
  day: string;
  time: string;
}

interface AvailabilityManagerProps {
  initialSlots: Slot[];
}

const DAYS_OF_WEEK = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export default function AvailabilityManager({ initialSlots }: AvailabilityManagerProps) {
  const [slots, setSlots] = useState<Slot[]>(initialSlots || []);
  const [newDay, setNewDay] = useState(DAYS_OF_WEEK[0]);
  const [newTime, setNewTime] = useState("09:00 AM - 10:00 AM");
  
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  const handleAddSlot = () => {
    if (!newTime.trim()) return;
    setSlots([...slots, { day: newDay, time: newTime }]);
    setMessage(null);
  };

  const handleRemoveSlot = (indexToRemove: number) => {
    setSlots(slots.filter((_, index) => index !== indexToRemove));
    setMessage(null);
  };

  const handleSave = () => {
    startTransition(async () => {
      const result = await updateAvailability(slots);
      if (result.error) {
        setMessage({ type: 'error', text: result.error });
      } else {
        setMessage({ type: 'success', text: result.success || "Availability saved!" });
        // Clear message after 3 seconds
        setTimeout(() => setMessage(null), 3000);
      }
    });
  };

  return (
    <div className="bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 rounded-2xl p-6 shadow-sm">
      <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Manage Availability</h3>
      
      {/* Add New Slot Form */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-gray-100 dark:border-gray-800">
        <select 
          value={newDay}
          onChange={(e) => setNewDay(e.target.value)}
          className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-gray-900 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
        >
          {DAYS_OF_WEEK.map(day => (
            <option key={day} value={day}>{day}</option>
          ))}
        </select>
        
        <input 
          type="text"
          value={newTime}
          onChange={(e) => setNewTime(e.target.value)}
          placeholder="e.g. 09:00 AM - 10:00 AM"
          className="flex-grow px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-sm bg-white dark:bg-gray-900 text-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500"
        />
        
        <button 
          onClick={handleAddSlot}
          className="flex justify-center items-center gap-2 px-4 py-2 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-800 dark:text-white rounded-lg text-sm font-medium transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Slot
        </button>
      </div>

      {/* Current Slots List */}
      <div className="space-y-3 mb-8 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
        {slots.length > 0 ? (
          slots.map((slot, index) => (
            <div key={index} className="flex justify-between items-center p-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg">
              <div>
                <span className="font-semibold text-gray-900 dark:text-white mr-2">{slot.day}</span>
                <span className="text-gray-500 dark:text-gray-400 text-sm">{slot.time}</span>
              </div>
              <button 
                onClick={() => handleRemoveSlot(index)}
                className="text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 p-1.5 rounded transition-colors"
                title="Remove slot"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))
        ) : (
          <p className="text-gray-500 text-sm text-center py-4">No availability slots set.</p>
        )}
      </div>

      {/* Save Action */}
      <div className="flex flex-col sm:flex-row items-center justify-between border-t border-gray-100 dark:border-gray-800 pt-4 gap-4">
        {message ? (
          <span className={`text-sm font-medium ${message.type === 'success' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
            {message.text}
          </span>
        ) : (
          <span className="text-sm text-gray-500 dark:text-gray-400">Remember to save your changes!</span>
        )}
        
        <button
          onClick={handleSave}
          disabled={isPending}
          className="w-full sm:w-auto flex justify-center items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl font-semibold transition-all disabled:opacity-50"
        >
          {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Save Availability
        </button>
      </div>
    </div>
  );
}
