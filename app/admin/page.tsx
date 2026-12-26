import { current } from "@/lib/auth";
import { Login, Workspace } from "./workspace";
import "./admin.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "Quản trị | My Sơn", robots: { index: false, follow: false } };

export default async function Admin() {
  const user = await current();
  return user ? <Workspace user={user} /> : <Login />;
}
