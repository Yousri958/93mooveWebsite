export default function ProjetsPage() {
    const projets = [
        {
            title: "Tournoi quartier 93",
            text: "Un événement convivial pour rassembler les jeunes autour du sport et du respect.",
        },
        {
            title: "Ateliers d’expression",
            text: "Des espaces pour parler, créer, partager et valoriser les idées locales.",
        },
        {
            title: "Accompagnement associatif",
            text: "Aide à la structuration de projets portés par les habitants et les bénévoles.",
        },
    ];

    return (
        <div className="space-y-10 mt-5 mb-85">
            <div className="max-w-3xl space-y-4">
                <h1 className="text-5xl font-extrabold text-slate-900">
                    Des initiatives pensées pour avoir un impact local durable
                </h1>
                <p className="text-lg leading-8 text-slate-600">
                    Nos projets s’inscrivent dans une dynamique collective et répondent à
                    des besoins réels du territoire.
                </p>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
                {projets.map((projet) => (
                    <div
                        key={projet.title}
                        className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                    >
                        <h2 className="text-2xl font-bold text-slate-900">{projet.title}</h2>
                        <p className="mt-4 leading-7 text-slate-600">{projet.text}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}