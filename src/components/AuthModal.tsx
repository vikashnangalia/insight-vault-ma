import { Dialog, DialogContent } from "@/components/ui/dialog";
import AuthForm from "@/components/AuthForm";
import Logo from "@/components/Logo";
import { useAuth } from "@/hooks/useAuth";

const AuthModal = () => {
  const { authPromptOpen, authPromptMessage, closeAuthPrompt } = useAuth();

  return (
    <Dialog open={authPromptOpen} onOpenChange={(o) => !o && closeAuthPrompt()}>
      <DialogContent className="max-w-md border-primary/20 bg-card">
        <div className="mb-4 flex flex-col items-center text-center">
          <Logo className="text-2xl md:text-3xl" />


          <h2 className="mt-3 font-heading text-xl font-bold tracking-tight text-foreground">
            Sign in to continue
          </h2>
          <p className="mt-1 text-sm text-foreground/70">
            {authPromptMessage}
          </p>
        </div>
        <AuthForm onSuccess={closeAuthPrompt} />
      </DialogContent>
    </Dialog>
  );
};

export default AuthModal;
