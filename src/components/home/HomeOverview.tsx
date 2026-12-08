import Link from "next/link";
import type { ReactNode } from "react";
import { HomePhotoFrame } from "@/components/home/HomePhotoFrame";
import { mirror } from "@/lib/homeTheme";

export function HomeOverview({
  meals,
  schedule,
  shopping,
  photoUrls,
}: {
  meals: ReactNode;
  schedule: ReactNode;
  shopping: ReactNode;
  photoUrls: string[];
}) {
  return (
    <div className="grid items-start gap-5 min-[520px]:grid-cols-2 sm:gap-8">
      <div className="flex min-w-0 flex-col gap-3">
        {meals}
        {photoUrls.length > 0 ? (
          <div className="h-[clamp(16rem,45vw,28rem)] overflow-hidden rounded-xl">
            <HomePhotoFrame photoUrls={photoUrls} />
          </div>
        ) : (
          <Link href="/settings" className={`inline-flex min-h-11 items-center text-sm ${mirror.secondary}`}>
            가족 사진 추가
          </Link>
        )}
      </div>
      <div className="flex min-w-0 flex-col gap-3">
        {schedule}
        <div className={`border-t pt-3 ${mirror.hairline}`}>{shopping}</div>
      </div>
    </div>
  );
}
