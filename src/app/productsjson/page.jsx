import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import ProductsClient from "./products-client";

export default async function ProtectedPage() {
  const cookieStore = await cookies();
  const isLoggedIn = cookieStore.get("auth")?.value === "true";

  if (!isLoggedIn) {
    redirect("/auth");
  }

  return <ProductsClient />;
}
