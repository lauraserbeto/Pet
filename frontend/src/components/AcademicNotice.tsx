/** Aviso exibido no rodapé do site, no acesso e no painel. */
export function AcademicNotice({ className }: { className?: string }) {
  return (
    <p className={className}>
      <strong className="font-semibold">Projeto acadêmico</strong> de Engenharia de Software da
      UniEVANGÉLICA. Pagamentos em ambiente de teste: nenhum valor real é cobrado.
    </p>
  );
}
