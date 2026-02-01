"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import {
  ArrowLeft,
  Check,
  Plus,
  X,
  Timer,
  Fire,
  Trophy,
} from "@phosphor-icons/react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function ActiveWorkoutPage() {
  const router = useRouter();
  const currentWorkout = useQuery(api.workouts.getCurrentWorkout);
  const logSet = useMutation(api.workouts.logSet);
  const finishWorkout = useMutation(api.workouts.finishWorkout);
  const cancelWorkout = useMutation(api.workouts.cancelWorkout);

  const [activeExercise, setActiveExercise] = useState(0);
  const [reps, setReps] = useState("");
  const [weight, setWeight] = useState("");
  const [showFinish, setShowFinish] = useState(false);
  const [workoutName, setWorkoutName] = useState("");

  if (!currentWorkout) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 safe-top">
        <p className="text-zinc-400 mb-4">No active workout</p>
        <Link href="/" className="btn-primary">
          Go Back
        </Link>
      </div>
    );
  }

  const exercise = currentWorkout.exercises[activeExercise];
  const elapsed = Math.round((Date.now() - currentWorkout.startedAt) / 60000);
  const completedSets = exercise.completedSets.length;
  const totalExercises = currentWorkout.exercises.length;
  const allDone = currentWorkout.exercises.every(
    (e) => e.completedSets.length >= e.targetSets
  );

  const handleLogSet = async () => {
    const r = parseInt(reps);
    const w = weight ? parseFloat(weight) : undefined;
    if (!r || r <= 0) return;

    await logSet({
      exerciseIndex: activeExercise,
      reps: r,
      weight: w,
    });

    setReps("");
    setWeight("");
  };

  const handleFinish = async () => {
    const id = await finishWorkout({ name: workoutName || undefined });
    router.push("/");
  };

  const handleCancel = async () => {
    if (confirm("Cancel this workout? Progress will be lost.")) {
      await cancelWorkout();
      router.push("/");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-zinc-950 safe-top">
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-3 border-b border-zinc-800">
        <button onClick={handleCancel} className="p-2 -ml-2">
          <X size={24} />
        </button>
        <div className="flex items-center gap-2 text-sm">
          <Timer size={18} className="text-zinc-400" />
          <span>{elapsed}m</span>
        </div>
        <button
          onClick={() => setShowFinish(true)}
          className="px-3 py-1.5 bg-green-500 text-black rounded-lg font-medium text-sm"
        >
          Finish
        </button>
      </header>

      {/* Exercise Tabs */}
      <div className="flex overflow-x-auto border-b border-zinc-800 px-2">
        {currentWorkout.exercises.map((ex, i) => {
          const done = ex.completedSets.length >= ex.targetSets;
          return (
            <button
              key={i}
              onClick={() => setActiveExercise(i)}
              className={`flex-shrink-0 px-4 py-3 text-sm border-b-2 transition ${
                i === activeExercise
                  ? "border-green-500 text-white"
                  : done
                  ? "border-transparent text-green-500"
                  : "border-transparent text-zinc-500"
              }`}
            >
              {done && <Check size={14} weight="bold" className="inline mr-1" />}
              {i + 1}
            </button>
          );
        })}
      </div>

      {/* Main Content */}
      <main className="flex-1 px-4 py-6 space-y-6">
        {/* Current Exercise */}
        <div className="text-center">
          <h2 className="text-2xl font-bold">{exercise.name}</h2>
          <p className="text-zinc-400 text-sm mt-1">
            {exercise.muscleGroups.join(", ")}
          </p>
          <div className="mt-3 flex items-center justify-center gap-4 text-sm">
            <span className="text-zinc-400">
              Target: {exercise.targetSets} × {exercise.targetReps}
            </span>
            {exercise.suggestedWeight && (
              <span className="text-green-400">~{exercise.suggestedWeight} lbs</span>
            )}
          </div>
        </div>

        {/* Completed Sets */}
        <div className="space-y-2">
          {exercise.completedSets.map((set, i) => (
            <div
              key={i}
              className="flex items-center justify-between py-3 px-4 bg-zinc-800 rounded-lg"
            >
              <span className="text-zinc-400">Set {i + 1}</span>
              <span className="font-medium">
                {set.reps} reps {set.weight ? `@ ${set.weight} lbs` : ""}
              </span>
            </div>
          ))}

          {completedSets < exercise.targetSets && (
            <div className="py-3 px-4 border-2 border-dashed border-zinc-700 rounded-lg text-center text-zinc-500 text-sm">
              Set {completedSets + 1} of {exercise.targetSets}
            </div>
          )}
        </div>

        {/* Log Set Form */}
        {completedSets < exercise.targetSets && (
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-zinc-500 block mb-1">Reps</label>
                <input
                  type="number"
                  value={reps}
                  onChange={(e) => setReps(e.target.value)}
                  placeholder={exercise.targetReps.split("-")[0]}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-3 text-center text-xl font-bold"
                  style={{ fontSize: "20px" }}
                />
              </div>
              <div>
                <label className="text-xs text-zinc-500 block mb-1">Weight (lbs)</label>
                <input
                  type="number"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  placeholder={exercise.suggestedWeight?.toString() || "0"}
                  className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-3 text-center text-xl font-bold"
                  style={{ fontSize: "20px" }}
                />
              </div>
            </div>
            <button
              onClick={handleLogSet}
              disabled={!reps}
              className="w-full btn-primary flex items-center justify-center gap-2"
            >
              <Plus size={20} weight="bold" />
              Log Set
            </button>
          </div>
        )}

        {/* Exercise Done */}
        {completedSets >= exercise.targetSets && (
          <div className="text-center py-4">
            <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-3">
              <Trophy size={32} className="text-green-500" />
            </div>
            <p className="text-green-400 font-medium">Exercise Complete!</p>
            {activeExercise < totalExercises - 1 && (
              <button
                onClick={() => setActiveExercise(activeExercise + 1)}
                className="mt-4 px-6 py-2 bg-zinc-800 rounded-lg text-sm"
              >
                Next Exercise →
              </button>
            )}
          </div>
        )}
      </main>

      {/* Progress Bar */}
      <div className="px-4 pb-4 safe-bottom">
        <div className="flex items-center gap-3">
          <div className="flex-1 h-2 bg-zinc-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-green-500 transition-all"
              style={{
                width: `${
                  (currentWorkout.exercises.reduce(
                    (acc, e) => acc + Math.min(e.completedSets.length, e.targetSets),
                    0
                  ) /
                    currentWorkout.exercises.reduce((acc, e) => acc + e.targetSets, 0)) *
                  100
                }%`,
              }}
            />
          </div>
          <span className="text-sm text-zinc-400">
            {currentWorkout.exercises.reduce(
              (acc, e) => acc + Math.min(e.completedSets.length, e.targetSets),
              0
            )}
            /{currentWorkout.exercises.reduce((acc, e) => acc + e.targetSets, 0)} sets
          </span>
        </div>
      </div>

      {/* Finish Modal */}
      {showFinish && (
        <div className="fixed inset-0 bg-black/80 flex items-end justify-center z-50">
          <div className="bg-zinc-900 w-full max-w-lg rounded-t-2xl p-6 safe-bottom">
            <h3 className="text-xl font-bold mb-4">Finish Workout</h3>
            <input
              type="text"
              value={workoutName}
              onChange={(e) => setWorkoutName(e.target.value)}
              placeholder="Workout name (optional)"
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-3 mb-4"
              style={{ fontSize: "16px" }}
            />
            <div className="flex gap-3">
              <button
                onClick={() => setShowFinish(false)}
                className="flex-1 py-3 bg-zinc-800 rounded-lg"
              >
                Cancel
              </button>
              <button onClick={handleFinish} className="flex-1 btn-primary">
                <Fire size={20} weight="fill" className="inline mr-1" />
                Save Workout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
