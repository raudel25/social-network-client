import { Box, type Theme } from "@mui/material";
import type { SystemStyleObject } from "@mui/system";
import { useMemo } from "react";
import { sanitizeHtml, type RichText } from "@/lib/richText";

interface RichTextContentProps {
  value: RichText | null | undefined;
  sx?: SystemStyleObject<Theme>;
}

// Renders HTML written by users, after sanitizing it.
export function RichTextContent({ value, sx }: RichTextContentProps) {
  const html = useMemo(() => sanitizeHtml(value?.html ?? ""), [value?.html]);
  if (!html) return null;

  return (
    <Box
      sx={{
        overflowWrap: "anywhere",
        "& p": { m: 0 },
        "& p + p": { mt: 1 },
        "& ul, & ol": { my: 1, pl: 3 },
        "& blockquote": {
          m: 0,
          pl: 1.5,
          borderLeft: 3,
          borderColor: "divider",
          color: "text.secondary",
        },
        "& a": { color: "primary.main" },
        ...sx,
      }}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
