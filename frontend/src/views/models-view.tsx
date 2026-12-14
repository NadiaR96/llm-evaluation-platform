"use client";

import { useEffect, useState } from "react";
import type { components } from "@/lib/api/generated/openapi";
import { addModel, deleteModel, getModels } from "@/lib/api/endpoints";
import { Card } from "@/components/ui/card";
import { StatusPill } from "@/components/ui/status-pill";
import { Table, Td, Th } from "@/components/ui/table";

type ModelConfig = components["schemas"]["ModelConfig"];
const BUILTIN_ALIASES = new Set(["small", "default", "quality"]);

export function ModelsView() {
  const [models, setModels] = useState<ModelConfig[]>([]);
  const [alias, setAlias] = useState("");
  const [modelId, setModelId] = useState("");
  const [costPer1k, setCostPer1k] = useState("0.01");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = async () => {
    setLoading(true);
    try {
      const list = await getModels();
      setModels(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load models.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void refresh();
  }, []);

  const onAdd = async (event: React.SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await addModel({
        alias: alias.trim(),
        model_id: modelId.trim(),
        cost_per_1k_tokens: Number(costPer1k) || 0.01,
      });
      setAlias("");
      setModelId("");
      setCostPer1k("0.01");
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to register model.");
    } finally {
      setSaving(false);
    }
  };

  const onDelete = async (targetAlias: string) => {
    setError(null);
    try {
      await deleteModel(targetAlias);
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete model.");
    }
  };

  return (
    <div className="space-y-5">
      <Card
        title="Register Model"
        subtitle="Add a Hugging Face model ID and token rate via POST /models."
      >
        <form className="grid gap-4 md:grid-cols-4" onSubmit={onAdd}>
          <label className="grid gap-1">
            <span className="text-sm font-medium">Alias</span>
            <input
              placeholder="e.g. qwen-1.5b"
              className="rounded-lg border border-[var(--line)] bg-[var(--surface)] p-2"
              value={alias}
              onChange={(e) => setAlias(e.target.value)}
              required
            />
          </label>
          <label className="grid gap-1 md:col-span-2">
            <span className="text-sm font-medium">Hugging Face Model ID</span>
            <input
              placeholder="e.g. Qwen/Qwen2.5-1.5B-Instruct"
              className="rounded-lg border border-[var(--line)] bg-[var(--surface)] p-2"
              value={modelId}
              onChange={(e) => setModelId(e.target.value)}
              required
            />
          </label>
          <label className="grid gap-1">
            <span className="text-sm font-medium">Cost / 1k Tokens ($)</span>
            <input
              type="number"
              step="0.0001"
              min="0"
              className="rounded-lg border border-[var(--line)] bg-[var(--surface)] p-2"
              value={costPer1k}
              onChange={(e) => setCostPer1k(e.target.value)}
              required
            />
          </label>
          <div className="md:col-span-4">
            <button
              type="submit"
              disabled={saving || !alias.trim() || !modelId.trim()}
              className="rounded-lg bg-[var(--ink)] px-4 py-2 font-semibold !text-white disabled:opacity-50"
            >
              {saving ? "Registering..." : "Add Model"}
            </button>
          </div>
          {error && <p className="md:col-span-4 rounded-lg bg-[var(--risk)]/10 p-2 text-sm text-[var(--risk)]">{error}</p>}
        </form>
      </Card>

      <Card
        title="Registered Models"
        subtitle="Active model registry exposed via GET /models and DELETE /models/{alias}."
      >
        {loading ? (
          <p className="text-sm text-[var(--ink-muted)]">Loading models...</p>
        ) : (
          <Table>
            <thead>
              <tr>
                <Th>Alias</Th>
                <Th>Model ID</Th>
                <Th>Cost / 1k Tokens</Th>
                <Th>Type</Th>
                <Th>Actions</Th>
              </tr>
            </thead>
            <tbody>
              {models.map((item) => {
                const isBuiltin = BUILTIN_ALIASES.has(item.alias);
                return (
                  <tr key={item.alias}>
                    <Td className="font-semibold">{item.alias}</Td>
                    <Td className="font-mono text-xs">{item.model_id}</Td>
                    <Td>${(item.cost_per_1k_tokens ?? 0).toFixed(4)}</Td>
                    <Td>
                      <StatusPill
                        tone={isBuiltin ? "quality" : "speed"}
                        label={isBuiltin ? "Default" : "Custom"}
                      />
                    </Td>
                    <Td>
                      {isBuiltin ? (
                        <span className="text-xs text-[var(--ink-muted)]">Protected</span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => void onDelete(item.alias)}
                          className="rounded-md border border-[var(--risk)] px-2.5 py-1 text-xs font-medium text-[var(--risk)] hover:bg-[var(--risk)]/10"
                        >
                          Delete
                        </button>
                      )}
                    </Td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        )}
      </Card>
    </div>
  );
}
