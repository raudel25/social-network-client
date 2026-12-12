import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import { Button } from "@mui/material";
import { EmptyState } from "./EmptyState";

interface ErrorStateProps {
  error: Error;
  onRetry?: () => void;
}

export function ErrorState({ error, onRetry }: ErrorStateProps) {
  return (
    <EmptyState
      icon={<ErrorOutlineIcon color="error" sx={{ fontSize: 48 }} />}
      title="Something went wrong"
      description={error.message}
      action={
        onRetry && (
          <Button variant="outlined" onClick={onRetry} sx={{ mt: 1 }}>
            Try again
          </Button>
        )
      }
    />
  );
}
