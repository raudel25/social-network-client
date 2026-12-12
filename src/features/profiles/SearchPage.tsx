import SearchIcon from "@mui/icons-material/Search";
import { Box } from "@mui/material";
import { useSearchParams } from "react-router-dom";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { ProfileList } from "./components/ProfileList";
import { SearchField } from "./components/SearchField";
import { useProfileSearch } from "./queries";

export default function SearchPage() {
  const q = useSearchParams()[0].get("q")?.trim() ?? "";

  return (
    <>
      <PageHeader title="Search">
        <Box sx={{ px: 2, pb: 1.5 }}>
          {/* Remounted per query, so the field shows the query of the URL. */}
          <SearchField key={q} autoFocus={!q} />
        </Box>
      </PageHeader>
      {q ? (
        <SearchResults q={q} />
      ) : (
        <EmptyState
          icon={<SearchIcon sx={{ fontSize: 48, opacity: 0.6 }} />}
          title="Find people"
          description="Search by name or username. Typos are fine."
        />
      )}
    </>
  );
}

function SearchResults({ q }: { q: string }) {
  return (
    <ProfileList
      query={useProfileSearch(q)}
      empty={{ title: `No results for "${q}"`, description: "Try another name or username." }}
    />
  );
}
