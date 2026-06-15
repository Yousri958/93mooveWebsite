import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { getCurrentMember } from "@/lib/session";
import { redirect } from "next/navigation";
import Link from "next/link";

async function createEvent(formData: FormData) {
    "use server";

    const member = await getCurrentMember();

    if (!member || member.role !== "admin") {
        throw new Error("Accès refusé");
    }

    const title = String(formData.get("title") || "").trim();
    const location = String(formData.get("location") || "").trim();
    const date = String(formData.get("date") || "").trim();
    const description = String(formData.get("description") || "").trim();
    const imageUrl = String(formData.get("imageUrl") || "").trim();

    if (!title || !location || !date) {
        return;
    }

    await prisma.event.create({
        data: {
            title,
            location,
            date: new Date(date),
            description: description || null,
            imageUrl: imageUrl || null,
        },
    });

    revalidatePath("/activite");
    revalidatePath("/activite/manage");
    revalidatePath("/compte");
    revalidatePath("/admin");
}

async function updateEvent(formData: FormData) {
    "use server";

    const member = await getCurrentMember();

    if (!member || member.role !== "admin") {
        throw new Error("Accès refusé");
    }

    const id = Number(formData.get("id"));
    const title = String(formData.get("title") || "").trim();
    const location = String(formData.get("location") || "").trim();
    const date = String(formData.get("date") || "").trim();
    const description = String(formData.get("description") || "").trim();
    const imageUrl = String(formData.get("imageUrl") || "").trim();

    if (!id || !title || !location || !date) {
        return;
    }

    await prisma.event.update({
        where: { id },
        data: {
            title,
            location,
            date: new Date(date),
            description: description || null,
            imageUrl: imageUrl || null,
        },
    });

    revalidatePath("/activite");
    revalidatePath("/activite/manage");
    revalidatePath("/compte");
    revalidatePath("/admin");
    redirect("/activite/manage");
}

async function deleteEvent(formData: FormData) {
    "use server";

    const member = await getCurrentMember();

    if (!member || member.role !== "admin") {
        throw new Error("Accès refusé");
    }

    const id = Number(formData.get("id"));

    if (!id) {
        return;
    }

    await prisma.event.delete({
        where: { id },
    });

    revalidatePath("/activite");
    revalidatePath("/activite/manage");
    revalidatePath("/compte");
    revalidatePath("/admin");
}

function formatDateTimeLocal(date: Date) {
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    const hours = String(d.getHours()).padStart(2, "0");
    const minutes = String(d.getMinutes()).padStart(2, "0");
    return `${year}-${month}-${day}T${hours}:${minutes}`;
}

export default async function ManageActivitePage({
                                                     searchParams,
                                                 }: {
    searchParams: Promise<{ edit?: string }>;
}) {
    const member = await getCurrentMember();

    if (!member) {
        redirect("/sign-in");
    }

    if (member.role !== "admin") {
        redirect("/compte");
    }

    const params = await searchParams;
    const editId = params.edit ? Number(params.edit) : null;

    const events = await prisma.event.findMany({
        orderBy: { date: "asc" },
    });

    const eventToEdit =
        editId && !Number.isNaN(editId)
            ? await prisma.event.findUnique({
                where: { id: editId },
            })
            : null;

    const isEditing = !!eventToEdit;

    return (
        <div className="space-y-10 mt-5 mb-20">
            <div className="space-y-3">
                <h1 className="text-5xl font-extrabold text-slate-900">
                    Gestion des activités
                </h1>
                <p className="text-lg text-slate-600">
                    ajoute, modifie et supprime les activités de l’association.
                </p>
            </div>

            <section className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
                <div className="mb-5 flex items-center justify-between gap-4">
                    <h2 className="text-2xl font-bold text-slate-900">
                        {isEditing ? "Modifier une activité" : "Ajouter une activité"}
                    </h2>

                    {isEditing && (
                        <Link
                            href="/activite/manage"
                            className="rounded-2xl border border-slate-300 bg-white px-4 py-2 text-slate-700 transition hover:bg-slate-50"
                        >
                            Annuler
                        </Link>
                    )}
                </div>

                <form
                    action={isEditing ? updateEvent : createEvent}
                    className="grid gap-4 md:grid-cols-2"
                >
                    {isEditing && <input type="hidden" name="id" value={eventToEdit.id} />}

                    <input
                        type="text"
                        name="title"
                        placeholder="Titre"
                        defaultValue={eventToEdit?.title ?? ""}
                        className="rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900"
                        required
                    />

                    <input
                        type="text"
                        name="location"
                        placeholder="Lieu"
                        defaultValue={eventToEdit?.location ?? ""}
                        className="rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900"
                        required
                    />

                    <input
                        type="datetime-local"
                        name="date"
                        defaultValue={
                            eventToEdit ? formatDateTimeLocal(eventToEdit.date) : ""
                        }
                        className="rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900"
                        required
                    />

                    <input
                        type="text"
                        name="imageUrl"
                        placeholder="URL de l'image ou /activites/image.jpg"
                        defaultValue={eventToEdit?.imageUrl ?? ""}
                        className="rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900"
                    />

                    <textarea
                        name="description"
                        placeholder="Description"
                        defaultValue={eventToEdit?.description ?? ""}
                        className="min-h-32 rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 md:col-span-2"
                    />

                    <button className="rounded-2xl bg-blue-600 px-5 py-3 font-medium text-white transition hover:bg-blue-700 md:col-span-2">
                        {isEditing ? "Mettre à jour l’activité" : "Ajouter l’activité"}
                    </button>
                </form>
            </section>

            <section className="space-y-4">
                <h2 className="text-2xl font-bold text-slate-900">
                    Liste des activités
                </h2>

                {events.length === 0 ? (
                    <div className="rounded-3xl border border-slate-200 bg-white p-7 text-slate-600 shadow-sm">
                        Aucune activité enregistrée.
                    </div>
                ) : (
                    <div className="space-y-4">
                        {events.map((event) => (
                            <div
                                key={event.id}
                                className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:flex-row md:items-center md:justify-between"
                            >
                                <div className="space-y-2">
                                    <h3 className="text-xl font-bold text-slate-900">
                                        {event.title}
                                    </h3>

                                    <p className="text-sm text-slate-500">
                                        {new Date(event.date).toLocaleString("fr-FR")} •{" "}
                                        {event.location}
                                    </p>

                                    {event.description && (
                                        <p className="text-slate-700">{event.description}</p>
                                    )}

                                    {event.imageUrl && (
                                        <p className="text-sm text-blue-700">
                                            Image : {event.imageUrl}
                                        </p>
                                    )}
                                </div>

                                <div className="flex items-center gap-3">
                                    <Link
                                        href={`/activite/manage?edit=${event.id}`}
                                        className="rounded-2xl bg-slate-500 px-5 py-3 font-medium text-white transition hover:bg-slate-600"
                                    >
                                        Modifier
                                    </Link>

                                    <form action={deleteEvent}>
                                        <input type="hidden" name="id" value={event.id} />
                                        <button className="rounded-2xl bg-red-600 px-5 py-3 font-medium text-white transition hover:bg-red-700">
                                            Supprimer
                                        </button>
                                    </form>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}