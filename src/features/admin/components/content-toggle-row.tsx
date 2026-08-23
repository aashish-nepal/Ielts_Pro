"use client";

import { useTransition } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Mic, Pencil, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { deleteContent, toggleContentStatus } from "@/server/actions/admin";

type ContentKind =
  | "test"
  | "writingPrompt"
  | "speakingPrompt"
  | "blogPost"
  | "vocabularyWord"
  | "grammarLesson";

const EDIT_HREF: Partial<Record<ContentKind, string>> = {
  test: "/admin/content/edit-test",
  writingPrompt: "/admin/content/edit-writing-prompt",
  speakingPrompt: "/admin/content/edit-speaking-prompt",
};

export function ContentToggleRow({
  kind,
  id,
  title,
  subtitle,
  status,
  needsAudio,
}: {
  kind: ContentKind;
  id: string;
  title: string;
  subtitle?: string;
  status: string;
  needsAudio?: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const [deleting, startDeleteTransition] = useTransition();

  function handleToggle(checked: boolean) {
    startTransition(async () => {
      const result = await toggleContentStatus(kind, id, checked ? "PUBLISHED" : "DRAFT");
      if (!result.ok) toast.error(result.error);
    });
  }

  function handleDelete() {
    startDeleteTransition(async () => {
      const result = await deleteContent(kind, id);
      if (!result.ok) toast.error(result.error);
    });
  }

  const editHref = EDIT_HREF[kind];

  return (
    <div className="flex items-center justify-between rounded-lg border border-border p-3">
      <div>
        <p className="text-sm font-medium">{title}</p>
        {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-3">
        <Badge variant={status === "PUBLISHED" ? "default" : "secondary"}>{status}</Badge>
        {needsAudio ? (
          <Button size="sm" variant="outline" asChild>
            <Link href={`/admin/content/test-audio/${id}`}>
              <Mic className="size-4" /> Needs audio
            </Link>
          </Button>
        ) : (
          <Switch checked={status === "PUBLISHED"} disabled={pending} onCheckedChange={handleToggle} />
        )}
        {editHref && (
          <Button size="icon" variant="ghost" asChild>
            <Link href={`${editHref}/${id}`} aria-label="Edit">
              <Pencil className="size-4" />
            </Link>
          </Button>
        )}
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button
              size="icon"
              variant="ghost"
              disabled={deleting}
              className="text-destructive hover:text-destructive"
              aria-label="Delete"
            >
              <Trash2 className="size-4" />
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete &ldquo;{title}&rdquo;?</AlertDialogTitle>
              <AlertDialogDescription>
                This permanently removes it. If it already has student submissions or attempts
                attached, deletion is blocked — unpublish it instead.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleDelete}
                className="bg-destructive text-white hover:bg-destructive/90"
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}
