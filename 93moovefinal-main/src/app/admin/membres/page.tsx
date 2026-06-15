import { prisma } from "@/lib/prisma";
import { getCurrentMember } from "@/lib/session";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

async function updateMemberRole(formData: FormData) {
    "use server";

    const currentMember = await getCurrentMember();

    if (!currentMember || currentMember.role !== "admin") {
        throw new Error("Accès refusé");
    }

    const memberId = Number(formData.get("memberId"));
    const role = String(formData.get("role") || "").trim();

    if (!memberId || !role) {
        return;
    }

    if (role !== "admin" && role !== "adherent") {
        return;
    }

    await prisma.member.update({
        where: { id: memberId },
        data: { role },
    });

    revalidatePath("/admin");
    revalidatePath("/admin/membres");
    revalidatePath("/compte");
}

export default async function AdminMembresPage() {
    const currentMember = await getCurrentMember();

    if (!currentMember) {
        redirect("/sign-in");
    }

    if (currentMember.role !== "admin") {
        redirect("/compte");
    }

    const members = await prisma.member.findMany({
        orderBy: { createdAt: "desc" },
    });

    return (
        <div className="space-y-10 mt-5 mb-20">
            <div className="space-y-3">
                <h1 className="text-5xl font-extrabold text-slate-900">
                    Gestion des membres
                </h1>
                <p className="text-lg text-slate-600">
                    Modifie le rôle des comptes inscrits.
                </p>
            </div>

            <section className="space-y-4">
                {members.length === 0 ? (
                    <div className="rounded-3xl border border-slate-200 bg-white p-7 text-slate-600 shadow-sm">
                        Aucun membre enregistré.
                    </div>
                ) : (
                    members.map((member) => {
                        const isMe = member.id === currentMember.id;

                        return (
                            <div
                                key={member.id}
                                className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:flex-row md:items-center md:justify-between"
                            >
                                <div>
                                    <h2 className="text-xl font-bold text-slate-900">
                                        {member.name}
                                    </h2>
                                    <p className="mt-1 text-sm text-slate-500">{member.email}</p>
                                    <p className="mt-2 text-sm text-slate-700">
                                        Rôle actuel :{" "}
                                        <span className="font-semibold capitalize">{member.role}</span>
                                        {isMe && " (vous)"}
                                    </p>
                                </div>

                                <form action={updateMemberRole} className="flex items-center gap-3">
                                    <input type="hidden" name="memberId" value={member.id} />

                                    <select
                                        name="role"
                                        defaultValue={member.role}
                                        disabled={isMe}
                                        className="rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 disabled:cursor-not-allowed disabled:bg-slate-100"
                                    >
                                        <option value="adherent">Adhérent</option>
                                        <option value="admin">Admin</option>
                                    </select>

                                    <button
                                        disabled={isMe}
                                        className="rounded-2xl bg-blue-600 px-5 py-3 font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
                                    >
                                        Enregistrer
                                    </button>
                                </form>
                            </div>
                        );
                    })
                )}
            </section>
        </div>
    );
}