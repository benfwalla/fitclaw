"use client";

import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation, useAction } from "convex/react";
import { api } from "../../convex/_generated/api";
import {
  PaperPlaneTilt,
  Barbell,
  GearSix,
  Lightning,
  SpinnerGap,
  ChatCircle,
  ListBullets,
  Clock,
  Fire,
} from "@phosphor-icons/react";
import Link from "next/link";

export default function Home() {
  const chatHistory = useQuery(api.chat.getAll);
  const currentWorkout = useQuery(api.workouts.getCurrentWorkout);
  const equipment = useQuery(api.equipment.list);
  const recentWorkouts = useQuery(api.workouts.list, { limit: 5 });
  
  const chatAction = useAction(api.workoutAi.chat);
  const generateWorkout = useAction(api.workoutAi.generateWorkout);
  const startWorkout = useMutation(api.workouts.startWorkout);

  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeTab, setActiveTab] = useState<"chat" | "workouts" | "settings">("chat");
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory]);

  const handleSend = async () => {
    if (!message.trim() || isLoading) return;
    
    const msg = message;
    setMessage("");
    setIsLoading(true);
    
    try {
      await chatAction({ message: msg });
    } catch (err) {
      console.error("Chat error:", err);
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleGenerateWorkout = async () => {
    setIsGenerating(true);
    try {
      const result = await generateWorkout({ request: undefined });
      const workout = result as {
        error?: string;
        exercises?: Array<{
          name: string;
          muscleGroups: string[];
          targetSets: number;
          targetReps: string;
          suggestedWeight?: number;
        }>;
        notes?: string;
      };
      if (workout && !workout.error && workout.exercises) {
        // Start the workout
        await startWorkout({
          exercises: workout.exercises.map((e) => ({
            name: e.name,
            muscleGroups: e.muscleGroups,
            targetSets: e.targetSets,
            targetReps: e.targetReps,
            suggestedWeight: e.suggestedWeight,
          })),
          notes: workout.notes,
        });
      }
    } catch (err) {
      console.error("Generate error:", err);
    } finally {
      setIsGenerating(false);
    }
  };

  const hasEquipment = equipment && equipment.length > 0;

  return (
    <div className="h-screen flex flex-col safe-top">
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-3 border-b border-zinc-800">
        <div className="flex items-center gap-2">
          <Barbell size={24} weight="bold" className="text-green-500" />
          <h1 className="text-lg font-bold">FitClaw</h1>
        </div>
        
        {currentWorkout && (
          <Link
            href="/workout"
            className="flex items-center gap-1.5 px-3 py-1.5 bg-green-500/20 text-green-400 rounded-full text-sm font-medium"
          >
            <Fire size={16} weight="fill" />
            In Progress
          </Link>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {activeTab === "chat" && (
          <>
            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
              {!chatHistory || chatHistory.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center px-4">
                  <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center mb-4">
                    <Barbell size={32} className="text-green-500" />
                  </div>
                  <h2 className="text-xl font-bold mb-2">Hey! I'm FitClaw</h2>
                  <p className="text-zinc-400 text-sm max-w-xs mb-6">
                    Your AI workout buddy. Tell me about your gym, your goals, or ask me to generate today's workout.
                  </p>
                  
                  {!hasEquipment && (
                    <Link
                      href="/settings"
                      className="flex items-center gap-2 px-4 py-2 bg-zinc-800 rounded-lg text-sm"
                    >
                      <GearSix size={18} />
                      Set up your equipment first
                    </Link>
                  )}
                  
                  <div className="grid grid-cols-1 gap-2 mt-4 w-full max-w-xs">
                    <QuickPrompt
                      text="Generate today's workout"
                      onClick={() => {
                        setMessage("Generate a workout for today");
                        inputRef.current?.focus();
                      }}
                    />
                    <QuickPrompt
                      text="I'm at a hotel gym"
                      onClick={() => {
                        setMessage("I'm at a hotel gym with limited equipment. What should I do?");
                        inputRef.current?.focus();
                      }}
                    />
                    <QuickPrompt
                      text="What should I train today?"
                      onClick={() => {
                        setMessage("Based on my recent workouts, what should I train today?");
                        inputRef.current?.focus();
                      }}
                    />
                  </div>
                </div>
              ) : (
                <>
                  {chatHistory.map((msg, i) => (
                    <div
                      key={msg._id}
                      className={`message-enter flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[85%] px-4 py-2.5 rounded-2xl ${
                          msg.role === "user"
                            ? "bg-green-500 text-black rounded-br-md"
                            : "bg-zinc-800 text-zinc-100 rounded-bl-md"
                        }`}
                      >
                        <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                      </div>
                    </div>
                  ))}
                  
                  {isLoading && (
                    <div className="flex justify-start">
                      <div className="bg-zinc-800 px-4 py-3 rounded-2xl rounded-bl-md">
                        <SpinnerGap size={20} className="animate-spin text-zinc-400" />
                      </div>
                    </div>
                  )}
                  
                  <div ref={messagesEndRef} />
                </>
              )}
            </div>

            {/* Quick Action */}
            {hasEquipment && !currentWorkout && (
              <div className="px-4 pb-2">
                <button
                  onClick={handleGenerateWorkout}
                  disabled={isGenerating}
                  className="w-full flex items-center justify-center gap-2 py-3 bg-green-500/20 text-green-400 rounded-xl font-medium disabled:opacity-50"
                >
                  {isGenerating ? (
                    <>
                      <SpinnerGap size={20} className="animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Lightning size={20} weight="fill" />
                      Generate Today's Workout
                    </>
                  )}
                </button>
              </div>
            )}

            {/* Input */}
            <div className="px-4 pb-4 safe-bottom">
              <div className="flex items-center gap-2 bg-zinc-800 rounded-xl px-4 py-2">
                <input
                  ref={inputRef}
                  type="text"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSend()}
                  placeholder="Ask me anything..."
                  className="flex-1 bg-transparent text-base py-2 placeholder:text-zinc-500"
                  style={{ fontSize: "16px" }}
                />
                <button
                  onClick={handleSend}
                  disabled={!message.trim() || isLoading}
                  className="p-2 bg-green-500 rounded-lg disabled:opacity-50 disabled:bg-zinc-700"
                >
                  <PaperPlaneTilt size={20} weight="fill" className="text-black" />
                </button>
              </div>
            </div>
          </>
        )}

        {activeTab === "workouts" && (
          <div className="flex-1 overflow-y-auto px-4 py-4">
            <h2 className="text-lg font-bold mb-4">Recent Workouts</h2>
            {!recentWorkouts || recentWorkouts.length === 0 ? (
              <div className="text-center py-12 text-zinc-500">
                <Clock size={40} className="mx-auto mb-3 opacity-50" />
                <p>No workouts yet</p>
                <p className="text-sm mt-1">Complete a workout to see it here</p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentWorkouts.map((workout) => (
                  <Link
                    key={workout._id}
                    href={`/workout/${workout._id}`}
                    className="block card"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold">{workout.name || "Workout"}</h3>
                        <p className="text-sm text-zinc-400">{workout.date}</p>
                      </div>
                      {workout.duration && (
                        <span className="text-sm text-zinc-500">{workout.duration}m</span>
                      )}
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1">
                      {[...new Set(workout.exercises.flatMap((e) => e.muscleGroups))].map((m) => (
                        <span key={m} className="text-xs px-2 py-0.5 bg-zinc-700 rounded-full">
                          {m}
                        </span>
                      ))}
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "settings" && (
          <div className="flex-1 overflow-y-auto px-4 py-4">
            <Link href="/settings" className="block card mb-3">
              <div className="flex items-center gap-3">
                <GearSix size={24} className="text-zinc-400" />
                <div>
                  <h3 className="font-semibold">Equipment & Profile</h3>
                  <p className="text-sm text-zinc-400">
                    {equipment?.length || 0} items configured
                  </p>
                </div>
              </div>
            </Link>
          </div>
        )}
      </main>

      {/* Bottom Navigation */}
      <nav className="flex items-center justify-around border-t border-zinc-800 py-2 safe-bottom">
        <NavButton
          icon={<ChatCircle size={24} weight={activeTab === "chat" ? "fill" : "regular"} />}
          label="Chat"
          active={activeTab === "chat"}
          onClick={() => setActiveTab("chat")}
        />
        <NavButton
          icon={<ListBullets size={24} weight={activeTab === "workouts" ? "fill" : "regular"} />}
          label="History"
          active={activeTab === "workouts"}
          onClick={() => setActiveTab("workouts")}
        />
        <NavButton
          icon={<GearSix size={24} weight={activeTab === "settings" ? "fill" : "regular"} />}
          label="Settings"
          active={activeTab === "settings"}
          onClick={() => setActiveTab("settings")}
        />
      </nav>
    </div>
  );
}

function NavButton({
  icon,
  label,
  active,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center gap-0.5 px-6 py-1 ${
        active ? "text-green-500" : "text-zinc-500"
      }`}
    >
      {icon}
      <span className="text-xs">{label}</span>
    </button>
  );
}

function QuickPrompt({ text, onClick }: { text: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="text-left px-4 py-3 bg-zinc-800/50 border border-zinc-700 rounded-lg text-sm text-zinc-300 hover:bg-zinc-800 transition"
    >
      {text}
    </button>
  );
}
