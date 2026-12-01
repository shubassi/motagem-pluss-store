import Image from "next/image";
import { connection } from "next/server";
import { sql } from "drizzle-orm";

async function catalogStatus() {
  if (!process.env.DATABASE_URL) return { ok: false as const, reason: "no-db" };
  try {
    const { db } = await import("@/db");
    const [row] = await db.execute<{ products: number; cities: number }>(
      sql`select (select count(*) from products)::int as products, (select count(*) from cities)::int as cities`,
    );
    return { ok: true as const, ...row };
  } catch {
    return { ok: false as const, reason: "db-error" };
  }
}

export default async function Home() {
  await connection();
  const status = await catalogStatus();
  return (
    <main className="min-h-dvh grid place-items-center bg-[#f7f5f0] text-neutral-900 p-8">
      <div className="text-center max-w-md">
        <Image src="/logo.png" alt="MOTAGEM PLUSS" width={360} height={360} priority className="mx-auto -my-16" />
        <p className="text-lg">האתר בבנייה · الموقع قيد البناء</p>
        <p className="mt-6 text-sm text-neutral-500">
          {status.ok
            ? `✓ Database: ${status.products} products · ${status.cities} cities`
            : status.reason === "no-db"
              ? "Database not connected yet"
              : "Database connection error"}
        </p>
      </div>
    </main>
  );
}
