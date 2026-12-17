import { useState } from "react";
import { Link } from "react-router";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { Check, ChevronDown, ShieldCheck } from "lucide-react";
import { Button } from "../components/ui/button";
import { ClosingBand, ColorBlock, StepLine } from "../components/institutional/blocks";
import { EASE, heading } from "../components/institutional/styles";
import { cn } from "../lib/utils";
import recepcaoImg from "../assets/imgs/parceiros/recepcao.webp";
import gatoImg from "../assets/imgs/sobre/gato.webp";
import passeioImg from "../assets/imgs/sobre/passeio.webp";

/*
 * Conteúdo revisado na auditoria visual (G20, decisão "remover"): só o que a
 * plataforma oferece hoje, sem números nem promessas sem fonte. Os painéis
 * ilustrativos repetem telas que existem e vêm marcados como exemplo.
 */
type Business = "store" | "services";

const solutions = {
  store: {
    title: "Lojas e Pet Shops",
    text: "Publique seu catálogo no Shopping e acompanhe os pedidos dos tutores pelo painel.",
    features: [
      "Catálogo de produtos com preço, categoria e estoque",
      "Pedidos com status e endereço de entrega do tutor",
      "Indicadores de pedidos e vendas no painel",
      "Perfil público da loja na vitrine",
    ],
    color: "bg-[var(--color-primary-500)] text-[var(--color-secondary-950)]",
    side: "bg-[var(--color-primary-300)]",
    panelTitle: "Pedidos recebidos",
    rows: [
      { name: "Ração para cães", detail: "1 unidade", price: "R$ 149,90", status: "Pago" },
      { name: "Cama confort", detail: "1 unidade", price: "R$ 70,00", status: "Pago" },
      { name: "Bolinha de borracha", detail: "3 unidades", price: "R$ 44,70", status: "Concluído" },
    ],
  },
  services: {
    title: "Hotéis e Pet Sitters",
    text: "Cadastre seus serviços e organize as solicitações de hospedagem e passeio em uma agenda.",
    features: [
      "Agenda com confirmação ou recusa de cada solicitação",
      "Serviços com preço por diária ou por hora",
      "Cobrança antecipada (simulada) ou presencial, à sua escolha",
      "Avaliações de tutores após atendimentos concluídos",
    ],
    color: "bg-[var(--color-secondary-800)] text-white",
    side: "bg-[var(--color-secondary-400)]",
    panelTitle: "Agenda da semana",
    rows: [
      { name: "Hospedagem", detail: "Cachorro, 2 diárias", price: "R$ 240,00", status: "Pendente" },
      { name: "Passeio", detail: "Cachorro, 1 hora", price: "R$ 40,00", status: "Pendente" },
      { name: "Hospedagem", detail: "Gato, 3 diárias", price: "R$ 360,00", status: "Confirmado" },
    ],
  },
} satisfies Record<Business, unknown>;

const statusTone: Record<string, string> = {
  Pago: "bg-blue-50 text-blue-700",
  Pendente: "bg-amber-50 text-amber-800",
  Confirmado: "bg-emerald-50 text-emerald-800",
  Concluído: "bg-emerald-50 text-emerald-800",
};

const steps = [
  {
    title: "Cadastre-se",
    text: "Informe os dados do negócio. Lojas e hotéis usam CNPJ; pet sitters, CPF ou CNPJ.",
  },
  {
    title: "Passe pela análise",
    text: "A equipe Pet+ confere o cadastro. Pet sitters também respondem a um questionário.",
  },
  {
    title: "Apareça para os tutores",
    text: "Complete o perfil, publique produtos ou serviços e comece a receber pedidos.",
  },
];

const faqs = [
  {
    q: "Como funciona a parceria com o Pet+?",
    a: "O Pet+ conecta lojas, hotéis e pet sitters a tutores. Depois da aprovação do cadastro, você usa um painel para gerenciar perfil público, produtos e pedidos (lojas) ou serviços e agenda (hotéis e pet sitters).",
  },
  {
    q: "Quais são as taxas cobradas pela plataforma?",
    a: "Nesta versão o cadastro é gratuito e a plataforma não retém comissão sobre pedidos ou agendamentos.",
  },
  {
    q: "Como e quando recebo pelos meus serviços?",
    a: "Nesta versão o Pet+ não faz repasse de valores. Pedidos de produtos são pagos no checkout (ambiente de testes) e o pagamento antecipado de agendamentos é simulado; pagamentos presenciais são combinados com o tutor. Os valores aparecem no Financeiro do painel como referência.",
  },
  {
    q: "Preciso ter CNPJ para me cadastrar?",
    a: "Lojas e hotéis se cadastram com CNPJ. Pet sitters podem usar CPF ou CNPJ e passam por uma avaliação de perfil antes de aparecer na vitrine. Todo cadastro de parceiro é analisado pela equipe Pet+.",
  },
];

const container = "mx-auto max-w-7xl px-4 sm:px-6 lg:px-8";

export function PartnersPage() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="overflow-x-clip bg-white">
        <section className="overflow-hidden bg-[var(--color-secondary-200)]">
          <div className={cn(container, "grid gap-6 lg:min-h-[540px] lg:grid-cols-[1.1fr_1fr]")}>
            <div className="self-center pt-12 lg:py-16">
              <h1 className="text-balance text-[2.6rem] font-black leading-[1.05] tracking-tight text-[var(--color-secondary-700)] sm:text-6xl lg:text-[4.25rem]">
                Seu negócio pet mais perto dos tutores
              </h1>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-700 sm:text-xl">
                Lojas, hotéis e pet sitters publicam no Pet+ o que oferecem e cuidam de pedidos,
                serviços e agenda em um só painel.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild className="h-12 rounded-xl px-6 text-base font-extrabold">
                  <Link to="/register">Cadastrar meu negócio</Link>
                </Button>
                <Button
                  asChild
                  className="h-12 rounded-xl border-2 border-[var(--color-secondary-700)] bg-transparent px-6 text-base font-extrabold text-[var(--color-secondary-700)] shadow-none hover:bg-white/50"
                >
                  <a href="#solucoes">Ver como funciona</a>
                </Button>
              </div>
            </div>
            <div className="relative flex items-end justify-center self-end pt-4 lg:pt-10">
              <motion.div
                aria-hidden="true"
                initial={{ scale: 0.6 }}
                animate={{ scale: 1 }}
                transition={{ duration: 1.1, ease: EASE }}
                className="absolute -bottom-[30%] aspect-square w-[110%] max-w-[600px] rounded-full bg-[var(--color-secondary-50)]"
              />
              <motion.img
                src={recepcaoImg}
                alt="Recepcionista de hotel pet com um cachorrinho no colo"
                initial={{ y: "14%" }}
                animate={{ y: 0 }}
                transition={{ duration: 1.1, ease: EASE, delay: 0.1 }}
                className="relative w-full max-w-[540px]"
              />
            </div>
          </div>
        </section>

        <Solutions />

        <section className="bg-[var(--color-secondary-50)] py-16 lg:py-24">
          <div className={container}>
            <h2 className={heading}>O que muda no seu dia a dia</h2>
            <div className="mt-10 grid gap-4 lg:grid-cols-12">
              <ColorBlock
                title="Você aparece na vitrine"
                text="Tutores encontram seu perfil com serviços, preços, fotos e avaliações reais."
                className="bg-[var(--color-secondary-200)] text-[var(--color-secondary-900)] lg:col-span-7"
                image={gatoImg}
                alt="Gato dentro de um cesto de palha"
                imageClassName="right-4 h-[200px] lg:h-[88%]"
              />
              <ColorBlock
                title="Você vê os números"
                text="Pedidos, agendamentos e valores do período, direto no painel."
                className="bg-[var(--color-primary-500)] pb-40 text-[var(--color-secondary-950)] lg:col-span-5 lg:pb-8"
              >
                <div
                  className="absolute bottom-0 right-7 flex h-32 items-end gap-2"
                  aria-hidden="true"
                >
                  {[38, 62, 50, 84, 70, 100].map((height, index) => (
                    <motion.span
                      key={height}
                      initial={{ scaleY: 0.15 }}
                      whileInView={{ scaleY: 1 }}
                      viewport={{ once: true, margin: "0px 0px -40px" }}
                      transition={{ duration: 0.9, ease: EASE, delay: index * 0.08 }}
                      className="w-6 origin-bottom rounded-t-lg bg-white"
                      style={{ height: `${height}%` }}
                    />
                  ))}
                </div>
              </ColorBlock>
              <ColorBlock
                title="Seus dados ficam protegidos"
                text="Documento e contatos pessoais ficam fora do perfil público."
                className="bg-white text-[var(--color-secondary-900)] lg:col-span-5"
              >
                <motion.div
                  aria-hidden="true"
                  initial={{ rotate: -14, scale: 0.8 }}
                  whileInView={{ rotate: 0, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.9, ease: EASE }}
                  className="absolute bottom-5 right-6 hidden lg:block"
                >
                  <ShieldCheck
                    className="h-28 w-28 text-[var(--color-secondary-500)]"
                    strokeWidth={1.5}
                  />
                </motion.div>
              </ColorBlock>
              <ColorBlock
                title="Sua agenda fica em ordem"
                text="Veja o dia ou a semana e confirme, recuse ou conclua cada solicitação."
                className="bg-[var(--color-secondary-800)] text-white lg:col-span-7"
                image={passeioImg}
                alt="Cuidadora passeando com três cachorros"
                imageClassName="right-6 h-[210px] lg:h-[86%]"
              />
            </div>
          </div>
        </section>

        <section className={cn(container, "py-16 lg:py-24")}>
          <h2 className={heading}>Do cadastro à vitrine</h2>
          <StepLine items={steps} />
        </section>

        <Faq />

        <ClosingBand
          title="Pronto para receber novos clientes?"
          text="O cadastro é gratuito. Depois da análise da equipe Pet+, complete seu perfil para aparecer aos tutores."
          to="/register"
          action="Cadastrar meu negócio"
        />
      </div>
    </MotionConfig>
  );
}

function Solutions() {
  const [business, setBusiness] = useState<Business>("store");
  const current = solutions[business];

  return (
    <section id="solucoes" className={cn(container, "scroll-mt-20 py-16 lg:py-24")}>
      <h2 className={heading}>Um painel para cada tipo de negócio</h2>
      <div
        role="group"
        aria-label="Tipo de negócio"
        className="mt-8 grid gap-1 rounded-2xl bg-[var(--color-secondary-50)] p-1.5 sm:inline-grid sm:grid-cols-2"
      >
        {(Object.keys(solutions) as Business[]).map((key) => (
          <button
            key={key}
            type="button"
            aria-pressed={business === key}
            onClick={() => setBusiness(key)}
            className="relative min-h-12 rounded-xl px-6 font-[family-name:var(--font-display)] text-base font-extrabold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-secondary-600)]"
          >
            {business === key && (
              <motion.span
                layoutId="partner-business"
                transition={{ duration: 0.5, ease: EASE }}
                className="absolute inset-0 rounded-xl bg-[var(--color-secondary-900)]"
              />
            )}
            <span
              className={cn(
                "relative transition-colors duration-300",
                business === key ? "text-white" : "text-[var(--color-secondary-900)]"
              )}
            >
              {solutions[key].title}
            </span>
          </button>
        ))}
      </div>

      <div className="mt-6 grid overflow-hidden rounded-3xl lg:grid-cols-[1fr_1.15fr]">
        <div className={cn("p-7 sm:p-11", current.color)}>
          <h3 className="text-2xl font-black sm:text-3xl">{current.title}</h3>
          <p className="mt-3 max-w-md text-[17px] leading-relaxed">{current.text}</p>
          <ul className="mt-6 space-y-3.5">
            {current.features.map((feature) => (
              <li key={feature} className="flex gap-3 font-semibold">
                <Check className="mt-0.5 h-5 w-5 shrink-0" strokeWidth={3.5} aria-hidden="true" />
                {feature}
              </li>
            ))}
          </ul>
        </div>
        <div
          className={cn(
            "flex items-center p-4 sm:p-11",
            current.side
          )}
        >
          <motion.div
            key={business}
            initial={{ y: 28 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.7, ease: EASE }}
            className="w-full rounded-2xl bg-white p-5 shadow-[0_18px_40px_-18px_rgb(16_41_60/0.45)] sm:p-6"
          >
            <div className="flex items-baseline justify-between gap-3 pb-3">
              <p className="font-[family-name:var(--font-display)] text-lg font-extrabold text-[var(--color-secondary-900)] sm:text-xl">
                {current.panelTitle}
              </p>
              <span className="text-sm text-slate-600">Exemplo</span>
            </div>
            <ul className="divide-y divide-slate-200 border-t border-slate-200">
              {current.rows.map((row) => (
                <li
                  key={`${row.name}-${row.detail}`}
                  className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3.5"
                >
                  <div className="min-w-32 flex-1">
                    <p className="font-semibold text-slate-900">{row.name}</p>
                    <p className="text-sm text-slate-600">{row.detail}</p>
                  </div>
                  <p className="font-bold text-slate-900">{row.price}</p>
                  <span
                    className={cn(
                      "rounded-full px-3 py-1 text-xs font-semibold",
                      statusTone[row.status]
                    )}
                  >
                    {row.status}
                  </span>
                </li>
              ))}
            </ul>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section className="bg-[var(--color-secondary-50)] py-16 lg:py-24">
      <div className={cn(container, "grid gap-8 lg:grid-cols-[1fr_1.6fr] lg:gap-16")}>
        <h2 className={heading}>Perguntas frequentes</h2>
        <div className="divide-y-2 divide-[var(--color-secondary-200)] border-y-2 border-[var(--color-secondary-200)]">
          {faqs.map((item, index) => {
            const isOpen = open === index;
            return (
              <div key={item.q}>
                <h3>
                  <button
                    type="button"
                    id={`faq-${index}`}
                    aria-expanded={isOpen}
                    aria-controls={`faq-${index}-resposta`}
                    onClick={() => setOpen(isOpen ? null : index)}
                    className="flex w-full items-center justify-between gap-4 rounded-lg py-5 text-left text-lg font-extrabold text-[var(--color-secondary-900)] transition-colors hover:text-[var(--color-secondary-700)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-secondary-600)] sm:text-xl"
                  >
                    {item.q}
                    <ChevronDown
                      aria-hidden="true"
                      strokeWidth={3}
                      className={cn(
                        "h-6 w-6 shrink-0 text-[var(--color-primary-600)] transition-transform duration-300",
                        isOpen && "rotate-180"
                      )}
                    />
                  </button>
                </h3>
                <div id={`faq-${index}-resposta`} role="region" aria-labelledby={`faq-${index}`}>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0 }}
                        animate={{ height: "auto" }}
                        exit={{ height: 0 }}
                        transition={{ duration: 0.4, ease: EASE }}
                        className="overflow-hidden"
                      >
                        <p className="max-w-2xl pb-6 leading-relaxed text-slate-700">{item.a}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default PartnersPage;
