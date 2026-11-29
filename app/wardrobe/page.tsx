
import { Suspense } from "react";
import WardrobeContent from "./wardrobe-content";

export default function WardrobePage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-ivory px-5 py-20 md:px-10 lg:px-16">
          <div className="mx-auto max-w-7xl">
            <p className="font-heading text-4xl text-charcoal">
              My Wardrobe
            </p>
          </div>
        </main>
      }
    >
      <WardrobeContent />
    </Suspense>
  );
}
