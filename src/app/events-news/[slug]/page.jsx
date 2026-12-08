import Image from "../../components/CloudinaryImage";
import Link from "next/link";
import { notFound } from "next/navigation";
import ImageCarousel from "../../components/ImageCarousel";
import { events, featuredEvents } from "../eventsData";
import { getEventBySlugFromApi } from "../eventsApi";

export function generateStaticParams() {
  return [...events, ...featuredEvents]
    .flatMap((event) => [event, ...(event.subEvents || [])])
    .map((event) => ({ slug: event.slug }));
}

export default async function EventDetail({ params }) {
  const { slug } = await params;
  const event = await getEventBySlugFromApi(slug);

  if (!event) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-amber-100/60">
      {/* Page header banner */}
      <div className="bg-[#6b4226] text-white">
        <div className="container mx-auto px-4 py-1.5 md:py-2">
          <Link
            href="/events-news"
            className="text-[#c89b3c] hover:text-amber-100 text-xs font-semibold inline-flex items-center gap-1.5 mb-1"
          >
            &larr; Back to Events &amp; Training
          </Link>
          <p className="text-[#c89b3c] uppercase tracking-widest text-[10px] font-semibold mb-0.5">
            {event.date}
          </p>
          <h1 className="font-serif text-xs md:text-sm font-bold">
            {event.title}
          </h1>
          {event.registerLink && (
            <div className="flex flex-wrap items-center gap-4 mt-3">
              <a
                href={event.registerLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block bg-[#c89b3c] hover:bg-[#b3872e] text-[#6b4226] font-semibold px-6 py-2.5 rounded-sm transition-colors duration-200"
              >
                Register
              </a>
              {event.qrImage && (
                <div className="text-center">
                  <Image
                    src={event.qrImage}
                    alt={`QR code to register for ${event.title}`}
                    width={100}
                    height={100}
                    className="border border-white/40 rounded-sm bg-white"
                  />
                  <p className="text-xs text-amber-100 font-semibold mt-1">
                    Scan to Register
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-4">
        <div className="bg-gradient-to-b from-amber-50 to-white border border-amber-200/70 rounded-sm shadow-sm p-4 md:p-5">
          {event.images && event.images.length > 0 && (
            <div className="mb-6">
              <ImageCarousel alt={event.title} images={event.images} />
            </div>
          )}
          <div
            className="text-gray-700 leading-relaxed space-y-3 [&_h3]:font-serif [&_h3]:text-lg [&_h3]:font-bold [&_h3]:text-[#6b4226] [&_h3]:mt-6 [&_h3]:mb-2"
            dangerouslySetInnerHTML={{ __html: event.content }}
          />
          {event.subEvents?.length > 0 && (
            <div className="mt-8">
              <h3 className="font-serif text-lg font-bold text-[#6b4226] mb-3">
                Programmes &amp; Activities
              </h3>
              <ul className="divide-y divide-amber-200/70 border border-amber-200/70 rounded-sm bg-white">
                {event.subEvents.map((sub) => (
                  <li
                    key={sub.slug}
                    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
                  >
                    <div>
                      <Link
                        href={`/events-news/${sub.slug}`}
                        className="font-semibold text-[#6b4226] hover:text-[#8a6a1f] hover:underline"
                      >
                        {sub.title}
                      </Link>
                      <p className="text-sm text-gray-600">{sub.date}</p>
                    </div>
                    {sub.registerLink && (
                      <a
                        href={sub.registerLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block bg-[#c89b3c] hover:bg-[#b3872e] text-[#6b4226] font-semibold px-4 py-1.5 rounded-sm text-sm whitespace-nowrap transition-colors duration-200"
                      >
                        Register
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
