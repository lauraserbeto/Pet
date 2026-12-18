import { LegalDocumentPage } from "../components/legal/LegalDocumentPage";
import { privacyDocument } from "../content/legal/privacy";

export function PrivacyPage() {
  return (
    <LegalDocumentPage
      title="Política de Privacidade"
      subtitle="Quais dados o Pet+ registra, para que servem e onde ficam."
      document={privacyDocument}
      colorScheme="secondary"
      crossLink={{ to: "/terms", label: "Ler os Termos de Uso" }}
    />
  );
}
