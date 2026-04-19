import { NavLink } from "react-router-dom";
import {TwoBats, BatBall, List, Stump, Players, Umpire, Stadium} from "../../assets/icons/CricketIcons"
import { ChevronRight } from "lucide-react";

const menu = [
  { label: "Matches", path: "matches", icon: <TwoBats /> },
  { label: "Series", path: "series", icon: <BatBall /> },
  { label: "Competitions", path: "competitions", icon: <BatBall /> },
  { label: "Tournaments", path: "tournaments", icon: <List /> },
  { label: "Teams", path: "teams", icon: <Stump /> },
  { label: "Players", path: "players", icon: <Players /> },
  { label: "Umpires", path: "umpires", icon: <Umpire /> },
  { label: "Stadiums", path: "stadiums", icon: <Stadium /> },
];

export default function Sidebar() {
  return (
    <aside className="w-1/6 border-r bg-bar border-gray-600">
      <h1 className="px-6 p-4 mb-8 font-bold opacity-50">CRICKET SCORER</h1>
      <nav className="flex flex-col gap-2">
        {menu.map((item) => (
          <NavLink
            key={item.path}
            to={`/cricket/${item.path}`}
            className={({ isActive }) =>
              ` flex justify-between
              border-b border-gray-800 py-4 px-8
              opacity-70 hover:opacity-100 hover:shadow-xl
              hover:scale-105 transition-all duration-150 ease-in-out ${
                isActive
                  ? "bg-[rgb(var(--color-primary))] text-[rgb(var(--color-primary-text))]"
                  : "hover:bg-[rgb(var(--color-surface))]"
              }`
            }
          >
            <div className="flex gap-4">
              {item.icon}
              {item.label}
            </div>

            <ChevronRight />
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}