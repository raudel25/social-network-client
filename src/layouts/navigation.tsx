import HomeIcon from "@mui/icons-material/Home";
import HomeOutlinedIcon from "@mui/icons-material/HomeOutlined";
import PersonIcon from "@mui/icons-material/Person";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import SearchIcon from "@mui/icons-material/Search";
import type { ReactNode } from "react";
import { matchPath, useLocation } from "react-router-dom";
import { useCurrentUser } from "@/features/auth/session";

export interface NavItem {
  label: string;
  to: string;
  icon: ReactNode;
  activeIcon: ReactNode;
}

// The same destinations for the side navigation and the bottom one.
export function useNavItems(): NavItem[] {
  const { username } = useCurrentUser();

  return [
    { label: "Home", to: "/home", icon: <HomeOutlinedIcon />, activeIcon: <HomeIcon /> },
    { label: "Search", to: "/search", icon: <SearchIcon />, activeIcon: <SearchIcon /> },
    {
      label: "Profile",
      to: `/profile/${username}`,
      icon: <PersonOutlineIcon />,
      activeIcon: <PersonIcon />,
    },
  ];
}

export function useIsActive() {
  const { pathname } = useLocation();
  return (to: string) => matchPath({ path: to, end: true }, pathname) !== null;
}
