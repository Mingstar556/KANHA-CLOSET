export function ProductCardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-2xl bg-white border border-[#ECE8E3]">
      <div className="skeleton aspect-[3/4] w-full" />
      <div className="flex flex-col gap-2 p-2.5 sm:p-3">
        <div className="skeleton h-3 w-1/3 rounded-full" />
        <div className="skeleton h-3.5 w-11/12 rounded-full" />
        <div className="skeleton h-3.5 w-2/3 rounded-full" />
        <div className="mt-1 flex items-center justify-between gap-2">
          <div className="skeleton h-4 w-14 rounded-full" />
          <div className="skeleton h-8 w-16 rounded-full" />
        </div>
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }) {
  return (
    <div
      className="grid grid-cols-2 gap-2.5 sm:gap-3.5 md:grid-cols-3 md:gap-4 lg:grid-cols-4 lg:gap-5"
      aria-busy="true"
      aria-label="Loading products"
    >
      {Array.from({ length: count }).map((_, i) => (
        <ProductCardSkeleton key={i} />
      ))}
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-6 p-4 md:grid-cols-2 md:p-6" aria-busy="true">
      <div className="skeleton aspect-[3/4] w-full rounded-2xl" />
      <div className="flex flex-col gap-4 py-2">
        <div className="skeleton h-5 w-28 rounded-full" />
        <div className="skeleton h-7 w-4/5 rounded-full" />
        <div className="skeleton h-6 w-24 rounded-full" />
        <div className="skeleton h-20 w-full rounded-xl" />
        <div className="flex gap-2">
          <div className="skeleton h-11 w-14 rounded-xl" />
          <div className="skeleton h-11 w-14 rounded-xl" />
          <div className="skeleton h-11 w-14 rounded-xl" />
          <div className="skeleton h-11 w-14 rounded-xl" />
        </div>
        <div className="skeleton mt-auto h-12 w-full rounded-full" />
      </div>
    </div>
  );
}

export function ReelSkeleton() {
  return (
    <div className="flex flex-col gap-2.5">
      <div className="skeleton aspect-[9/16] w-full rounded-2xl" />
      <div className="skeleton h-4 w-3/4 rounded-full" />
      <div className="skeleton h-10 w-full rounded-full" />
    </div>
  );
}
