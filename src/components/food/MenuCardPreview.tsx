import { IconToolsKitchen2 } from "@tabler/icons-react";

export function MenuCardPreview({ name, image }: { name: string; image: string | null }) {
  return (
    <>
      <span className="flex h-[76px] sm:h-24 w-full items-center justify-center overflow-hidden bg-cream text-stone">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt="" loading="lazy" className="h-full w-full object-cover" />
        ) : <IconToolsKitchen2 size={24} aria-hidden />}
      </span>
      <span className="line-clamp-2 break-keep px-3 py-2 text-sm font-semibold [overflow-wrap:anywhere]">{name}</span>
    </>
  );
}
