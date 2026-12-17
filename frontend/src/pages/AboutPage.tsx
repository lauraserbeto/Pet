import { Link } from "react-router";
import { MotionConfig, motion } from "motion/react";
import { ShieldCheck, Star } from "lucide-react";
import { Button } from "../components/ui/button";
import { ClosingBand, ColorBlock, RisingImage, StepLine } from "../components/institutional/blocks";
import { EASE, heading } from "../components/institutional/styles";
import { cn } from "../lib/utils";
import sitterImg from "../assets/imgs/sobre/sitter.webp";
import spanielImg from "../assets/imgs/sobre/spaniel.webp";
import gatoImg from "../assets/imgs/sobre/gato.webp";
import hotelImg from "../assets/imgs/sobre/pug.webp";
import passeioImg from "../assets/imgs/sobre/passeio.webp";
import comprasImg from "../assets/imgs/sobre/compras.webp";

/*
 * Só entram aqui fatos do projeto. Não publicar número de usuários, de
 * parceiros ou metas numéricas sem fonte.
 */
const timeline = [
  { title: "2023", text: "Identificamos a falta de um lugar que reunisse os serviços para pets." },
  { title: "2025", text: "Criamos a nossa plataforma web." },
  { title: "2026", text: "Compra, agendamento e avaliação passam a funcionar de ponta a ponta." },
];

const services = [
  {
    to: "/hotels",
    title: "Hotelaria",
    text: "Compare serviços, comodidades e preço da diária antes de reservar.",
    action: "Ver hotéis",
    image: hotelImg,
    color: "bg-[var(--color-secondary-500)]",
  },
  {
    to: "/walkers",
    title: "Pet Sitter",
    text: "Passeios e cuidados com profissionais aprovados pela nossa equipe.",
    action: "Ver pet sitters",
    image: passeioImg,
    color: "bg-[var(--color-primary-500)]",
  },
  {
    to: "/shopping",
    title: "Shopping",
    text: "Ração, brinquedos e acessórios de lojas parceiras.",
    action: "Ver produtos",
    image: comprasImg,
    color: "bg-[var(--color-secondary-200)]",
  },
];

const goals = [
  {
    title: "Pagamento de verdade",
    text: "Hoje o pagamento é de teste. O próximo passo é a cobrança real, com repasse para o parceiro.",
  },
  {
    title: "Presença nacional",
    text: "Queremos ter parceiros aprovados em todas as capitais brasileiras.",
  },
  {
    title: "Adoção responsável",
    text: "Queremos aproximar ONGs de famílias preparadas para receber um pet.",
  },
];

export function AboutPage() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="overflow-x-clip bg-white">
        <section className="overflow-hidden bg-[var(--color-primary-100)]">
          <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 lg:min-h-[540px] lg:grid-cols-2 lg:px-8">
            <div className="self-center pt-12 lg:py-16">
              <h1 className="text-balance text-[2.75rem] font-black leading-[1.04] tracking-tight text-[var(--color-secondary-700)] sm:text-6xl lg:text-7xl">
                Cuidar é a nossa missão
              </h1>
              <p className="mt-5 max-w-lg text-lg leading-relaxed text-slate-700 sm:text-xl">
                O Pet+ reúne hotéis, pet sitters e lojas em um só lugar, para o tutor resolver a
                rotina do pet sem pular de site em site.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild className="h-12 rounded-xl px-6 text-base font-extrabold">
                  <Link to="/hotels">Explorar serviços</Link>
                </Button>
                <Button
                  asChild
                  className="h-12 rounded-xl border-2 border-[var(--color-secondary-700)] bg-transparent px-6 text-base font-extrabold text-[var(--color-secondary-700)] shadow-none hover:bg-white/60"
                >
                  <Link to="/partners">Seja um parceiro</Link>
                </Button>
              </div>
            </div>
            <div className="relative flex h-[360px] items-end justify-center self-end sm:h-[440px] lg:h-full">
              <motion.div
                aria-hidden="true"
                initial={{ scale: 0.6 }}
                animate={{ scale: 1 }}
                transition={{ duration: 1.1, ease: EASE }}
                className="absolute -bottom-[18%] aspect-square w-full max-w-[560px] rounded-full bg-[var(--color-primary-500)]"
              />
              <motion.img
                src={sitterImg}
                alt="Pet sitter segurando um cachorrinho no colo"
                initial={{ y: "14%" }}
                animate={{ y: 0 }}
                transition={{ duration: 1.1, ease: EASE, delay: 0.1 }}
                className="relative h-[96%] w-auto max-w-none lg:h-[510px]"
              />
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="grid gap-6 lg:grid-cols-[1fr_1.25fr] lg:gap-16">
            <h2 className={heading}>Nossa história</h2>
            <div className="max-w-2xl space-y-4 text-lg leading-relaxed text-slate-700">
              <p>
                O Pet+ nasceu de quatro estudantes de Engenharia de Software que perceberam o mesmo
                problema: quem tem pet compra em um lugar, agenda em outro e nem sempre sabe em quem
                confiar.
              </p>
              <p>
                Ouvimos tutores, desenhamos a plataforma e construímos o caminho completo, da busca
                até a avaliação de quem atendeu.
              </p>
            </div>
          </div>
          <StepLine items={timeline} />
        </section>

        <section className="bg-[var(--color-secondary-50)] py-16 lg:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className={heading}>O que nos guia todos os dias</h2>
            <div className="mt-10 grid gap-4 lg:grid-cols-12">
              <ColorBlock
                title="Amor pelos animais"
                text="Na reserva, o tutor conta a quem vai atender do que o pet precisa."
                className="bg-[var(--color-secondary-800)] text-white lg:col-span-7"
                image={spanielImg}
                alt="Cachorro de óculos escuros tomando limonada"
                imageClassName="right-0 h-[210px] lg:h-[78%]"
              />
              <ColorBlock
                title="Segurança e confiança"
                text="Todo parceiro passa por análise antes de aparecer no site."
                className="bg-[var(--color-primary-500)] text-[var(--color-secondary-950)] lg:col-span-5"
              >
                <motion.div
                  aria-hidden="true"
                  initial={{ rotate: -14, scale: 0.8 }}
                  whileInView={{ rotate: 0, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.9, ease: EASE }}
                  className="absolute bottom-5 right-6 hidden lg:block"
                >
                  <ShieldCheck className="h-32 w-32 text-white" strokeWidth={1.5} />
                </motion.div>
              </ColorBlock>
              <ColorBlock
                title="Comunidade"
                text="Só avalia quem comprou ou foi atendido. A nota de um tutor ajuda o próximo a escolher."
                className="bg-white text-[var(--color-secondary-900)] lg:col-span-5"
              >
                <div className="mt-6 flex gap-1.5" aria-hidden="true">
                  {[0, 1, 2, 3, 4].map((index) => (
                    <motion.span
                      key={index}
                      initial={{ scale: 0.3, rotate: -35 }}
                      whileInView={{ scale: 1, rotate: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.6, ease: EASE, delay: 0.15 + index * 0.09 }}
                    >
                      <Star className="h-9 w-9 fill-[var(--color-primary-500)] text-[var(--color-primary-500)]" />
                    </motion.span>
                  ))}
                </div>
              </ColorBlock>
              <ColorBlock
                title="Praticidade"
                text="Produtos de lojas diferentes no mesmo carrinho e todos os agendamentos na mesma conta."
                className="bg-[var(--color-secondary-200)] text-[var(--color-secondary-900)] lg:col-span-7"
                image={gatoImg}
                alt="Gato dentro de um cesto de palha"
                imageClassName="right-4 h-[200px] lg:h-[88%]"
              />
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <h2 className={heading}>Tudo para o seu pet em um só lugar</h2>
          <ul className="mt-10 grid gap-8 md:grid-cols-3 md:gap-5">
            {services.map((item, index) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className="group block rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-secondary-700)] focus-visible:ring-offset-4"
                >
                  <div
                    className={cn(
                      "flex h-[300px] items-end justify-center overflow-hidden rounded-3xl px-4 pt-6",
                      item.color
                    )}
                  >
                    {/* Dois níveis: o de fora reage ao mouse, o de dentro sobe na rolagem. */}
                    <div className="flex h-full items-end transition-transform duration-500 ease-out group-hover:-translate-y-2 group-hover:scale-[1.04] motion-reduce:transition-none">
                      <RisingImage
                        src={item.image}
                        alt=""
                        delay={index * 0.12}
                        className="max-h-full w-auto object-contain object-bottom"
                      />
                    </div>
                  </div>
                  <h3 className="mt-5 text-2xl font-black text-[var(--color-secondary-900)]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-slate-700">{item.text}</p>
                  <span className="mt-3 inline-block font-[family-name:var(--font-display)] font-extrabold text-[var(--color-secondary-700)] underline decoration-2 underline-offset-[6px] transition-[text-underline-offset] duration-300 group-hover:underline-offset-[9px]">
                    {item.action}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="bg-[var(--color-secondary-800)] py-16 text-white lg:py-24">
          <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[1fr_1.4fr] lg:gap-16 lg:px-8">
            <h2 className={cn(heading, "text-white")}>Para onde estamos caminhando</h2>
            <ul className="divide-y divide-white/25 border-y border-white/25">
              {goals.map((item) => (
                <li key={item.title} className="py-6">
                  <h3 className="text-2xl font-extrabold">{item.title}</h3>
                  <p className="mt-1 max-w-xl leading-relaxed text-[var(--color-secondary-100)]">
                    {item.text}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <ClosingBand
          title="Faça parte da família Pet+"
          text="Crie sua conta para cuidar do seu pet ou para oferecer seus serviços."
          to="/register"
          action="Criar conta gratuita"
        />
      </div>
    </MotionConfig>
  );
}
