import type { Metadata } from "next";
import { CatalogProvider } from "@/store/catalog-context";
import AdminApp from "@/components/admin/AdminApp";

export const metadata: Metadata = {
  title: "RUPVELLE — Admin",
  description:
    "RUPVELLE admin panel: dashboard, products, collections, demo orders and homepage settings — one login controls the store.",
};

export default function AdminPage() {
  return (
    <CatalogProvider>
      <AdminApp />
    </CatalogProvider>
  );
}
