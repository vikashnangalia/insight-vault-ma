import { LogOut, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { NavLink } from "@/components/NavLink";
import Logo from "@/components/Logo";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";


const navBase =
  "text-sm font-medium text-muted-foreground transition-colors hover:text-foreground";

const Header = () => {
  const { isAdmin, user, isDemo, signOut, exitDemo } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    if (isDemo && !user) {
      exitDemo();
    } else {
      await signOut();
    }
    navigate("/auth", { replace: true });
  };

  return (
    <header className="border-b border-border px-4 py-4 md:px-8">
      <div className="container flex items-center justify-between">
        <Logo />


        <nav className="hidden items-center gap-6 md:flex">
          <NavLink to="/intelligence" className={navBase} activeClassName="text-primary">
            Intelligence
          </NavLink>
          <NavLink to="/valuator" className={navBase} activeClassName="text-primary">
            Valuator
          </NavLink>
          <NavLink to="/transition" className={navBase} activeClassName="text-primary">
            Transition Hub
          </NavLink>
          <NavLink to="/roadmap" className={navBase} activeClassName="text-primary">
            Roadmap
          </NavLink>
          {user && (
            <NavLink to="/my-documents" className={navBase} activeClassName="text-primary">
              My Documents
            </NavLink>
          )}
          {isAdmin && (
            <NavLink
              to="/admin"
              className="text-sm font-semibold text-primary transition-colors hover:text-primary/80"
              activeClassName="underline underline-offset-4"
            >
              Admin Panel
            </NavLink>
          )}
          {isDemo && !user && (
            <span className="flex items-center gap-1 rounded-full bg-primary/15 px-2 py-0.5 text-xs font-medium text-primary">
              <Sparkles className="h-3 w-3" /> Demo
            </span>
          )}
          {user || isDemo ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleSignOut}
              className="gap-2 text-muted-foreground"
            >
              <LogOut className="h-4 w-4" />
              {isDemo && !user ? "Exit Demo" : "Sign out"}
            </Button>
          ) : (
            <Button
              size="sm"
              onClick={() => navigate("/auth")}
              className="gap-2"
            >
              Sign in
            </Button>
          )}
        </nav>
      </div>
    </header>
  );
};

export default Header;
