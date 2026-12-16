import { Image } from "./image";

export function Icon({ name, className = "" }: { name: string; className?: string }) {
  return <Image className={`icon ${className}`} src={`/icons/${name}-fine.svg`} alt="" width={24} height={24} aria-hidden="true" />;
}
