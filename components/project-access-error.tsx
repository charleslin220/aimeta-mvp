import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function ProjectAccessError({
  message = "This project could not be found for your account."
}: {
  message?: string;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Project unavailable</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 text-sm text-muted-foreground">
        <p>{message}</p>
        <p>
          This usually happens when a navigation link points to an old demo project id, or when the project belongs to a
          different account.
        </p>
        <Link href="/dashboard" className="font-medium text-primary">
          Back to projects
        </Link>
      </CardContent>
    </Card>
  );
}
