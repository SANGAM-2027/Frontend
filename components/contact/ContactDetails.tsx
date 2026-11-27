import { ExternalLink, Mail, MapPin, Phone, Accessibility, Clock } from "lucide-react";
import type { ReactNode } from "react";
import { site } from "@/lib/data";

// Contact details come from lib/data/site.ts (sourced from oae.iitd.ac.in/contactUs).
const { contact, organiser } = site;
const MAPS_URL = "https://www.google.com/maps/search/?api=1&query=Lecture+Hall+Complex+IIT+Delhi+Hauz+Khas+New+Delhi+110016";
const MAPS_EMBED = "https://www.google.com/maps?q=Lecture+Hall+Complex,+IIT+Delhi,+Hauz+Khas,+New+Delhi+110016&output=embed";

const linkClass =
    "inline-flex min-h-11 items-center gap-1 text-cyan-300 underline underline-offset-4 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded";

function Item({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
    return (
        <div className="flex gap-4">
            <span className="mt-1 shrink-0" aria-hidden="true">
                {icon}
            </span>
            <div>
                <h3 className="text-base font-semibold text-white">{title}</h3>
                <div className="mt-1 text-gray-200">{children}</div>
            </div>
        </div>
    );
}

export default function ContactDetails() {
    return (
        <section aria-labelledby="contact-details-heading" className="space-y-8">
            <div className="space-y-6 rounded-2xl border border-white/10 bg-black/50 p-6 shadow-2xl backdrop-blur-md sm:p-8">
                <h2 id="contact-details-heading" className="font-ethnocentric text-xl tracking-wide text-white">
                    Reach <span className="text-cyan-400">us</span>
                </h2>

                <Item icon={<MapPin className="h-6 w-6 text-cyan-400" />} title="Address">
                    <address className="not-italic leading-relaxed">
                        <span className="block">{contact.address.line1}</span>
                        <span className="block">{contact.address.line2}</span>
                        <span className="block">
                            {contact.address.city} {contact.address.pincode}
                        </span>
                        <span className="block">India</span>
                    </address>
                </Item>

                <Item icon={<Mail className="h-6 w-6 text-cyan-400" />} title="Email">
                    <a href={`mailto:${contact.email}`} className={linkClass}>
                        {contact.email}
                    </a>
                    <span className="block text-sm">
                        or{" "}
                        <a href={`mailto:${contact.altEmail}`} className={linkClass}>
                            {contact.altEmail}
                        </a>
                    </span>
                </Item>

                <Item icon={<Phone className="h-6 w-6 text-cyan-400" />} title="Phone">
                    <a href={contact.phoneHref} className={linkClass}>
                        {contact.phone}
                    </a>
                </Item>

                <Item icon={<Clock className="h-6 w-6 text-cyan-400" />} title="Office hours">
                    <p>{contact.officeHours}</p>
                </Item>

                <Item icon={<Accessibility className="h-6 w-6 text-cyan-400" />} title={organiser.name}>
                    <a href={organiser.url} target="_blank" rel="noopener noreferrer" className={linkClass}>
                        oae.iitd.ac.in
                        <ExternalLink className="h-4 w-4" aria-hidden="true" />
                        <span className="sr-only">(opens in a new tab)</span>
                    </a>
                </Item>

                <p className="rounded-lg border border-white/10 bg-white/5 p-4 text-sm leading-relaxed text-gray-200">
                    Prefer not to call? You can ask for a reply by email, WhatsApp, or a sign-language video call using
                    the form on this page.
                </p>
            </div>

            <div className="overflow-hidden rounded-2xl border border-white/10 bg-black/50 shadow-2xl">
                <iframe
                    src={MAPS_EMBED}
                    title="Map showing the Lecture Hall Complex, IIT Delhi, Hauz Khas, New Delhi"
                    className="h-72 w-full border-0 grayscale-[30%]"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                />
                <div className="p-4">
                    <a href={MAPS_URL} target="_blank" rel="noopener noreferrer" className={linkClass}>
                        Open IIT Delhi in Google Maps
                        <ExternalLink className="h-4 w-4" aria-hidden="true" />
                        <span className="sr-only">(opens in a new tab)</span>
                    </a>
                </div>
            </div>
        </section>
    );
}
