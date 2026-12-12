import { Box, Skeleton } from "@mui/material";

export function PostSkeleton() {
  return (
    <Box sx={{ display: "flex", gap: 1.5, px: 2, py: 2, borderBottom: 1, borderColor: "divider" }}>
      <Skeleton variant="circular" width={44} height={44} />
      <Box sx={{ flex: 1 }}>
        <Skeleton width="40%" />
        <Skeleton />
        <Skeleton width="85%" />
        <Skeleton width="30%" sx={{ mt: 1 }} />
      </Box>
    </Box>
  );
}
