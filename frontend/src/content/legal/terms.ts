import { AlertTriangle, Ban, CreditCard, FileText, Gavel, Mail, PawPrint, RefreshCcw, Scale, Shield, Users } from "lucide-react";
import type { LegalDocument } from "./types";

export const termsDocument: LegalDocument = {
  lastUpdated: "18 de dezembro de 2026",
  sections: [
    {
      id: "aceitacao",
      icon: FileText,
      title: "1. O que é o Pet+",
      content: `O Pet+ é um projeto acadêmico do curso de Engenharia de Software da UniEVANGÉLICA. Não é uma empresa nem uma loja em operação comercial.

**Nenhuma compra ou reserva feita aqui gera cobrança real.** Os pagamentos são simulados ou feitos no ambiente de teste do Mercado Pago.

Ao criar uma conta, você declara que leu estes termos e a Política de Privacidade e que tem pelo menos 18 anos.`,
    },
    {
      id: "definicoes",
      icon: Users,
      title: "2. Quem participa",
      content: `• **Tutor**: quem procura produtos ou serviços para o seu pet;
• **Loja**: parceiro que publica produtos;
• **Hotel**: parceiro que oferece hospedagem;
• **Pet sitter**: parceiro que oferece cuidados e passeios;
• **Administração**: equipe do projeto, que analisa os cadastros de parceiros.`,
    },
    {
      id: "cadastro",
      icon: Shield,
      title: "3. Conta e cadastro",
      content: `Ao usar o Pet+, você se compromete a:
• Informar dados corretos e que você pode usar;
• Manter a sua senha em segredo;
• Avisar a equipe se notar uso indevido da sua conta.

Parceiros passam por análise antes de aparecer no site. Pet sitters também enviam uma candidatura. Um cadastro recusado recebe o motivo e pode ser corrigido e reenviado.

A análise confere os dados informados. Ela não comprova a situação do parceiro em órgãos oficiais.`,
    },
    {
      id: "servicos",
      icon: PawPrint,
      title: "4. O que o sistema faz",
      content: `• Mostra produtos, hotéis e pet sitters cadastrados;
• Registra pedidos, separados por loja;
• Registra solicitações de hospedagem e de cuidado, que o parceiro confirma ou recusa;
• Permite avaliar compras e atendimentos concluídos.

O Pet+ não calcula frete e não faz entregas. O andamento do pedido mostrado na tela é informado pela loja.`,
    },
    {
      id: "obrigacoes",
      icon: Scale,
      title: "5. Uso correto",
      content: `Não é permitido:
• Publicar conteúdo ofensivo, falso ou que viole direitos de outras pessoas;
• Usar dados de terceiros sem autorização;
• Tentar acessar contas ou informações de outras pessoas;
• Sobrecarregar o site ou coletar dados de forma automática.`,
    },
    {
      id: "pagamentos",
      icon: CreditCard,
      title: "6. Pagamentos",
      content: `**Todos os pagamentos do site são de teste.**

• Pedidos: pagamento simulado ou ambiente de teste do Mercado Pago, conforme a configuração ativa. Nunca use um cartão verdadeiro;
• Agendamentos com pagamento antecipado: pagamento simulado dentro do próprio Pet+;
• Agendamentos com pagamento presencial: o sistema só registra a escolha.

O Pet+ não cobra taxa, não retém comissão e não repassa valores a parceiros.`,
    },
    {
      id: "cancelamento",
      icon: RefreshCcw,
      title: "7. Cancelamento e estorno",
      content: `**Agendamentos**:
• O tutor pode cancelar antes do horário de início;
• O parceiro pode recusar uma solicitação ou cancelar um atendimento confirmado antes do início;
• Se havia pagamento simulado, o sistema registra o estorno integral, também simulado;
• Uma solicitação com pagamento antecipado que não foi paga até o início pode ser encerrada pelos dois.

**Pedidos**:
• A loja pode cancelar antes do envio, e os itens voltam ao estoque;
• Pedidos com pagamento iniciado no Mercado Pago não podem ser cancelados pelo site nesta versão;
• O tutor ainda não tem a opção de cancelar um pedido.`,
    },
    {
      id: "propriedade",
      icon: Gavel,
      title: "8. Conteúdo",
      content: `Textos, fotos e avaliações continuam sendo de quem os enviou. Ao publicar, você autoriza a exibição no Pet+ para o funcionamento e a demonstração do projeto.

Envie apenas imagens e textos que você tem o direito de usar.`,
    },
    {
      id: "responsabilidade",
      icon: AlertTriangle,
      title: "9. Limites do projeto",
      content: `• O site pode sair do ar, mudar ou ter os dados apagados;
• Parte dos cadastros, produtos e preços pode ser de demonstração;
• Os horários e serviços exibidos não garantem um atendimento real.

Não dependa do Pet+ para uma necessidade real do seu animal. Em caso de emergência, procure um médico veterinário.`,
    },
    {
      id: "encerramento",
      icon: Ban,
      title: "10. Fim da conta",
      content: `A administração pode desativar contas que descumpram estes termos ou que tenham sido criadas para teste.

Para encerrar a sua conta, peça por mensagem direta no Instagram @pet_plusbr. O site ainda não tem essa opção.`,
    },
    {
      id: "modificacoes",
      icon: RefreshCcw,
      title: "11. Mudanças nos termos",
      content: `Quando o texto mudar, a data e a versão no topo desta página também mudam. O cadastro registra a versão aceita naquele momento.`,
    },
    {
      id: "contato",
      icon: Mail,
      title: "12. Contato",
      content: `Dúvidas, problemas e sugestões podem ser enviados por mensagem direta para o Instagram **@pet_plusbr**.`,
    },
  ],
};
