import { useRef, type ReactNode } from "react";
import { motion, useScroll, useSpring } from "motion/react";
import { Link } from "react-router";
import { cn } from "../../lib/utils";
import { Button } from "../ui/button";
import { EASE, heading } from "./styles";
import duplaImg from "../../assets/imgs/sobre/dupla.webp";

/**
 * Peças comuns das telas institucionais (Sobre Nós e Parceiros).
 *
 * Movimento: as figuras sobem de dentro dos blocos e a linha se desenha com a
 * rolagem. O texto nunca depende da animação para aparecer.
 */

/** Figura que sobe de dentro do bloco quando ele entra na tela. */
export function RisingImage({
  src,
  alt,
  className,
  delay = 0,
}: {
  src: string;
  alt: string;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.img
      src={src}
      alt={alt}
      initial={{ y: "22%" }}
      whileInView={{ y: 0 }}
      viewport={{ once: true, margin: "0px 0px -60px" }}
      transition={{ duration: 1, ease: EASE, delay }}
      className={className}
    />
  );
}

/** Sequência em três pontos: vertical no celular, horizontal a partir de md. */
export function StepLine({ items }: { items: { title: string; text: string }[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.95", "start 0.45"] });
  const progress = useSpring(scrollYProgress, { stiffness: 90, damping: 24 });

  return (
    <ol ref={ref} className="relative mt-12 grid gap-10 md:grid-cols-3 md:gap-0">
      <div
        className="absolute bottom-0 left-[11px] top-0 w-1 rounded-full bg-[var(--color-secondary-100)] md:bottom-auto md:left-0 md:right-0 md:top-[11px] md:h-1 md:w-auto"
        aria-hidden="true"
      />
      <motion.div
        style={{ scaleX: progress }}
        className="absolute left-0 right-0 top-[11px] hidden h-1 origin-left rounded-full bg-[var(--color-primary-500)] md:block"
        aria-hidden="true"
      />
      <motion.div
        style={{ scaleY: progress }}
        className="absolute bottom-0 left-[11px] top-0 w-1 origin-top rounded-full bg-[var(--color-primary-500)] md:hidden"
        aria-hidden="true"
      />
      {items.map((item, index) => (
        <li key={item.title} className="relative pl-12 md:pl-0 md:pr-8 md:pt-12">
          <motion.span
            aria-hidden="true"
            initial={{ scale: 0.4 }}
            whileInView={{ scale: 1 }}
            viewport={{ once: true, margin: "0px 0px -80px" }}
            transition={{ duration: 0.7, ease: EASE, delay: index * 0.18 }}
            className="absolute left-0 top-0 h-[26px] w-[26px] rounded-full border-[6px] border-[var(--color-primary-500)] bg-white"
          />
          <p className="font-[family-name:var(--font-display)] text-[1.65rem] font-black leading-tight text-[var(--color-secondary-900)]">
            {item.title}
          </p>
          <p className="mt-2 text-slate-700">{item.text}</p>
        </li>
      ))}
    </ol>
  );
}

/** Chamada final: fundo claro, com o laranja da marca no botão e atrás dos pets. */
export function ClosingBand({
  title,
  text,
  to,
  action,
}: {
  title: string;
  text: string;
  to: string;
  action: string;
}) {
  return (
    <section className="overflow-hidden bg-[var(--color-primary-100)]">
      <div className="mx-auto grid max-w-7xl items-end gap-6 px-4 sm:px-6 md:grid-cols-[1.2fr_1fr] lg:px-8">
        <div className="self-center pt-12 md:py-16">
          <h2 className={heading}>{title}</h2>
          <p className="mt-4 max-w-lg text-lg leading-relaxed text-slate-700">{text}</p>
          <Button asChild className="mt-7 h-12 rounded-xl px-6 text-base font-extrabold">
            <Link to={to}>{action}</Link>
          </Button>
        </div>
        <div className="relative flex justify-center pt-8">
          <motion.div
            aria-hidden="true"
            initial={{ scale: 0.6 }}
            whileInView={{ scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.1, ease: EASE }}
            className="absolute -bottom-[35%] aspect-square w-full max-w-[460px] rounded-full bg-[var(--color-primary-300)]"
          />
          <RisingImage
            src={duplaImg}
            alt="Gato laranja e cachorro dourado sentados lado a lado"
            className="relative max-h-[320px] w-auto max-w-full"
          />
        </div>
      </div>
    </section>
  );
}

/** Bloco colorido com título, texto e, opcionalmente, uma figura na base. */
export function ColorBlock({
  title,
  text,
  className,
  image,
  alt = "",
  imageClassName,
  children,
}: {
  title: string;
  text: string;
  className: string;
  image?: string;
  alt?: string;
  imageClassName?: string;
  children?: ReactNode;
}) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-3xl p-7 sm:p-8 lg:min-h-[290px]",
        image && "pb-[230px] lg:pb-8",
        className
      )}
    >
      <h3 className="text-2xl font-black sm:text-3xl">{title}</h3>
      <p className={cn("mt-3 max-w-sm text-[17px] leading-relaxed", image && "lg:max-w-[17rem]")}>
        {text}
      </p>
      {children}
      {image && (
        <RisingImage
          src={image}
          alt={alt}
          className={cn("absolute bottom-0 w-auto max-w-none", imageClassName)}
        />
      )}
    </div>
  );
}
