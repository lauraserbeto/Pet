import { useState, useEffect, type FormEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Link } from "react-router";
import { toast } from "sonner";
import { CONTACT_EMAIL, PROJECT_REPOSITORY } from "../config/contact";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import {
  ChevronRight,
  ArrowUp,
  Mail,
  Send,
  ChevronDown,
  PawPrint,
  HelpCircle,
  User,
  AtSign,
  FileText,
  MessageSquare,
  ExternalLink,
  GraduationCap,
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
      "Descreva o que aconteceu pelo canal indicado nesta página. Se ele for público, não escreva nome, e-mail, endereço nem outros dados pessoais. Não existe um botão de disputa nesta versão.",
  },
];

const subjects = [
  "Selecione o assunto",
  "Dúvida sobre serviços",
  "Problema com reserva",
  "Reclamação",
  "Sugestão",
  "Quero ser Parceiro",
  "Imprensa / Parcerias",
  "Outro",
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

/** Sem e-mail configurado, o canal da equipe é o repositório, que é público. */
function RepositoryContact() {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 sm:p-8">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2.5 rounded-xl bg-violet-50 text-violet-600">
          <MessageSquare className="h-5 w-5" aria-hidden="true" />
        </div>
        <h2 className="text-lg sm:text-xl font-bold text-slate-900 font-[family-name:var(--font-display)]">
          Fale com a equipe
        </h2>
      </div>
      <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
        Dúvidas, sugestões e problemas podem ser enviados pela área “Issues” do projeto no GitHub.
        É preciso ter uma conta lá.
      </p>
      <p className="mt-3 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900 leading-relaxed">
        Essa área é pública. Não escreva dados pessoais nem senhas. Para pedir a cópia ou a exclusão
        dos seus dados, peça apenas que a equipe entre em contato.
      </p>
      <a
        href={`${PROJECT_REPOSITORY}/issues`}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-5 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[var(--color-primary-500)] text-[var(--color-primary-950)] font-semibold text-sm shadow-sm hover:bg-[var(--color-primary-400)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-700)] focus-visible:ring-offset-2"
      >
        <ExternalLink className="h-4 w-4" aria-hidden="true" />
        Abrir no GitHub
      </a>
    </div>
  );
}

/* ═══════════════════════════════════════════════
   CONTACT PAGE
   ═══════════════════════════════════════════════ */

export function ContactPage({ contactEmail = CONTACT_EMAIL }: { contactEmail?: string }) {
  const [showTop, setShowTop] = useState(false);
  const [openFaqs, setOpenFaqs] = useState<Set<string>>(new Set());
  const [submitted, setSubmitted] = useState(false);

  // Form state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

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

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !subject || subject === subjects[0] || !message.trim()) {
      toast.error("Preencha todos os campos obrigatórios.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast.error("Informe um e-mail válido.");
      return;
    }
    // E-20: não há endpoint de contato. Em vez de anunciar um envio que não
    // aconteceu, abrimos o aplicativo de e-mail da pessoa com a mensagem pronta.
    const body = `${message.trim()}\n\n—\n${name.trim()}\n${email.trim()}`;
    window.location.href = `mailto:${contactEmail}?subject=${encodeURIComponent(
      `[Pet+] ${subject}`
    )}&body=${encodeURIComponent(body)}`;
    setSubmitted(true);
  };

  const resetForm = () => {
    setSubmitted(false);
    setName("");
    setEmail("");
    setSubject("");
    setMessage("");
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
              Tire suas dúvidas ou fale com a equipe de estudantes que desenvolve o Pet+.
            </p>
          </motion.div>
        </div>
      </section>

      {/* ─── Form + Sidebar ─── */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="grid lg:grid-cols-5 gap-8 lg:gap-12">
          {/* Form Column */}
          <div className="lg:col-span-3">
            {!contactEmail && <RepositoryContact />}
            {contactEmail && <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4 }}
              className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 sm:p-8"
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2.5 rounded-xl bg-violet-50 text-violet-600">
                  <Send className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-lg sm:text-xl font-bold text-slate-900 font-[family-name:var(--font-display)]">
                    Envie sua mensagem
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500">
                    Preencha o formulário: abriremos seu e-mail com a mensagem
                    pronta. Revise e conclua o envio no seu aplicativo de e-mail.
                  </p>
                </div>
              </div>

              <AnimatePresence mode="wait">
                {submitted ? (
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="flex flex-col items-center justify-center py-12 text-center"
                  >
                    <div className="h-16 w-16 rounded-full bg-[var(--color-primary-50)] flex items-center justify-center mb-4">
                      <Mail className="h-8 w-8 text-[var(--color-primary-700)]" aria-hidden="true" />
                    </div>
                    <h3 className="text-lg font-bold text-slate-900 font-[family-name:var(--font-display)] mb-2">
                      Sua mensagem está pronta
                    </h3>
                    <p role="status" className="text-sm text-slate-600 max-w-sm mb-2 leading-relaxed">
                      Abrimos o seu aplicativo de e-mail com a mensagem preenchida.
                      Para concluir, envie por lá.
                    </p>
                    <p className="text-sm text-slate-600 max-w-sm mb-6 leading-relaxed">
                      Se nada abriu, escreva para{" "}
                      <a
                        href={`mailto:${contactEmail}`}
                        className="font-semibold text-[var(--color-primary-700)] underline underline-offset-2"
                      >
                        {contactEmail}
                      </a>
                      .
                    </p>
                    <button
                      onClick={resetForm}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--color-primary-500)] text-[var(--color-primary-950)] text-sm font-semibold hover:bg-[var(--color-primary-400)] transition-colors"
                    >
                      <MessageSquare className="h-4 w-4" aria-hidden="true" />
                      Escrever outra mensagem
                    </button>
                  </motion.div>
                ) : (
                  <motion.form
                    key="form"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onSubmit={handleSubmit}
                    className="space-y-5"
                  >
                    {/* Name + Email row */}
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="contact-name" className="flex items-center gap-1.5 text-sm font-medium text-slate-700 mb-1.5">
                          <User className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                          Nome completo *
                        </label>
                        <input
                          id="contact-name"
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Seu nome"
                          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-400 transition-all"
                        />
                      </div>
                      <div>
                        <label htmlFor="contact-email" className="flex items-center gap-1.5 text-sm font-medium text-slate-700 mb-1.5">
                          <AtSign className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                          E-mail *
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="seu@email.com"
                          className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-400 transition-all"
                        />
                      </div>
                    </div>

                    {/* Subject */}
                    <div>
                      <label htmlFor="contact-subject" className="flex items-center gap-1.5 text-sm font-medium text-slate-700 mb-1.5">
                        <FileText className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                        Assunto *
                      </label>
                      <Select value={subject || undefined} onValueChange={setSubject}>
                        <SelectTrigger id="contact-subject" className="w-full rounded-xl bg-slate-50 px-4 py-2.5 h-auto">
                          <SelectValue placeholder={subjects[0]} />
                        </SelectTrigger>
                        <SelectContent>
                          {subjects.slice(1).map((s) => (
                            <SelectItem key={s} value={s}>
                              {s}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Message */}
                    <div>
                      <label htmlFor="contact-message" className="flex items-center gap-1.5 text-sm font-medium text-slate-700 mb-1.5">
                        <MessageSquare className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                        Mensagem *
                      </label>
                      <textarea
                        id="contact-message"
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        rows={5}
                        placeholder="Descreva como podemos ajudar..."
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-400 transition-all resize-none"
                      />
                      <p className="text-xs text-slate-600 mt-1 text-right">
                        {message.length}/1000
                      </p>
                    </div>

                    {/* Submit */}
                    <button
                      type="submit"
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3 rounded-xl bg-[var(--color-primary-500)] text-[var(--color-primary-950)] font-semibold text-sm shadow-sm hover:bg-[var(--color-primary-400)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary-700)] focus-visible:ring-offset-2"
                    >
                      <Mail className="h-4 w-4" aria-hidden="true" />
                      Abrir e-mail com a mensagem
                    </button>
                    <p className="text-xs text-slate-500">
                      A mensagem é enviada pelo seu aplicativo de e-mail, para {contactEmail}.
                    </p>
                  </motion.form>
                )}
              </AnimatePresence>
            </motion.div>}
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
              Se não encontrar o que procura, fale com a equipe pelo canal indicado acima.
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
