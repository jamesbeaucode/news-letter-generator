import { useEditor, useEditorState, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { firstHeadingText, normalizeEditorHtml } from "@/lib/editor-html";

type EditorIntroFieldProps = {
  value: string | null;
  onChange: (html: string, title: string) => void;
};

function ToolbarButton({
  active,
  label,
  onClick,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <Button
      type="button"
      size="sm"
      variant={active ? "default" : "outline"}
      onMouseDown={(event) => event.preventDefault()}
      onClick={onClick}
    >
      {label}
    </Button>
  );
}

export function EditorIntroField({ value, onChange }: EditorIntroFieldProps) {
  const onChangeRef = useRef(onChange);
  const emittedHtml = useRef<string | null>(null);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  const editor = useEditor({
    immediatelyRender: true,
    extensions: [
      StarterKit.configure({
        blockquote: false,
        code: false,
        codeBlock: false,
        heading: { levels: [1, 2] },
        horizontalRule: false,
        link: false,
        strike: false,
        underline: false,
      }),
    ],
    content: value?.trim() ? value : "<p></p>",
    editorProps: {
      attributes: {
        "aria-label": "Editor intro",
      },
    },
    onUpdate: ({ editor: current }) => {
      const html = normalizeEditorHtml(current.getHTML());
      emittedHtml.current = html;
      onChangeRef.current(html, firstHeadingText(html));
    },
  });

  const toolbar = useEditorState({
    editor,
    selector: ({ editor: current }) => ({
      bold: current.isActive("bold"),
      italic: current.isActive("italic"),
      h1: current.isActive("heading", { level: 1 }),
      h2: current.isActive("heading", { level: 2 }),
    }),
  });

  useEffect(() => {
    const next = value ?? "";
    if (next === emittedHtml.current) return;
    const current = normalizeEditorHtml(editor.getHTML());
    if (current === next) {
      emittedHtml.current = next;
      return;
    }
    emittedHtml.current = next;
    editor.commands.setContent(next.length > 0 ? next : "<p></p>", {
      emitUpdate: false,
    });
  }, [editor, value]);

  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs text-muted-foreground">
        Write the letter. Use a heading for the title, then paragraphs. Bold
        the signature name.
      </p>
      <div className="flex flex-wrap gap-1.5">
        <ToolbarButton
          label="Paragraph"
          active={!toolbar.h1 && !toolbar.h2}
          onClick={() => editor.chain().focus().setParagraph().run()}
        />
        <ToolbarButton
          label="Heading"
          active={toolbar.h1}
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 1 }).run()
          }
        />
        <ToolbarButton
          label="Subheading"
          active={toolbar.h2}
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 2 }).run()
          }
        />
        <ToolbarButton
          label="Bold"
          active={toolbar.bold}
          onClick={() => editor.chain().focus().toggleBold().run()}
        />
        <ToolbarButton
          label="Italic"
          active={toolbar.italic}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        />
      </div>
      <EditorContent
        editor={editor}
        className="min-h-48 border border-input bg-transparent px-3 py-2 text-sm leading-relaxed [&_.ProseMirror]:min-h-40 [&_.ProseMirror]:outline-none [&_.ProseMirror_h1]:mb-3 [&_.ProseMirror_h1]:text-2xl [&_.ProseMirror_h1]:font-semibold [&_.ProseMirror_h2]:mb-2 [&_.ProseMirror_h2]:text-xl [&_.ProseMirror_h2]:font-semibold [&_.ProseMirror_ol]:list-decimal [&_.ProseMirror_ol]:pl-5 [&_.ProseMirror_p]:mb-3 [&_.ProseMirror_p:last-child]:mb-0 [&_.ProseMirror_ul]:list-disc [&_.ProseMirror_ul]:pl-5"
      />
    </div>
  );
}
