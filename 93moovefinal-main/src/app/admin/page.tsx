import { prisma } from "@/lib/prisma";
import { getCurrentMember } from "@/lib/session";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function AdminDashboardPage() {
    const member = await getCurrentMember();

    if (!member) {
        redirect("/sign-in");
    }

    if (member.role !== "admin") {
        redirect("/compte");
    }

    const [eventsCount, membersCount, upcomingEvents, members] = await Promise.all([
        prisma.event.count(),
        prisma.member.count(),
        prisma.event.findMany({
            orderBy: { date: "asc" },
            take: 5,
        }),
        prisma.member.findMany({
            orderBy: { createdAt: "desc" },
            take: 5,
        }),
    ]);

    return (
        <div className="space-y-10 mt-5 mb-20">
            <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
                <div className="space-y-3">
                    <h1 className="text-5xl font-extrabold text-slate-900">
                        Dashboard admin
                    </h1>
                    <p className="text-lg text-slate-600">
                        Bienvenue {member.name}
                    </p>
                </div>

                <div className="flex flex-wrap gap-3">
                    <Link
                        href="/activite/manage"
                        className="rounded-full bg-blue-600 px-6 py-3 font-medium text-white transition hover:bg-blue-700"
                    >
                        Gérer les activité
                    </Link>
                    <Link
                        href="/admin/membres"
                        className="rounded-full border border-blue-200 bg-white px-6 py-3 font-medium text-blue-700 transition hover:bg-blue-50"
                    >
                        Gérer les membres
                    </Link>
                </div>
            </div>

            <section className="grid gap-5 md:grid-cols-3">
                <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
                    <p className="text-sm text-slate-500">Nombre d’activités</p>
                    <h2 className="mt-4 text-5xl font-extrabold text-blue-700">{eventsCount}</h2>
                </div>

                <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
                    <p className="text-sm text-slate-500">Nombre de membres</p>
                    <h2 className="mt-4 text-5xl font-extrabold text-blue-700">{membersCount}</h2>
                </div>
            </section>

            <section className="grid gap-6 md:grid-cols-2">
                <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
                    <div className="mb-5 flex items-center justify-between">
                        <h2 className="text-2xl font-bold text-slate-900">
                            Prochaines activités
                        </h2>
                        <Link
                            href="/activite/manage"
                            className="text-sm font-medium text-blue-700 hover:underline"
                        >
                            Voir plus
                        </Link>
                    </div>

                    {upcomingEvents.length === 0 ? (
                        <p className="text-slate-600">Aucune activité enregistré.</p>
                    ) : (
                        <div className="space-y-4">
                            {upcomingEvents.map((event) => (
                                <div
                                    key={event.id}
                                    className="rounded-2xl border border-blue-100 bg-blue-50 p-5"
                                >
                                    <h3 className="font-semibold text-slate-900">{event.title}</h3>
                                    <p className="mt-1 text-sm text-slate-500">
                                        {new Date(event.date).toLocaleString("fr-FR")} • {event.location}
                                    </p>
                                    {event.description && (
                                        <p className="mt-3 text-sm leading-6 text-slate-700">
                                            {event.description}
                                        </p>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
                    <h2 className="mb-5 text-2xl font-bold text-slate-900">
                        Membres Inscrit
                    </h2>

                    {members.length === 0 ? (
                        <p className="text-slate-600">Aucun membre enregistré.</p>
                    ) : (
                        <div className="space-y-4">
                            {members.map((item) => (
                                <div
                                    key={item.id}
                                    className="rounded-2xl border border-blue-100 bg-blue-50 p-5"
                                >
                                    <h3 className="font-semibold text-slate-900">{item.name}</h3>
                                    <p className="mt-1 text-sm text-slate-500">{item.email}</p>
                                    <p className="mt-3 text-sm text-slate-700 capitalize">
                                        Rôle : {item.role}
                                    </p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
}