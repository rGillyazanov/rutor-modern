import type { CommentForm } from "@/core/models/types/comment-form.types";

export type CommentEditorProps = {
  model: CommentForm;
  inline?: boolean;
  reply?: { text: string };
};
