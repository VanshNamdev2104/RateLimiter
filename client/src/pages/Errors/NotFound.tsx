import { Link } from "react-router-dom";
import { MoveLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ROUTES } from "../../constants/routes";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background px-4">
      <div className="text-center space-y-5">
        <h1 className="text-9xl font-black text-primary/20 tracking-widest select-none">404</h1>
        <h2 className="text-3xl font-bold tracking-tight">Page Not Found</h2>
        <p className="text-muted-foreground max-w-md mx-auto">
          The page you are looking for does not exist, has been removed, or is temporarily unavailable.
        </p>
        <div className="pt-4">
          <Button asChild>
            <Link to={ROUTES.DASHBOARD} className="inline-flex items-center gap-2">
              <MoveLeft className="h-4 w-4" />
              Back to Dashboard
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
