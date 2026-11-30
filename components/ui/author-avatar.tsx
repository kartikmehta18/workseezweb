import Image from "next/image";

/** Fills its parent (relative, rounded, overflow-hidden) with the picture, or the author's initial without one. */
export function AuthorAvatar({ author, avatar }: { author: string; avatar?: string }) {
  if (avatar) return <Image src={avatar} alt="" fill sizes="34px" draggable={false} className="object-cover" />;
  return (
    <span aria-hidden className="grid size-full place-items-center bg-brand-navy font-semibold uppercase text-white">
      {author.replace("@", "").charAt(0)}
    </span>
  );
}
