"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "react-toastify";
import {
  ArrowUp,
  ArrowDown,
  ChevronsUp,
  GripVertical,
  Image as ImageIcon,
  RotateCcw,
  Save,
  Video,
} from "lucide-react";

import { ProjectsService } from "./projects.service";
import type { Project } from "./projects";

import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";

type Props = {
  projects: Project[];
  /** Called with the saved list so the parent table shows the same order */
  onSaved: (ordered: Project[]) => void;
};

function thumbOf(p: Project) {
  const m: any = p.images?.[0];
  const url: string = m?.url || m?.media?.url || "";
  const isVideo =
    m?.type === "video" ||
    (typeof m?.mime_type === "string" && m.mime_type.startsWith("video/"));
  return { url, isVideo };
}

export default function ProjectOrderCard({ projects, onSaved }: Props) {
  const [draft, setDraft] = useState<Project[]>(projects);
  const [saving, setSaving] = useState(false);
  const [dragId, setDragId] = useState<number | null>(null);
  const [overId, setOverId] = useState<number | null>(null);
  const [justMoved, setJustMoved] = useState<number | null>(null);
  const flashTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Reset the draft whenever the saved list changes (load / create / delete / save)
  useEffect(() => setDraft(projects), [projects]);

  const dirty = useMemo(
    () =>
      draft.length !== projects.length ||
      draft.some((p, i) => p.id !== projects[i]?.id),
    [draft, projects],
  );

  function flash(id: number) {
    setJustMoved(id);
    if (flashTimer.current) clearTimeout(flashTimer.current);
    flashTimer.current = setTimeout(() => setJustMoved(null), 900);
  }

  function move(from: number, to: number) {
    if (from === to || to < 0 || to >= draft.length) return;
    const next = draft.slice();
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    setDraft(next);
    flash(item.id);
  }

  async function save() {
    try {
      setSaving(true);
      await ProjectsService.reorderProjects(draft.map((p) => p.id));
      onSaved(draft);
      toast.success("Home page order saved");
    } catch (err: any) {
      toast.error(err?.message || "Failed to save order");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-4">
        <div>
          <CardTitle>Home Page Order</CardTitle>
          <p className="mt-1 text-sm text-muted-foreground">
            Visitors see projects in this order, <strong>#1 first</strong>.
            Drag a row by its handle, or use the arrows, then press{" "}
            <strong>Save order</strong>.
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {dirty && (
            <Badge className="bg-amber-100 text-amber-800 hover:bg-amber-100">
              Unsaved changes
            </Badge>
          )}
          <Button
            variant="outline"
            onClick={() => setDraft(projects)}
            disabled={!dirty || saving}
          >
            <RotateCcw className="mr-2 h-4 w-4" /> Reset
          </Button>
          <Button onClick={save} disabled={!dirty || saving}>
            <Save className="mr-2 h-4 w-4" />
            {saving ? "Saving..." : "Save order"}
          </Button>
        </div>
      </CardHeader>

      <CardContent>
        {draft.length < 2 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            Add at least two projects to set an order.
          </p>
        ) : (
          <ol className="space-y-2">
            {draft.map((p, i) => {
              const { url, isVideo } = thumbOf(p);
              const isDragging = dragId === p.id;
              const isOver = overId === p.id && dragId !== p.id;
              return (
                <li
                  key={p.id}
                  draggable={!saving}
                  onDragStart={(e) => {
                    setDragId(p.id);
                    e.dataTransfer.effectAllowed = "move";
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    if (overId !== p.id) setOverId(p.id);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    const from = draft.findIndex((x) => x.id === dragId);
                    if (from >= 0) move(from, i);
                    setDragId(null);
                    setOverId(null);
                  }}
                  onDragEnd={() => {
                    setDragId(null);
                    setOverId(null);
                  }}
                  className={[
                    "flex items-center gap-3 rounded-lg border bg-card p-2 pr-3 transition-all",
                    isDragging ? "opacity-40" : "",
                    isOver ? "border-[#F68620] ring-2 ring-[#F68620]/40" : "",
                    justMoved === p.id ? "bg-orange-50 border-[#F68620]" : "",
                  ].join(" ")}
                >
                  <span
                    className="cursor-grab text-muted-foreground active:cursor-grabbing"
                    title="Drag to reorder"
                    aria-hidden
                  >
                    <GripVertical className="h-5 w-5" />
                  </span>

                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F68620] text-sm font-bold text-white">
                    {i + 1}
                  </span>

                  {url ? (
                    isVideo ? (
                      <div className="relative h-12 w-16 shrink-0">
                        <video
                          src={url}
                          muted
                          playsInline
                          preload="metadata"
                          className="h-12 w-16 rounded border bg-black object-cover"
                        />
                        <Video className="absolute bottom-0.5 right-0.5 h-3 w-3 text-white drop-shadow" />
                      </div>
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={url}
                        alt=""
                        className="h-12 w-16 shrink-0 rounded border object-cover"
                      />
                    )
                  ) : (
                    <div className="flex h-12 w-16 shrink-0 items-center justify-center rounded border bg-muted text-muted-foreground">
                      <ImageIcon className="h-5 w-5" />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{p.title}</p>
                    {p.category?.title && (
                      <p className="truncate text-xs text-muted-foreground">
                        {p.category.title}
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      title="Move to top"
                      aria-label={`Move ${p.title} to top`}
                      disabled={i === 0 || saving}
                      onClick={() => move(i, 0)}
                    >
                      <ChevronsUp className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      title="Move up"
                      aria-label={`Move ${p.title} up`}
                      disabled={i === 0 || saving}
                      onClick={() => move(i, i - 1)}
                    >
                      <ArrowUp className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      title="Move down"
                      aria-label={`Move ${p.title} down`}
                      disabled={i === draft.length - 1 || saving}
                      onClick={() => move(i, i + 1)}
                    >
                      <ArrowDown className="h-4 w-4" />
                    </Button>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </CardContent>
    </Card>
  );
}
