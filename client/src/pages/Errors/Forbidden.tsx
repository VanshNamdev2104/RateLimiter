import { Link } from "react-router-dom";
import { ShieldAlert, MoveLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ROUTES } from "../../constants/routes";

export default function Forbidden() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background px-4">
      <div className="text-center space-y-5 max-w-md mx-auto">
        <div className="h-16 w-16 rounded-full bg-amber-500/10 text-amber-500 flex items-center justify-center border border-amber-500/20 mb-4 mx-auto">
          <ShieldAlert className="h-8 w-8" />
        </div>
        <h1 className="text-4xl font-extrabold tracking-tight">403</h1>
        <h2 className="text-xl font-bold tracking-tight">Access Forbidden</h2>
        <p className="text-muted-foreground text-sm leading-relaxed">
          You do not have the necessary security credentials or roles to access this admin panel resource.
        </p>
        <div className="pt-4">
          <Button asChild>
            <Link to={ROUTES.DASHBOARD} className="inline-flex items-center gap-2">
              <MoveLeft className="h-4 w-4" />
              Back to Safety
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
