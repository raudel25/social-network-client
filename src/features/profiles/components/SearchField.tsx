import SearchIcon from "@mui/icons-material/Search";
import { InputAdornment, TextField } from "@mui/material";
import { useState, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router";

// Searching goes to /search?q=..., so results can be linked and go back works.
export function SearchField({ autoFocus = false }: { autoFocus?: boolean }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [value, setValue] = useState(searchParams.get("q") ?? "");

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const q = value.trim();
    if (q) void navigate(`/search?q=${encodeURIComponent(q)}`);
  };

  return (
    <form role="search" onSubmit={submit}>
      <TextField
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder="Search people"
        size="small"
        fullWidth
        autoFocus={autoFocus}
        inputProps={{ "aria-label": "Search people", enterKeyHint: "search" }}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon fontSize="small" />
            </InputAdornment>
          ),
          sx: { borderRadius: 999, bgcolor: "action.hover" },
        }}
      />
    </form>
  );
}
