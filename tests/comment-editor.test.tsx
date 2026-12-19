// @vitest-environment jsdom
import { cleanup, fireEvent, render } from "@testing-library/react";
import { useEffect } from "react";
import { afterEach, expect, it, vi } from "vitest";

import { readCommentForm } from "@/core/site/services/read-comment-form";
import { CommentInput } from "@/features/release/components/CommentEditor/CommentInput";
import { sendComment } from "@/features/release/components/CommentEditor/lib/send-comment";

vi.mock("@lexical/react/LexicalComposer", () => ({
  LexicalComposer: ({
    initialConfig,
  }: {
    initialConfig: { onError: () => void };
  }): null => {
    useEffect(() => initialConfig.onError(), [initialConfig]);
    return null;
  },
}));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function readForm(extra: string, action = "/comment/12/") {
  const content = document.createElement("div");
  content.innerHTML =
    '<form method="post" action="' +
    action +
    '"><textarea id="textarea1" name="text">Тест</textarea>' +
    extra +
    "</form>";
  return readCommentForm({ content, path: "/comment/12", title: "Тест" });
}

it("retains the original page for a foreign action, unexpected fields or disabled submission", () => {
  expect(
    readForm("<button>OK</button>", "https://example.org/comment/12")
  ).toBeUndefined();
  expect(readForm('<input type="text"><button>OK</button>')).toBeUndefined();
  expect(readForm("<button disabled>OK</button>")).toBeUndefined();
  expect(readForm('<input type="radio"><button>OK</button>')).toBeUndefined();
});

it("preserves the current draft if the Lexical editor cannot initialize", () => {
  const update = vi.fn();
  const ui = render(<CommentInput initial="Черновик" update={update} />);
  const editor = ui.getByRole("textbox") as HTMLTextAreaElement;
  expect(editor.value).toBe("Черновик");
  fireEvent.change(editor, { target: { value: "Новый текст" } });
  expect(update).toHaveBeenCalledWith("Новый текст");
});

it("stops a submission when the text changes during validation or the tracker returns an error page", async () => {
  const model = readForm("<button>OK</button>");
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockResolvedValueOnce(new Response("1"))
      .mockResolvedValueOnce(new Response("<html>error</html>"))
  );
  const result = sendComment(model);
  model.source.value = "Другое сообщение";
  expect(await result).toContain("Текст изменился");
  await expect(sendComment(model)).rejects.toThrow("filter");
  expect(document.querySelector("form")).toBeNull();
});
