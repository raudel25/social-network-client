import FormatBoldIcon from "@mui/icons-material/FormatBold";
import FormatItalicIcon from "@mui/icons-material/FormatItalic";
import FormatListBulletedIcon from "@mui/icons-material/FormatListBulleted";
import FormatQuoteIcon from "@mui/icons-material/FormatQuote";
import { Box, Divider, IconButton, Stack, Tooltip } from "@mui/material";
import Placeholder from "@tiptap/extension-placeholder";
import { EditorContent, useEditor, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import type { ReactNode } from "react";
import type { RichText } from "@/lib/richText";

interface RichTextEditorProps {
  defaultValue?: RichText | null;
  placeholder?: string;
  autoFocus?: boolean;
  minHeight?: number;
  onChange: (value: RichText) => void;
}

const toRichText = (editor: Editor): RichText => ({
  html: editor.isEmpty ? "" : editor.getHTML(),
  text: editor.getText({ blockSeparator: "\n" }).trim(),
});

export function RichTextEditor({
  defaultValue,
  placeholder,
  autoFocus = false,
  minHeight = 120,
  onChange,
}: RichTextEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: false, codeBlock: false, horizontalRule: false }),
      Placeholder.configure({ placeholder }),
    ],
    content: defaultValue?.html ?? "",
    autofocus: autoFocus ? "end" : false,
    onUpdate: ({ editor }) => onChange(toRichText(editor)),
  });

  return (
    <Box
      sx={{
        border: 1,
        borderColor: "divider",
        borderRadius: 1,
        "&:focus-within": { borderColor: "primary.main" },
        "& .tiptap": { minHeight, outline: "none", px: 2, py: 1.5, typography: "body1" },
        "& .tiptap p": { m: 0 },
        "& .tiptap ul, & .tiptap ol": { my: 1, pl: 3 },
        "& .tiptap blockquote": { m: 0, pl: 1.5, borderLeft: 3, borderColor: "divider" },
        "& .tiptap p.is-editor-empty:first-of-type::before": {
          content: "attr(data-placeholder)",
          color: "text.disabled",
          float: "left",
          height: 0,
          pointerEvents: "none",
        },
      }}
    >
      {editor && (
        <>
          <Stack direction="row" spacing={0.5} sx={{ px: 1, py: 0.5 }}>
            <ToolbarButton
              label="Bold"
              active={editor.isActive("bold")}
              onClick={() => editor.chain().focus().toggleBold().run()}
            >
              <FormatBoldIcon fontSize="small" />
            </ToolbarButton>
            <ToolbarButton
              label="Italic"
              active={editor.isActive("italic")}
              onClick={() => editor.chain().focus().toggleItalic().run()}
            >
              <FormatItalicIcon fontSize="small" />
            </ToolbarButton>
            <ToolbarButton
              label="List"
              active={editor.isActive("bulletList")}
              onClick={() => editor.chain().focus().toggleBulletList().run()}
            >
              <FormatListBulletedIcon fontSize="small" />
            </ToolbarButton>
            <ToolbarButton
              label="Quote"
              active={editor.isActive("blockquote")}
              onClick={() => editor.chain().focus().toggleBlockquote().run()}
            >
              <FormatQuoteIcon fontSize="small" />
            </ToolbarButton>
          </Stack>
          <Divider />
        </>
      )}
      <EditorContent editor={editor} />
    </Box>
  );
}

interface ToolbarButtonProps {
  label: string;
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}

function ToolbarButton({ label, active, onClick, children }: ToolbarButtonProps) {
  return (
    <Tooltip title={label}>
      <IconButton
        size="small"
        aria-label={label}
        aria-pressed={active}
        color={active ? "primary" : "default"}
        onClick={onClick}
      >
        {children}
      </IconButton>
    </Tooltip>
  );
}
