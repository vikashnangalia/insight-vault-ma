import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  imageClassName?: string;
}

/**
 * MaxQ X logo — official metallic wordmark with glowing gold X.
 * Always clickable and navigates to the homepage.
 */
const Logo = ({ className, imageClassName }: LogoProps) => {
  const navigate = useNavigate();

  return (
    <button
      onClick={() => navigate("/")}
      aria-label="MaxQ X home"
      className={cn(
        "group flex items-center transition-transform duration-300",
        "hover:scale-[1.02] active:scale-[0.98]",
        className,
      )}
    >
      <img
        src="/maxqx-logo.png"
        alt="MaxQ X"
        className={cn(
          "h-14 w-auto object-contain md:h-16 lg:h-20",
          "drop-shadow-[0_0_10px_rgba(212,175,55,0.35)]",
          "transition-all duration-300",
          "group-hover:drop-shadow-[0_0_16px_rgba(212,175,55,0.55)]",
          imageClassName,
        )}

      />
    </button>
  );
};

export default Logo;

