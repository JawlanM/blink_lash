import Image from "next/image";
import Link from "next/link";
import Header from "@/components/Header";
import QuickBookForm from "@/components/QuickBookForm";
import { Icon } from "@/components/ui/icons";
import { prisma } from "@/lib/prisma";

export default async function Home() {
  const settings = await prisma.siteSettings.findUnique({ where: { id: "singleton" } });
  const services = await prisma.service.findMany({
    where: { active: true },
    orderBy: { sortOrder: "asc" },
  });

  return (
    <main className="min-h-screen bg-canvas font-[family-name:var(--font-body)]">
      <Header />

      {/* Hero */}
      <section className="relative mx-4 max-w-[700px] rounded-3xl overflow-hidden aspect-square min-[732px]:mx-auto">
        <Image
          src={settings?.heroImageUrl || "/hero-eye.jpg"}
          alt="Close-up of eye with lash extensions"
          fill
          sizes="(min-width: 732px) 700px, 100vw"
          className="object-cover"
          priority
        />
        <div className="absolute top-4 right-4 bg-white/90 rounded-full px-3 py-1.5 flex items-center gap-1 text-sm font-medium">
          <span className="flex items-center gap-0.5 text-amber-500">
            {[1, 2, 3, 4, 5].map((n) => (
              <Icon key={n} name="star" size={13} />
            ))}
          </span>
          <span>{settings?.rating} · {settings?.reviewCount}+ reviews</span>
        </div>
        <div className="absolute bottom-6 left-6 right-6 text-white">
          <p className="text-xs tracking-widest uppercase text-pink-100 mb-2">
            {settings?.heroEyebrow}
          </p>
          <h1 className="font-[family-name:var(--font-display)] text-4xl font-bold leading-tight">
            {settings?.heroTitle}
            <br />
            <span className="italic font-normal text-pink-200">{settings?.heroTitleItalic}</span>
          </h1>
          <a
            href="#quick-book"
            className="inline-block mt-4 bg-brand text-white font-semibold px-6 py-3 rounded-full"
          >
            Book Your Appointment
          </a>
        </div>
      </section>

      {/* Quick Book Card */}
      <section id="quick-book" className="mx-4 max-w-[700px] -mt-6 relative bg-white rounded-3xl shadow-lg p-6 min-[732px]:mx-auto">
        <p className="text-xs tracking-widest uppercase text-brand font-semibold mb-4">
          Quick Book
        </p>
        {services.length > 0 ? (
          <QuickBookForm services={services.map((s) => ({ id: s.id, name: s.name }))} />
        ) : (
          <p className="text-sm text-gray-500">Booking is temporarily unavailable — please check back soon.</p>
        )}
      </section>

      {/* Trust badges */}
      <section className="grid grid-cols-3 gap-3 px-4 mt-6">
        {[
          { icon: "shield" as const, label: "Certified Artists" },
          { icon: "sparkle" as const, label: "Premium Products" },
          { icon: "heart" as const, label: "5-Star Rated" },
        ].map((item) => (
          <div key={item.label} className="bg-white rounded-2xl py-4 text-center">
            <div className="flex justify-center text-brand mb-1.5">
              <Icon name={item.icon} size={22} />
            </div>
            <p className="text-xs text-gray-700 font-medium">{item.label}</p>
          </div>
        ))}
      </section>

      {/* Services */}
      <section className="px-4 mt-10">
        <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-gray-900 mb-4">
          Our Services
        </h2>
        <div className="space-y-4">
          {services.map((service) => (
            <div key={service.id} className="bg-white rounded-3xl p-3 flex gap-4 items-center">
              {service.imageUrl && (
                <div className="relative w-24 h-24 rounded-2xl overflow-hidden flex-shrink-0">
                  <Image src={service.imageUrl} alt={service.name} fill className="object-cover" />
                </div>
              )}
              <div className="flex-1">
                {service.eyebrow && (
                  <p className="text-[10px] tracking-widest uppercase text-brand font-semibold mb-0.5">
                    {service.eyebrow}
                  </p>
                )}
                <h3 className="font-semibold text-gray-900">{service.name}</h3>
                <p className="text-sm text-gray-500 mt-0.5 leading-snug">{service.description}</p>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-brand font-bold">
                    ${service.price.toString()} <span className="text-gray-400 font-normal text-sm">· {service.durationMin} min</span>
                  </span>
                  <Link
                    href={`/book?service=${service.id}`}
                    className="bg-pink-100 text-brand text-sm font-semibold px-4 py-1.5 rounded-full"
                  >
                    Book
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Banner */}
      <section className="mx-4 mt-10 rounded-3xl overflow-hidden relative p-6 bg-gradient-to-br from-brand to-accent text-white">
        <p className="text-xs tracking-widest uppercase text-pink-100 mb-3">Limited Slots This Week</p>
        <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold leading-tight">
          {settings?.ctaHeadline}
          <br />
          <span className="italic font-normal">{settings?.ctaHeadlineItalic}</span>
        </h2>
        <p className="text-sm text-pink-50 mt-3 mb-5">{settings?.ctaSubtext}</p>
        <Link href="/book" className="inline-block bg-white text-brand font-semibold px-6 py-3 rounded-full">
          Book My Appointment
        </Link>
      </section>

      {/* Location / Hours / Contact */}
      <section className="mx-4 mt-6 bg-white rounded-3xl divide-y divide-gray-100">
        <div className="flex items-center gap-3 px-5 py-4 text-gray-700">
          <Icon name="location" size={18} className="text-brand shrink-0" />
          <span className="text-sm">{settings?.address}</span>
        </div>
        <div className="flex items-center gap-3 px-5 py-4 text-gray-700">
          <Icon name="clock" size={18} className="text-brand shrink-0" />
          <span className="text-sm">{settings?.hours}</span>
        </div>
        <div className="flex items-center gap-3 px-5 py-4 text-gray-700">
          <Icon name="phone" size={18} className="text-brand shrink-0" />
          <span className="text-sm">{settings?.phone}</span>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-5 py-8 flex flex-col items-center gap-4 mt-6">
        <span className="font-[family-name:var(--font-display)] font-bold text-brand flex items-center gap-1.5">
          <Icon name="sparkle" size={16} />
          {settings?.businessName}
        </span>
        <div className="flex gap-3">
          {settings?.instagramUrl && (
            <a
              href={settings.instagramUrl}
              aria-label="Instagram"
              className="w-9 h-9 rounded-full bg-pink-100 flex items-center justify-center text-brand"
            >
              <Icon name="camera" size={17} />
            </a>
          )}
          {settings?.facebookUrl && (
            <a
              href={settings.facebookUrl}
              aria-label="Facebook"
              className="w-9 h-9 rounded-full bg-pink-100 flex items-center justify-center text-brand"
            >
              <Icon name="facebook" size={17} />
            </a>
          )}
        </div>
        <p className="text-xs text-gray-400">© 2026 {settings?.businessName}. All rights reserved.</p>
      </footer>
    </main>
  );
}