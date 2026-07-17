"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/client-api";
import type { ChecklistTask } from "@/lib/types";
import {
  Button,
  Card,
  DangerButton,
  EmptyState,
  ErrorNote,
  Input,
  LoadingRows,
  PageHeader,
} from "@/components/ui";

const STARTER_TASKS = [
  "Set wedding date with both families",
  "Agree bride price list with the family",
  "Book traditional engagement venue",
  "Order aso-ebi fabric for both families",
  "Book caterer and confirm menu tasting",
  "Print and share invitation cards",
  "Confirm MC, DJ and live band",
  "Order souvenirs for guests",
];

export default function ChecklistPage() {
  const [tasks, setTasks] = useState<ChecklistTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [dueDate, setDueDate] = useState("");

  const load = useCallback(async () => {
    try {
      setTasks(await api.get<ChecklistTask[]>("/api/checklist"));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load checklist");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    api
      .get<ChecklistTask[]>("/api/checklist")
      .then(setTasks)
      .catch(() => setError("Failed to load checklist"))
      .finally(() => setLoading(false));
  }, []);

  async function addTask(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await api.post("/api/checklist", {
        title,
        dueDate: dueDate ? new Date(dueDate).toISOString() : null,
      });
      setTitle("");
      setDueDate("");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add task");
    }
  }

  async function toggle(task: ChecklistTask) {
    setError(null);
    try {
      await api.patch(`/api/checklist/${task.id}`, { completed: !task.completed });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update task");
    }
  }

  async function remove(id: string) {
    setError(null);
    try {
      await api.delete(`/api/checklist/${id}`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete task");
    }
  }

  async function addStarterTasks() {
    setError(null);
    try {
      await Promise.all(
        STARTER_TASKS.map((t) => api.post("/api/checklist", { title: t })),
      );
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add starter tasks");
    }
  }

  const done = tasks.filter((t) => t.completed).length;
  const pct = tasks.length === 0 ? 0 : Math.round((done / tasks.length) * 100);

  return (
    <div>
      <PageHeader
        title="Wedding Checklist"
        subtitle={`${done} of ${tasks.length} tasks done · ${pct}% ready`}
      />

      <Card className="mb-6">
        <div className="flex items-center justify-between gap-4">
          <p className="text-sm font-medium text-stone-700">Planning progress</p>
          <p data-testid="checklist-percent" className="text-sm font-semibold text-emerald-900">
            {pct}%
          </p>
        </div>
        <div
          role="progressbar"
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Checklist progress"
          className="mt-2 h-2 overflow-hidden rounded-full bg-stone-200"
        >
          <div
            className="h-full rounded-full bg-emerald-700 transition-all"
            style={{ width: `${pct}%` }}
          />
        </div>
      </Card>

      <Card className="mb-6">
        <h2 className="mb-3 font-medium text-stone-900">Add a task</h2>
        <form onSubmit={addTask} className="flex flex-wrap items-end gap-3">
          <label className="flex min-w-0 grow flex-col gap-1 text-xs font-medium text-stone-600">
            Task
            <Input
              data-testid="task-title"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Book the live band"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-stone-600">
            Due date
            <Input
              data-testid="task-due"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />
          </label>
          <Button type="submit" data-testid="task-submit">
            Add task
          </Button>
        </form>
        <div className="mt-3">
          <ErrorNote message={error} />
        </div>
      </Card>

      {loading ? (
        <LoadingRows rows={5} />
      ) : tasks.length === 0 ? (
        <EmptyState
          title="Your checklist is empty"
          hint="Start from the classic Nigerian wedding to-do list — from the bride price list to the souvenirs."
          action={
            <Button type="button" onClick={addStarterTasks} data-testid="starter-tasks">
              Add starter tasks
            </Button>
          }
        />
      ) : (
        <Card>
          <ul className="divide-y divide-stone-100">
            {tasks.map((t) => (
              <li key={t.id} className="flex items-center gap-3 py-3">
                <input
                  type="checkbox"
                  data-testid={`task-toggle-${t.id}`}
                  className="size-4 shrink-0 accent-emerald-700"
                  checked={t.completed}
                  onChange={() => toggle(t)}
                  aria-label={`Mark "${t.title}" as ${t.completed ? "not done" : "done"}`}
                />
                <div className="min-w-0 flex-1">
                  <p
                    className={`truncate text-sm ${
                      t.completed ? "text-stone-400 line-through" : "text-stone-800"
                    }`}
                  >
                    {t.title}
                  </p>
                  {t.dueDate ? (
                    <p className="text-xs text-stone-500">
                      Due{" "}
                      {new Date(t.dueDate).toLocaleDateString("en-NG", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                  ) : null}
                </div>
                <DangerButton onClick={() => remove(t.id)}>Remove</DangerButton>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
