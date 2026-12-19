import { Baby, Cookie, Database, Eye, Globe, Lock, Mail, RefreshCcw, ServerCrash, Share2, Shield, UserX } from "lucide-react";
import type { LegalDocument } from "./types";

export const privacyDocument: LegalDocument = {
  lastUpdated: "18 de dezembro de 2026",
  sections: [
    {
      id: "introducao",
      icon: Shield,
      title: "1. Sobre esta política",
      content: `O Pet+ é um projeto acadêmico do curso de Engenharia de Software da UniEVANGÉLICA. Não é uma empresa, e o site existe para demonstrar e avaliar o sistema.

Esta política explica quais dados o sistema registra, para que servem e onde ficam. Ela segue os princípios da Lei Geral de Proteção de Dados (LGPD, Lei nº 13.709/2018).

**Recomendação**: por ser um ambiente de demonstração, evite cadastrar dados que você não queira ver guardados nele.`,
    },
    {
      id: "coleta",
      icon: Database,
      title: "2. Dados que registramos",
      content: `**De todas as contas**:
• Nome completo, e-mail e senha (a senha é guardada apenas de forma embaralhada, sem como ser lida);
• Telefone e foto de perfil, se você informar;
• Data e versão dos termos aceitos no cadastro;
• Quais avisos do site você já viu.

**De tutores**:
• Endereços de entrega;
• Pets: nome, espécie, raça, peso, data de nascimento e observações de saúde;
• Carrinho, favoritos, pedidos, agendamentos e observações enviadas ao parceiro;
• Avaliações e comentários.

**De lojas, hotéis e pet sitters**:
• Nome comercial e CPF ou CNPJ;
• Telefone, endereço, fotos, horários, serviços, produtos e preços;
• No caso do pet sitter, a experiência, as fotos do ambiente e as respostas do questionário de candidatura.

**Registros técnicos**: a API anota o horário e o resultado de cada acesso, sem o conteúdo enviado. As empresas de hospedagem podem registrar dados da conexão, como o endereço IP.

Não pedimos CPF de tutores, não coletamos localização e não há login por redes sociais.`,
    },
    {
      id: "finalidade",
      icon: Eye,
      title: "3. Para que usamos",
      content: `Usamos os dados para fazer o sistema funcionar:
• Criar a conta, permitir o acesso e recuperar a senha;
• Processar pedidos, agendamentos e avaliações;
• Analisar o cadastro de parceiros;
• Mostrar a cada parceiro os pedidos e atendimentos dele;
• Encontrar erros e proteger o sistema contra uso indevido.

Não enviamos propaganda e não usamos os dados para criar perfil de consumo.`,
    },
    {
      id: "compartilhamento",
      icon: Share2,
      title: "4. Quem recebe os dados",
      content: `**Outras pessoas no Pet+**:
• O perfil público de lojas e hotéis mostra nome, telefone, endereço e fotos;
• O perfil público do pet sitter mostra nome, foto, cidade e serviços;
• A loja recebe nome, e-mail, telefone e endereço de entrega de quem fez o pedido;
• O hotel ou pet sitter recebe nome, e-mail e telefone do tutor e os dados do pet, inclusive as observações de saúde;
• O telefone e o endereço do pet sitter só aparecem para o tutor depois que o atendimento é confirmado;
• Nas avaliações públicas aparecem o primeiro nome, a inicial do sobrenome e a foto de perfil;
• A administração do projeto consulta contas, cadastros e candidaturas.

**Serviços usados pelo projeto**:
• Vercel, que hospeda o site, e Railway, que hospeda a API e o banco de dados;
• Resend, que envia os e-mails de recuperação de senha e de recusa de cadastro;
• ViaCEP, que recebe o CEP digitado para preencher o endereço;
• Mercado Pago, em ambiente de teste, que recebe os itens e valores do pedido quando essa opção está ligada;
• Sentry, que recebe registros técnicos de erro quando está ligado, com os dados pessoais removidos;
• Google Fonts, de onde o navegador baixa as letras usadas no site.

Não vendemos nem alugamos dados.`,
    },
    {
      id: "seguranca",
      icon: Lock,
      title: "5. Como protegemos",
      content: `• Conexão criptografada entre o navegador, o site e a API;
• Senhas guardadas com bcrypt;
• Acesso conferido no servidor conforme o perfil e o dono de cada informação;
• Limite de tentativas nas rotas de acesso;
• CPF, CNPJ e motivo de recusa fora das páginas públicas.

Nenhum sistema é totalmente seguro, e este é um projeto em desenvolvimento. Use uma senha que você não use em outros lugares.`,
    },
    {
      id: "cookies",
      icon: Cookie,
      title: "6. O que fica no seu navegador",
      content: `O Pet+ não usa cookies de propaganda nem de medição de audiência. Para funcionar, o site guarda no seu navegador:
• A sua sessão e os dados básicos da conta;
• O carrinho de quem ainda não entrou;
• Os avisos já vistos;
• O rascunho de uma reserva ou compra em andamento;
• O seu e-mail, se você marcar para lembrar dele.

Sair da conta encerra a sessão neste navegador. Você também pode limpar os dados do site nas opções do navegador. Ao abrir o Mercado Pago, valem as regras dele.`,
    },
    {
      id: "retencao",
      icon: ServerCrash,
      title: "7. Por quanto tempo guardamos",
      content: `Os dados ficam no banco enquanto o ambiente do projeto estiver ativo. Ainda não há exclusão automática por prazo.

• Links de recuperação de senha valem por 1 hora e só funcionam uma vez;
• Carrinhos parados por mais de 30 dias são esvaziados no próximo acesso;
• Pets com histórico de atendimento são arquivados, em vez de apagados;
• Cada pedido guarda uma cópia do endereço usado na entrega.`,
    },
    {
      id: "direitos",
      icon: UserX,
      title: "8. Seus direitos",
      content: `A LGPD garante, entre outros, o direito de saber quais dados existem sobre você, corrigi-los, receber uma cópia e pedir a exclusão.

**O que você já faz no site**:
• Corrigir nome, telefone, foto, endereços e pets;
• Remover endereços, pets e favoritos, respeitando pedidos e atendimentos em andamento.

**O que depende da equipe**: cópia dos dados e exclusão da conta. O site ainda não tem essas opções. Faça o pedido pelo canal indicado na seção 12.`,
    },
    {
      id: "menores",
      icon: Baby,
      title: "9. Menores de idade",
      content: `O Pet+ é destinado a maiores de 18 anos. O cadastro não pede a data de nascimento da pessoa, então o sistema não consegue conferir a idade.

Se souber de um cadastro feito por menor, avise a equipe para que ele seja removido.`,
    },
    {
      id: "internacional",
      icon: Globe,
      title: "10. Dados fora do Brasil",
      content: `Os serviços de hospedagem, e-mail e registro de erros usados pelo projeto são de empresas estrangeiras. Por isso, os dados podem ser guardados ou processados fora do Brasil.`,
    },
    {
      id: "alteracoes",
      icon: RefreshCcw,
      title: "11. Mudanças nesta política",
      content: `Quando o texto mudar, a data e a versão no topo desta página também mudam. O cadastro registra a versão aceita naquele momento.`,
    },
    {
      id: "contato",
      icon: Mail,
      title: "12. Contato",
      content: `O projeto é mantido por estudantes e não tem um encarregado de dados formalmente nomeado.

Para dúvidas ou pedidos sobre os seus dados, envie uma mensagem direta para o Instagram **@pet_plusbr**. Não escreva dados pessoais nos comentários, que são públicos, e nunca envie a sua senha.

Ao usar o Instagram, valem também as regras de privacidade dele.`,
    },
  ],
};
