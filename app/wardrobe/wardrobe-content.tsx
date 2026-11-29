
import { auth } from "@/auth";
import { redirect } from "next/navigation";

export default async function WardrobeContent() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/sign-in?callbackUrl=%2Fwardrobe");
  }

  return (
    <main className="min-h-screen bg-ivory px-5 py-20 text-charcoal md:px-10 lg:px-16">
      <div className="mx-auto max-w-7xl">
        <p className="mb-3 text-[10px] uppercase tracking-[0.18em] text-sage">
          Dresswell / Your Collection
        </p>

        <h1 className="font-heading text-5xl">My Wardrobe</h1>

        <p className="mt-5 max-w-xl text-sm leading-7 text-charcoal/65">
          Bring your existing clothes into Dresswell and build coordinated
          outfits around the pieces you already own.
        </p>
      </div>
    </main>
  );
}
