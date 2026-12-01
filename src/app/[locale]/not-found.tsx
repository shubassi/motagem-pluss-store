import Link from "next/link";

export default function NotFound() {
  return (
    <section className="mx-auto max-w-xl px-6 py-32 text-center">
      <p className="font-display text-7xl font-light text-ink">404</p>
      <p className="mt-4 text-graphite">העמוד לא נמצא · الصفحة غير موجودة</p>
      <Link href="/" className="mt-8 inline-flex h-12 items-center rounded-full bg-ink px-7 font-semibold text-paper">
        MOTAGEM PLUSS
      </Link>
    </section>
  );
}
