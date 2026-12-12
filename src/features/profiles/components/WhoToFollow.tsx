import { Box, Button, Paper, Skeleton, Stack, Typography } from "@mui/material";
import { useState } from "react";
import { flattenPages } from "@/lib/pagination";
import { useSuggestions } from "../queries";
import { ProfileListItem } from "./ProfileList";

const STEP = 5;

export function WhoToFollow() {
  const suggestions = useSuggestions();
  const profiles = flattenPages(suggestions.data);
  const [shown, setShown] = useState(STEP);

  const showMore = () => {
    setShown(shown + STEP);
    if (shown + STEP > profiles.length && suggestions.hasNextPage) void suggestions.fetchNextPage();
  };

  // Nothing to suggest is not worth a box.
  if (suggestions.isSuccess && profiles.length === 0) return null;
  if (suggestions.isError) return null;

  return (
    <Paper
      variant="outlined"
      component="aside"
      aria-label="Who to follow"
      sx={{ borderRadius: 4, overflow: "hidden" }}
    >
      <Typography variant="h6" component="h2" sx={{ px: 2, pt: 2, pb: 1 }}>
        Who to follow
      </Typography>
      {suggestions.isPending ? (
        Array.from({ length: 3 }, (_, index) => (
          <Stack
            key={index}
            direction="row"
            spacing={1.5}
            alignItems="center"
            sx={{ px: 2, py: 1.5 }}
          >
            <Skeleton variant="circular" width={40} height={40} />
            <Box sx={{ flex: 1 }}>
              <Skeleton width="60%" />
              <Skeleton width="40%" />
            </Box>
          </Stack>
        ))
      ) : (
        <>
          {profiles.slice(0, shown).map((profile) => (
            <ProfileListItem key={profile.id} profile={profile} compact />
          ))}
          {(profiles.length > shown || suggestions.hasNextPage) && (
            <Button fullWidth onClick={showMore} sx={{ borderRadius: 0, py: 1.5 }}>
              Show more
            </Button>
          )}
        </>
      )}
    </Paper>
  );
}
