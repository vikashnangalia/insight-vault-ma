import { NavLink } from "@/components/NavLink";
import { Newspaper, Map, Calculator, Workflow, FolderOpen, ShieldCheck } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

const baseTabs = [
  { to: "/intelligence", label: "Intelligence", icon: Newspaper },
  { to: "/valuator", label: "Valuator", icon: Calculator },
  { to: "/transition", label: "Transition", icon: Workflow },
  { to: "/roadmap", label: "Roadmap", icon: Map },
];

const BottomNav = () => {
  const { user, isAdmin } = useAuth();
  const tabs = [
    ...baseTabs,
    ...(user ? [{ to: "/my-documents", label: "Docs", icon: FolderOpen }] : []),
    ...(isAdmin ? [{ to: "/admin", label: "Admin", icon: ShieldCheck }] : []),
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-border bg-card/95 backdrop-blur-md md:hidden">
      <div className="flex">
        {tabs.map((t) => (
          <NavLink
            key={t.to}
            to={t.to}
            end
            className="flex flex-1 flex-col items-center gap-1 py-2.5 text-[11px] font-medium text-muted-foreground transition-colors"
            activeClassName="text-primary"
          >
            <t.icon className="h-5 w-5" />
            {t.label}
          </NavLink>
        ))}
      </div>
    </nav>
  );
};

export default BottomNav;
