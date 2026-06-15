import Image from "next/image";
import { prisma } from "@/lib/prisma";
import { getCurrentMember } from "@/lib/session";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

async function registerToActivity(formData: FormData) {
    "use server";

    const member = await getCurrentMember();

    if (!member) {
        redirect("/sign-in");
    }

    const eventId = Number(formData.get("eventId"));

    if (!eventId) {
        return;
    }

    const existingRegistration = await prisma.activityRegistration.findUnique({
        where: {
            memberId_eventId: {
                memberId: member.id,
                eventId,
            },
        },
    });

    if (!existingRegistration) {
        await prisma.activityRegistration.create({
            data: {
                memberId: member.id,
                eventId,
            },
        });
    }

    revalidatePath("/activite");
    revalidatePath("/compte");
}

async function unregisterFromActivity(formData: FormData) {
    "use server";

    const member = await getCurrentMember();

    if (!member) {
        redirect("/sign-in");
    }

    const eventId = Number(formData.get("eventId"));

    if (!eventId) {
        return;
    }

    await prisma.activityRegistration.deleteMany({
        where: {
            memberId: member.id,
            eventId,
        },
    });

    revalidatePath("/activite");
    revalidatePath("/compte");
}

export default async function ActivitePage() {
    const member = await getCurrentMember();

    const events = await prisma.event.findMany({
        orderBy: { date: "asc" },
        include: member
            ? {
                registrations: {
                    where: {
                        memberId: member.id,
                    },
                },
            }
            : undefined,
    });

    return (
        <div className="space-y-10 mt-5 mb-20">
            <div className="max-w-3xl space-y-4">
                <h1 className="text-5xl font-extrabold text-slate-900">
                    Découvrez les activités de 93moove
                </h1>
                <p className="text-lg leading-8 text-slate-600">
                    Retrouvez les différentes activités et ateliers de l’association.
                </p>
            </div>

            {events.length === 0 ? (
                <div className="rounded-3xl border border-slate-200 bg-white p-7 text-slate-600 shadow-sm">
                    Aucune activité pour le moment.
                </div>
            ) : (
                <div className="grid gap-6 md:grid-cols-2">
                    {events.map((event) => {
                        const isRegistered =
                            member &&
                            "registrations" in event &&
                            Array.isArray(event.registrations) &&
                            event.registrations.length > 0;

                        return (
                            <article
                                key={event.id}
                                className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm"
                            >
                                {event.imageUrl && (
                                    <div className="relative h-56 w-full">
                                        <Image
                                            src={event.imageUrl}
                                            alt={event.title}
                                            fill
                                            className="object-cover"
                                        />
                                    </div>
                                )}

                                <div className="p-7">
                                    <h2 className="text-2xl font-bold text-slate-900">
                                        {event.title}
                                    </h2>

                                    <p className="mt-3 text-sm text-slate-500">
                                        {new Date(event.date).toLocaleString("fr-FR")} • {event.location}
                                    </p>

                                    {event.description && (
                                        <p className="mt-4 leading-7 text-slate-700">
                                            {event.description}
                                        </p>
                                    )}

                                    <div className="mt-6">
                                        {!member ? (
                                            <p className="text-sm text-slate-600">
                                                Connectez-vous pour vous inscrire à cette activité.
                                            </p>
                                        ) : isRegistered ? (
                                            <div className="flex flex-wrap items-center gap-3">
                        <span className="inline-block rounded-full bg-green-100 px-4 py-2 text-sm font-medium text-green-700">
                          Déjà inscrit
                        </span>

                                                <form action={unregisterFromActivity}>
                                                    <input type="hidden" name="eventId" value={event.id} />
                                                    <button className="rounded-2xl bg-red-600 px-5 py-3 font-medium text-white transition hover:bg-red-700">
                                                        Se désinscrire
                                                    </button>
                                                </form>
                                            </div>
                                        ) : (
                                            <form action={registerToActivity}>
                                                <input type="hidden" name="eventId" value={event.id} />
                                                <button className="rounded-2xl bg-blue-600 px-5 py-3 font-medium text-white transition hover:bg-blue-700">
                                                    S’inscrire à l’activité
                                                </button>
                                            </form>
                                        )}
                                    </div>
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}
        </div>
    );
}