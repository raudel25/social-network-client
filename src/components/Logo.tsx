import { Box, Stack, Typography } from "@mui/material";
import logo from "@/assets/logo.jpg";

interface LogoProps {
  size?: number;
  withName?: boolean;
}

export function Logo({ size = 40, withName = false }: LogoProps) {
  return (
    <Stack direction="row" alignItems="center" spacing={1.5}>
      <Box
        component="img"
        src={logo}
        alt={withName ? "" : "Matcom Social"}
        sx={{ width: size, height: size, borderRadius: size / 4, flexShrink: 0 }}
      />
      {withName && (
        <Typography variant="h6" component="span" noWrap>
          Matcom Social
        </Typography>
      )}
    </Stack>
  );
}
