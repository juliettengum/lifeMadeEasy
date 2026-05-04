import DashboardLayout from "@/components/dashboard/dashboard-layout";
import { requireProfile } from "@/lib/auth-utils";

export default async function AuthenticatedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { session } = await requireProfile();
  const { user } = session;
  return (
    <DashboardLayout
      user={{
        id: user.id,
        name: user.name,
        email: user.email,
        image: user.image,
      }}
    >
      {children}
    </DashboardLayout>
  );
}
