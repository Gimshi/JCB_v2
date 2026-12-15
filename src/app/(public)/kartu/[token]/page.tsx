import Link from "next/link";
import { notFound } from "next/navigation";
import MemberCardTemplate from "@/components/shared/MemberCardTemplate";
import { getPublicCardByToken } from "@/services/memberService";
import { formatIndonesianDate } from "@/utils/date";

type Props = {
  params: Promise<{ token: string }>;
};

export const dynamic = "force-dynamic";

export default async function PublicMemberCardPage({ params }: Props) {
  const { token } = await params;
  const card = await getPublicCardByToken(token);

  if (!card) {
    notFound();
  }

  return (
    <section className="w-full bg-surface py-8 md:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-5 space-y-4">
          <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-secondary">
            KARTU JEMAAT RESMI
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl text-primary leading-tight">
            {card.fullName}
          </h1>
          <div className="rounded-2xl bg-surface-container-lowest border border-outline-variant/40 p-5 space-y-2.5 text-sm text-secondary">
            <p>
              <span className="font-semibold text-on-surface">Nomor Kartu:</span>{" "}
              <span className="font-mono text-primary font-semibold">{card.cardNumber}</span>
            </p>
            <p>
              <span className="font-semibold text-on-surface">Tanggal Lahir:</span>{" "}
              {formatIndonesianDate(card.birthDate)}
            </p>
            <p>
              <span className="font-semibold text-on-surface">Tempat Tinggal:</span>{" "}
              {card.residence}
            </p>
          </div>
          <div>
            <Link
              href="/kartu-jemaat"
              className="inline-flex items-center justify-center px-5 py-2.5 min-h-[44px] rounded-xl border border-outline-variant/60 text-xs font-semibold uppercase tracking-wider text-primary hover:bg-surface-container"
            >
              Pendaftaran Kartu Baru
            </Link>
          </div>
        </div>

        <div className="lg:col-span-7 flex justify-center">
          <div className="w-full max-w-lg">
            <MemberCardTemplate
              data={{
                fullName: card.fullName,
                birthDate: card.birthDate,
                address: card.residence,
                cardNumber: card.cardNumber,
              }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
