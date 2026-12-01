"use client";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <section className="mx-auto max-w-xl px-6 py-32 text-center">
      <p className="font-display text-4xl font-light text-ink">משהו השתבש · حدث خطأ ما</p>
      <p className="mt-4 text-graphite">נסו לרענן את העמוד · حاول تحديث الصفحة</p>
      <button
        type="button"
        onClick={reset}
        className="mt-8 inline-flex h-12 items-center rounded-full bg-ink px-7 font-semibold text-paper"
      >
        ↻
      </button>
    </section>
  );
}
