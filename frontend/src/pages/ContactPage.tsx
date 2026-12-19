import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Link } from "react-router";
import { INSTAGRAM_HANDLE, INSTAGRAM_URL } from "../config/contact";
import {
  ChevronRight,
  ArrowUp,
  ChevronDown,
  PawPrint,
  HelpCircle,
  GraduationCap,
  Instagram,
} from "lucide-react";

/* ═══════════════════════════════════════════════
   FAQ DATA
   ═══════════════════════════════════════════════ */

const faqs = [
  {
    id: "faq1",
    question: "Como faço para cadastrar meu pet na plataforma?",
    answer:
      'Após entrar como Tutor, acesse "Meus Pets" e escolha "Novo Pet". Informe os dados solicitados, como nome, espécie, raça e observações de saúde.',
  },
  {
    id: "faq2",
    question: "Qual o prazo para resposta do atendimento?",
    answer:
      "Não há prazo garantido. O Pet+ é um projeto acadêmico, sem atendimento comercial nem chat ao vivo.",
  },
  {
    id: "faq3",
    question: "Como funciona o cancelamento de uma reserva?",
    answer:
      "Consulte o agendamento na sua conta para verificar as ações disponíveis. O cancelamento depende do estado e do horário do atendimento. Nos pré-pagamentos simulados, cancelamentos elegíveis registram estorno integral simulado; não há devolução financeira real nem percentuais de reembolso por antecedência.",
  },
  {
    id: "faq4",
    question: "Quero ser um Parceiro Pet+. Como faço?",
    answer:
      'Clique em "Cadastre-se", escolha seu perfil de parceiro e preencha os dados solicitados. Pet Sitters também passam pela candidatura. O acesso às operações depende da aprovação; não há prazo de análise garantido.',
  },
  {
    id: "faq5",
    question: "Como reportar um problema com um serviço ou produto?",
    answer:
      "Descreva o que aconteceu por mensagem direta no Instagram @pet_plusbr. Não escreva dados pessoais nos comentários, que são públicos. Não existe um botão de disputa nesta versão.",
  },
];

/* ═══════════════════════════════════════════════
   FAQ ITEM
   ═══════════════════════════════════════════════ */

function FaqItem({
  item,
  isOpen,
  onToggle,
}: {
  item: (typeof faqs)[0];
  isOpen: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="border border-slate-100 rounded-xl bg-white shadow-sm overflow-hidden transition-shadow hover:shadow-md">
      <button
        onClick={onToggle}
        className="w-full flex items-center gap-3 px-4 sm:px-5 py-4 text-left group"
        aria-expanded={isOpen}
      >
        <div
          className={`shrink-0 p-2 rounded-lg transition-colors ${
            isOpen
              ? "bg-[var(--color-primary-500)] text-[var(--color-primary-950)]"
              : "bg-slate-100 text-slate-400 group-hover:bg-[var(--color-primary-50)] group-hover:text-[var(--color-primary-500)]"
          }`}
        >
          <HelpCircle className="h-4 w-4" />
        </div>
        <span
          className={`flex-1 text-sm sm:text-base font-semibold transition-colors font-[family-name:var(--font-display)] ${
            isOpen ? "text-[var(--color-primary-700)]" : "text-slate-800"
          }`}
        >
          {item.question}
        </span>
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.25 }}
          className="shrink-0"
        >
          <ChevronDown
            className={`h-4 w-4 transition-colors ${
              isOpen ? "text-[var(--color-primary-500)]" : "text-slate-400"
            }`}
          />
        </motion.div>
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            key="content"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="px-4 sm:px-5 pb-4 pt-0">
              <div className="border-t border-slate-100 pt-3">
                <p className="text-sm text-slate-600 leading-relaxed">
                  {item.answer}
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function InstagramContact() {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 sm:p-8">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2.5 rounded-xl bg-violet-50 text-violet-600">
          <Instagram className="h-5 w-5" aria-hidden="true" />
        </div>
        <h2 className="text-lg sm:text-xl font-bold text-slate-900 font-[family-name:var(--font-display)]">
          Nosso Instagram
        </h2>
      </div>
      <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
        Envie dúvidas, sugestões e problemas por mensagem direta para{" "}
        <strong className="font-semibold text-slate-900">{INSTAGRAM_HANDLE}</strong>. Pedidos de
        cópia ou exclusão dos seus dados também são feitos por lá.
      </p>
      <p className="mt-3 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900 leading-relaxed">
        Não escreva dados pessoais nos comentários, que são públicos, e nunca envie a sua senha.
      </p>
      <a
        href={INSTAGRAM_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-5 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[var(--color-primary-500)] text-[var(--color-primary-950)] font-semibold text-sm shadow-sm hover:bg-[var(--color-primary-400)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-700)] focus-visible:ring-offset-2"
      >
        <Instagram className="h-4 w-4" aria-hidden="true" />
        Abrir {INSTAGRAM_HANDLE}
      </a>
    </div>
  );
}

/* ═══════════════════════════════════════════════
   CONTACT PAGE
   ═══════════════════════════════════════════════ */

export function ContactPage() {
  const [showTop, setShowTop] = useState(false);
  const [openFaqs, setOpenFaqs] = useState<Set<string>>(new Set());

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 400);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const toggleFaq = (id: string) => {
    setOpenFaqs((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  return (
    <div className="font-[family-name:var(--font-body)] bg-slate-50 min-h-screen">
      {/* ─── Hero ─── */}
      <section className="relative bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-500 overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-40 h-40 rounded-full bg-white/30 blur-3xl" />
          <div className="absolute bottom-10 right-10 w-60 h-60 rounded-full bg-white/20 blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full bg-white/10 blur-3xl" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-1.5 text-xs sm:text-sm text-white/60 mb-6">
            <Link to="/" className="hover:text-white transition-colors">
              Home
            </Link>
            <ChevronRight className="h-3 w-3" />
            <span className="text-white font-medium">Contato</span>
          </nav>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white font-[family-name:var(--font-display)] leading-tight">
              Como podemos ajudar?
            </h1>
            <p className="mt-3 text-sm sm:text-base text-white/80 max-w-2xl leading-relaxed">
              Tire suas dúvidas ou fale com o Pet+ pelo Instagram.
            </p>
          </motion.div>
        </div>
      </section>

      {/* ─── Form + Sidebar ─── */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="grid lg:grid-cols-5 gap-8 lg:gap-12">
          {/* Form Column */}
          <div className="lg:col-span-3">
            <InstagramContact />
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-2 space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5"
            >
              <div className="flex items-center gap-2.5 mb-3">
                <GraduationCap className="h-5 w-5 text-violet-600" aria-hidden="true" />
                <h3 className="font-bold text-slate-900 font-[family-name:var(--font-display)]">
                  Projeto acadêmico
                </h3>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">
                O Pet+ é um trabalho de Engenharia de Software da UniEVANGÉLICA. Não há
                escritório, telefone nem atendimento comercial, e nenhum valor real é cobrado.
              </p>
            </motion.div>

            {/* Quick Links */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: 0.3 }}
              className="bg-gradient-to-br from-violet-600 to-indigo-600 rounded-2xl p-5 text-white"
            >
              <div className="flex items-center gap-2 mb-3">
                <PawPrint className="h-5 w-5" />
                <h3 className="font-bold font-[family-name:var(--font-display)]">
                  Links Úteis
                </h3>
              </div>
              <div className="space-y-2">
                {[
                  { to: "/about", label: "Quem Somos" },
                  { to: "/terms", label: "Termos de Uso" },
                  { to: "/privacy", label: "Política de Privacidade" },
                  { to: "/shopping", label: "Shopping Pet" },
                ].map((lnk) => (
                  <Link
                    key={lnk.to}
                    to={lnk.to}
                    className="flex items-center gap-2 text-sm text-white/80 hover:text-white transition-colors py-1"
                  >
                    <ChevronRight className="h-3.5 w-3.5" />
                    {lnk.label}
                  </Link>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ─── FAQ Section ─── */}
      <section className="bg-white border-t border-slate-100">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-8"
          >
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 font-[family-name:var(--font-display)]">
              Dúvidas mais comuns
            </h2>
            <p className="text-sm text-slate-500 mt-2 max-w-lg mx-auto">
              Se não encontrar o que procura, envie uma mensagem pelo Instagram.
            </p>
          </motion.div>

          <div className="space-y-3">
            {faqs.map((faq, i) => (
              <motion.div
                key={faq.id}
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-30px" }}
                transition={{ duration: 0.3, delay: i * 0.05 }}
              >
                <FaqItem
                  item={faq}
                  isOpen={openFaqs.has(faq.id)}
                  onToggle={() => toggleFaq(faq.id)}
                />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Floating Back to Top ─── */}
      <AnimatePresence>
        {showTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            transition={{ duration: 0.25 }}
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="fixed bottom-6 right-6 sm:bottom-8 sm:right-8 z-50 h-11 w-11 sm:h-12 sm:w-12 rounded-full bg-violet-600 text-white shadow-lg shadow-violet-200 flex items-center justify-center hover:bg-violet-700 transition-colors"
            aria-label="Voltar ao topo"
          >
            <ArrowUp className="h-5 w-5" />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
