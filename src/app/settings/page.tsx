"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import {
  ArrowLeft,
  Plus,
  Trash,
  Check,
  X,
  Barbell,
  Buildings,
  House,
  Bed,
} from "@phosphor-icons/react";
import Link from "next/link";
import { Id } from "../../../convex/_generated/dataModel";

const CATEGORIES = [
  "dumbbells",
  "barbells",
  "machines",
  "cables",
  "cardio",
  "bodyweight",
  "other",
];

const PRESETS = [
  { id: "home-basic", name: "Home Basic", icon: House, desc: "Dumbbells, pull-up bar, bands" },
  { id: "home-full", name: "Home Gym", icon: House, desc: "Full home setup with rack" },
  { id: "full-gym", name: "Commercial Gym", icon: Buildings, desc: "Full gym equipment" },
  { id: "hotel", name: "Hotel Gym", icon: Bed, desc: "Minimal travel setup" },
];

export default function SettingsPage() {
  const equipment = useQuery(api.equipment.list);
  const user = useQuery(api.user.get);
  
  const addEquipment = useMutation(api.equipment.add);
  const toggleEquipment = useMutation(api.equipment.toggle);
  const removeEquipment = useMutation(api.equipment.remove);
  const addPreset = useMutation(api.equipment.addPreset);
  const clearAll = useMutation(api.equipment.clearAll);
  const upsertUser = useMutation(api.user.upsert);

  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState("");
  const [newCategory, setNewCategory] = useState("dumbbells");
  const [isAddingPreset, setIsAddingPreset] = useState(false);

  const handleAdd = async () => {
    if (!newName.trim()) return;
    await addEquipment({ name: newName, category: newCategory });
    setNewName("");
    setShowAddForm(false);
  };

  const handlePreset = async (presetId: string) => {
    setIsAddingPreset(true);
    await clearAll();
    await addPreset({ preset: presetId });
    setIsAddingPreset(false);
  };

  const groupedEquipment = equipment?.reduce((acc, item) => {
    if (!acc[item.category]) acc[item.category] = [];
    acc[item.category].push(item);
    return acc;
  }, {} as Record<string, typeof equipment>);

  return (
    <div className="min-h-screen flex flex-col safe-top">
      {/* Header */}
      <header className="flex items-center gap-3 px-4 py-3 border-b border-zinc-800">
        <Link href="/" className="p-2 -ml-2 hover:bg-zinc-800 rounded-lg">
          <ArrowLeft size={24} />
        </Link>
        <h1 className="text-lg font-bold">Settings</h1>
      </header>

      <main className="flex-1 overflow-y-auto px-4 py-4 space-y-6 safe-bottom">
        {/* Quick Presets */}
        <section>
          <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-wide mb-3">
            Quick Setup
          </h2>
          <div className="grid grid-cols-2 gap-2">
            {PRESETS.map((preset) => (
              <button
                key={preset.id}
                onClick={() => handlePreset(preset.id)}
                disabled={isAddingPreset}
                className="card text-left hover:border-green-500/50 transition disabled:opacity-50"
              >
                <preset.icon size={24} className="text-green-500 mb-2" />
                <h3 className="font-medium text-sm">{preset.name}</h3>
                <p className="text-xs text-zinc-500 mt-0.5">{preset.desc}</p>
              </button>
            ))}
          </div>
        </section>

        {/* Equipment List */}
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-wide">
              Your Equipment
            </h2>
            <button
              onClick={() => setShowAddForm(true)}
              className="flex items-center gap-1 text-sm text-green-500"
            >
              <Plus size={18} />
              Add
            </button>
          </div>

          {showAddForm && (
            <div className="card mb-3 space-y-3">
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Equipment name"
                className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-base"
                style={{ fontSize: "16px" }}
                autoFocus
              />
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat.charAt(0).toUpperCase() + cat.slice(1)}
                  </option>
                ))}
              </select>
              <div className="flex gap-2">
                <button
                  onClick={handleAdd}
                  disabled={!newName.trim()}
                  className="flex-1 btn-primary flex items-center justify-center gap-1"
                >
                  <Check size={18} />
                  Add
                </button>
                <button
                  onClick={() => setShowAddForm(false)}
                  className="px-4 py-2 bg-zinc-800 rounded-lg"
                >
                  <X size={18} />
                </button>
              </div>
            </div>
          )}

          {!equipment || equipment.length === 0 ? (
            <div className="text-center py-8 text-zinc-500">
              <Barbell size={40} className="mx-auto mb-2 opacity-50" />
              <p>No equipment added</p>
              <p className="text-sm">Pick a preset above or add items manually</p>
            </div>
          ) : (
            <div className="space-y-4">
              {Object.entries(groupedEquipment || {}).map(([category, items]) => (
                <div key={category}>
                  <h3 className="text-xs font-medium text-zinc-500 uppercase mb-2">
                    {category}
                  </h3>
                  <div className="space-y-1">
                    {items?.map((item) => (
                      <div
                        key={item._id}
                        className="flex items-center justify-between py-2 px-3 bg-zinc-800/50 rounded-lg"
                      >
                        <button
                          onClick={() => toggleEquipment({ id: item._id })}
                          className="flex items-center gap-3 flex-1 text-left"
                        >
                          <div
                            className={`w-5 h-5 rounded border-2 flex items-center justify-center ${
                              item.available
                                ? "bg-green-500 border-green-500"
                                : "border-zinc-600"
                            }`}
                          >
                            {item.available && <Check size={14} weight="bold" className="text-black" />}
                          </div>
                          <span className={item.available ? "" : "text-zinc-500"}>
                            {item.name}
                          </span>
                        </button>
                        <button
                          onClick={() => removeEquipment({ id: item._id })}
                          className="p-2 text-zinc-500 hover:text-red-400"
                        >
                          <Trash size={18} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* User Profile */}
        <section>
          <h2 className="text-sm font-semibold text-zinc-400 uppercase tracking-wide mb-3">
            Your Profile
          </h2>
          <div className="card space-y-4">
            <div>
              <label className="text-xs text-zinc-500 block mb-1">Name</label>
              <input
                type="text"
                defaultValue={user?.name || ""}
                onBlur={(e) => upsertUser({ name: e.target.value })}
                placeholder="Your name"
                className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2"
                style={{ fontSize: "16px" }}
              />
            </div>
            <div>
              <label className="text-xs text-zinc-500 block mb-1">Experience Level</label>
              <select
                defaultValue={user?.experienceLevel || "intermediate"}
                onChange={(e) => upsertUser({ experienceLevel: e.target.value })}
                className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2"
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-zinc-500 block mb-1">Preferred Duration (minutes)</label>
              <input
                type="number"
                defaultValue={user?.preferredDuration || 45}
                onBlur={(e) => upsertUser({ preferredDuration: parseInt(e.target.value) || 45 })}
                className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2"
                style={{ fontSize: "16px" }}
              />
            </div>
            <div>
              <label className="text-xs text-zinc-500 block mb-1">Notes / Preferences</label>
              <textarea
                defaultValue={user?.notes || ""}
                onBlur={(e) => upsertUser({ notes: e.target.value })}
                placeholder="Any injuries, preferences, goals..."
                rows={3}
                className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 resize-none"
                style={{ fontSize: "16px" }}
              />
            </div>
          </div>
        </section>

        {/* Danger Zone */}
        {equipment && equipment.length > 0 && (
          <section>
            <button
              onClick={() => {
                if (confirm("Clear all equipment?")) clearAll();
              }}
              className="w-full py-3 text-red-400 text-sm"
            >
              Clear All Equipment
            </button>
          </section>
        )}
      </main>
    </div>
  );
}
