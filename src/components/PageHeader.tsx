import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { Box, IconButton, Typography } from "@mui/material";
import type { ReactNode } from "react";
import { useNavigate } from "react-router";

interface PageHeaderProps {
  title: ReactNode;
  subtitle?: ReactNode;
  back?: boolean;
  children?: ReactNode;
}

// Sticks to the top of the column while the page scrolls under it.
export function PageHeader({ title, subtitle, back = false, children }: PageHeaderProps) {
  const navigate = useNavigate();

  return (
    <Box
      component="header"
      sx={{
        position: "sticky",
        top: { xs: 56, sm: 0 },
        zIndex: (theme) => theme.zIndex.appBar - 1,
        backdropFilter: "blur(12px)",
        bgcolor: (theme) =>
          theme.palette.mode === "dark" ? "rgba(11, 17, 32, 0.8)" : "rgba(248, 250, 252, 0.8)",
        borderBottom: 1,
        borderColor: "divider",
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, px: 2, minHeight: 56 }}>
        {back && (
          <IconButton aria-label="Back" edge="start" onClick={() => void navigate(-1)}>
            <ArrowBackIcon />
          </IconButton>
        )}
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="h6" component="h1" noWrap>
            {title}
          </Typography>
          {subtitle && (
            <Typography variant="body2" color="text.secondary" noWrap>
              {subtitle}
            </Typography>
          )}
        </Box>
      </Box>
      {children}
    </Box>
  );
}
