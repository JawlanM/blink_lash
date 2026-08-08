import { auth } from "@/auth";
import { redirect } from "next/navigation";

export default async function DashboardRouter() {
  const session = await auth();

  if (!session) {
    redirect("/auth/signin");
  }

  switch (session.user.role) {
    case "OWNER":
      redirect("/admin");
    case "STAFF":
      redirect("/staff");
    default:
      redirect("/client");
  }
}