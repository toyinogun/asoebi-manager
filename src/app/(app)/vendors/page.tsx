"use client";

import { useCallback, useEffect, useState } from "react";
import { api, naira } from "@/lib/client-api";
import type { Vendor } from "@/lib/types";
import {
  Badge,
  Button,
  Card,
  DangerButton,
  ErrorNote,
  Input,
  PageHeader,
  Select,
  Stat,
} from "@/components/ui";

const CATEGORIES = [
  "CATERER",
  "MC",
  "DJ",
  "LIVE_BAND",
  "DECORATOR",
  "PHOTOGRAPHER",
  "MAKEUP",
  "OTHER",
] as const;

export default function VendorsPage() {
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [category, setCategory] = useState<string>("CATERER");
  const [budget, setBudget] = useState("");
  const [paid, setPaid] = useState("");

  const load = useCallback(async () => {
    try {
      setVendors(await api.get<Vendor[]>("/api/vendors"));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load vendors");
    }
  }, []);

  useEffect(() => {
    api
      .get<Vendor[]>("/api/vendors")
      .then(setVendors)
      .catch(() => setError("Failed to load vendors"));
  }, []);

  async function addVendor(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      await api.post("/api/vendors", {
        name,
        category,
        budgetNaira: Number(budget),
        paidNaira: paid === "" ? undefined : Number(paid),
      });
      setName("");
      setBudget("");
      setPaid("");
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to add vendor");
    }
  }

  async function remove(id: string) {
    setError(null);
    try {
      await api.delete(`/api/vendors/${id}`);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete vendor");
    }
  }

  const totalBudget = vendors.reduce((sum, v) => sum + v.budgetNaira, 0);
  const totalPaid = vendors.reduce((sum, v) => sum + v.paidNaira, 0);

  return (
    <div>
      <PageHeader title="Vendors & Budget" subtitle="Who is doing what, and what it costs." />

      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <Stat label="Total budget" value={naira(totalBudget)} />
        <Stat label="Paid out" value={naira(totalPaid)} />
        <Stat label="Outstanding" value={naira(totalBudget - totalPaid)} />
      </div>

      <Card className="mb-6">
        <h2 className="mb-3 font-medium text-stone-900">Add a vendor</h2>
        <form onSubmit={addVendor} className="flex flex-wrap items-end gap-3">
          <label className="flex flex-col gap-1 text-xs font-medium text-stone-600">
            Name
            <Input
              data-testid="vendor-name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Iya Basira Catering"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-stone-600">
            Category
            <Select
              data-testid="vendor-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c.replaceAll("_", " ")}
                </option>
              ))}
            </Select>
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-stone-600">
            Budget (₦)
            <Input
              data-testid="vendor-budget"
              type="number"
              min={0}
              required
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              className="w-36"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-stone-600">
            Paid so far (₦)
            <Input
              data-testid="vendor-paid"
              type="number"
              min={0}
              value={paid}
              onChange={(e) => setPaid(e.target.value)}
              className="w-36"
            />
          </label>
          <Button type="submit" data-testid="vendor-submit">
            Add vendor
          </Button>
        </form>
        <div className="mt-3">
          <ErrorNote message={error} />
        </div>
      </Card>

      <Card>
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs uppercase tracking-wide text-stone-500">
              <th className="py-2 pr-2 font-medium">Vendor</th>
              <th className="py-2 pr-2 font-medium">Category</th>
              <th className="py-2 pr-2 font-medium">Budget</th>
              <th className="py-2 pr-2 font-medium">Paid</th>
              <th className="py-2 pr-2 font-medium">Balance</th>
              <th className="py-2 font-medium" />
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {vendors.map((v) => (
              <tr key={v.id}>
                <td className="py-2 pr-2 font-medium text-stone-800">{v.name}</td>
                <td className="py-2 pr-2">
                  <Badge value={v.category} />
                </td>
                <td className="py-2 pr-2 text-stone-600">{naira(v.budgetNaira)}</td>
                <td className="py-2 pr-2 text-stone-600">{naira(v.paidNaira)}</td>
                <td className="py-2 pr-2 text-stone-600">
                  {naira(v.budgetNaira - v.paidNaira)}
                </td>
                <td className="py-2 text-right">
                  <DangerButton onClick={() => remove(v.id)}>Remove</DangerButton>
                </td>
              </tr>
            ))}
            {vendors.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-4 text-center text-stone-500">
                  No vendors yet.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
