"use client";
import { useEffect, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL;
if (!API_URL) {
  throw new Error("NEXT_PUBLIC_API_URL is not set");
}

export default function Home() {
  type Plant = {
    _id: string;
    name: string;
    species: string;
    wateringIntervalDays: number;
    lastWateredDate: string;
    nextWateringDate: string;
  };

  const [plants, setPlants] = useState<Plant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [showAddModal, setShowAddModal] = useState(false);

  function formatDate(date: string) {
    const dateOnly = date.slice(0, 10);
    return new Date(`${dateOnly}T12:00:00`).toLocaleDateString();
  }

  useEffect(() => {
    async function loadPlants() {
      try {
        const response = await fetch(`${API_URL}/api/plants`);
        if (!response.ok) throw new Error(`Request failed: ${response.status}`);
        setPlants(await response.json());
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not load plants.");
      } finally {
        setLoading(false);
      }
    }

    void loadPlants();
  }, []);

  async function createPlant(formData: FormData) {
    setSubmitting(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/api/plants`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.get("name"),
          species: formData.get("species"),
          wateringIntervalDays: Number(formData.get("wateringIntervalDays")),
          lastWateredDate: formData.get("lastWateredDate"),
        }),
      });

      if (!response.ok) throw new Error(`Request failed: ${response.status}`);

      const newPlant: Plant = await response.json();
      setPlants((current) => [...current, newPlant]);
      setShowAddModal(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not add plant.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex flex-col flex-1 items-center justify-center bg-zinc-50 font-sans dark:bg-black">
      <main className="flex flex-1 w-full max-w-3xl flex-col items-center  py-32 px-16 bg-white dark:bg-black sm:items-start">
        <div className="flex flex-col items-center gap-6 text-center sm:items-start sm:text-left">
          <h1 className="max-w-xs text-3xl font-semibold leading-10 tracking-tight text-black dark:text-zinc-50">
            Plant Tracker
          </h1>
          <p className="max-w-md text-lg leading-8 text-zinc-600 dark:text-zinc-400">
            Track your plants and never forget to water them again.
          </p>
        </div>
        <div className="w-full overflow-x-auto">
          {loading ? (
            // replace with better loading indicator
            "Loading"
          ) : plants.length === 0 ? (
            "No plants yet. Add your first plant to start tracking."
          ) : (
            <table
              aria-label="Plants"
              className="w-full min-w-[640px] border-collapse text-left text-sm"
            >
              <thead>
                <tr className="border-b border-zinc-300 dark:border-zinc-700">
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Name
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Species
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Watering interval
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Last watered
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Next watering
                  </th>
                </tr>
              </thead>
              <tbody>
                {error && <p role="alert">{error}</p>}
                {plants.map((plant) => (
                  <tr
                    key={plant._id}
                    className="border-b border-zinc-200 dark:border-zinc-700"
                  >
                    <th scope="row" className="px-4 py-3 font-medium">
                      {plant.name}
                    </th>
                    <td className="px-4 py-3">{plant.species}</td>
                    <td className="px-4 py-3">
                      Every {plant.wateringIntervalDays} days
                    </td>
                    <td className="px-4 py-3">
                      {formatDate(plant.lastWateredDate)}
                    </td>
                    <td className="px-4 py-3">
                      {formatDate(plant.nextWateringDate)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        <div>
          <button
            onClick={() => setShowAddModal(true)}
            type="button"
            className="rounded-lg bg-green-600 px-4 py-2 font-medium text-white hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
          >
            Add Plant
          </button>
        </div>
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="add-plant-title"
              className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl dark:bg-zinc-900"
            >
              <h2 id="add-plant-title" className="text-xl font-semibold">
                Add a plant
              </h2>

              <form action={createPlant} className="mt-4 space-y-4">
                <label className="block">
                  Plant name
                  <input
                    name="name"
                    required
                    className="mt-1 w-full rounded border p-2"
                  />
                </label>

                <label className="block">
                  Species
                  <input
                    name="species"
                    required
                    className="mt-1 w-full rounded border p-2"
                  />
                </label>

                <label className="block">
                  Watering interval (days)
                  <input
                    name="wateringIntervalDays"
                    type="number"
                    min="1"
                    defaultValue="7"
                    required
                    className="mt-1 w-full rounded border p-2"
                  />
                </label>

                <label className="block">
                  Last watered
                  <input
                    name="lastWateredDate"
                    type="date"
                    className="mt-1 w-full rounded border p-2"
                  />
                </label>

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="rounded px-4 py-2"
                  >
                    Cancel
                  </button>
                  <button
                    disabled={submitting}
                    type="submit"
                    className="rounded bg-green-600 px-4 py-2 text-white"
                  >
                    Add plant
                  </button>
                </div>
              </form>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
