import { useState } from "react";
import { toast } from "sonner";
import { PawPrint, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "../../components/ui/button";
import { HamsterLoader } from "../../components/ui/HamsterLoader";
import { ConfirmDialog } from "../../components/ConfirmDialog";
import { PetFormDialog } from "../../components/tutor/PetFormDialog";
import { ApiError } from "../../lib/httpClient";
import { usePets } from "../../lib/hooks/usePets";
import { petAge, petBirthDate, petKind, petWeight } from "../../lib/petDisplay";
import type { Pet } from "../../lib/services/petService";

export function TutorPets() {
  const { pets, isLoading, isError, refetch, removePet, isRemoving } = usePets();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Pet | null>(null);
  // Confirmação no diálogo do app em vez de window.confirm() (G22).
  const [petToDelete, setPetToDelete] = useState<Pet | null>(null);

  const openForm = (pet: Pet | null) => {
    setEditing(pet);
    setFormOpen(true);
  };

  const confirmDelete = async () => {
    const pet = petToDelete;
    setPetToDelete(null);
    if (!pet || isRemoving) return;
    try {
      await removePet(pet.id);
      toast.success("Pet removido.");
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Erro ao remover pet.");
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <HamsterLoader message="Carregando seus pets..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 lg:px-8">
      <ConfirmDialog
        open={!!petToDelete}
        title={`Remover ${petToDelete?.name ?? "pet"}?`}
        description="O pet sai da sua lista. O histórico de atendimentos, pagamentos e avaliações é preservado."
        confirmLabel="Remover pet"
        destructive
        onConfirm={() => void confirmDelete()}
        onCancel={() => setPetToDelete(null)}
      />
      <PetFormDialog open={formOpen} pet={editing} onOpenChange={setFormOpen} />

      <div className="mx-auto max-w-5xl space-y-8">
        <header className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Meus Pets</h1>
            <p className="mt-2 text-slate-600">
              Mantenha os dados em dia para pedir uma reserva mais rápido.
            </p>
          </div>
          {pets.length > 0 && (
            <Button variant="soft" className="gap-2" onClick={() => openForm(null)}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Novo pet
            </Button>
          )}
        </header>

        {isError && pets.length === 0 ? (
          <div
            role="alert"
            className="space-y-3 rounded-2xl border border-slate-200 bg-white p-8 text-center"
          >
            <p className="text-slate-700">Não foi possível carregar seus pets.</p>
            <Button variant="outline" onClick={() => void refetch()}>
              Tentar novamente
            </Button>
          </div>
        ) : pets.length === 0 ? (
          <div className="flex flex-col items-center rounded-2xl border border-dashed border-[var(--color-primary-200)] bg-white p-12 text-center">
            <span className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[var(--color-primary-100)] text-[var(--color-primary-700)]">
              <PawPrint size={32} aria-hidden="true" />
            </span>
            <h2 className="mb-2 text-xl font-semibold text-slate-800">Cadastre seu primeiro pet</h2>
            <p className="mb-6 max-w-sm text-slate-600">
              Com o pet cadastrado, você já pode reservar hotéis e agendar pet sitters.
            </p>
            <Button className="gap-2" onClick={() => openForm(null)}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              Novo pet
            </Button>
          </div>
        ) : (
          <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {pets.map((pet) => {
              const birth = petBirthDate(pet.birth_date);
              return (
                <li
                  key={pet.id}
                  className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[var(--color-primary-100)] text-[var(--color-primary-700)]">
                      <PawPrint className="h-7 w-7" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <h2 className="break-words text-lg font-bold text-slate-900">{pet.name}</h2>
                      <p className="break-words text-sm text-slate-600">{petKind(pet)}</p>
                    </div>
                  </div>
                  <dl className="my-5 grid grid-cols-2 gap-4">
                    <div>
                      <dt className="text-sm text-slate-600">Idade</dt>
                      <dd className="font-semibold text-slate-900">{petAge(pet.birth_date)}</dd>
                      {birth && <dd className="text-xs text-slate-600">Nasc. {birth}</dd>}
                    </div>
                    <div>
                      <dt className="text-sm text-slate-600">Peso</dt>
                      <dd className="font-semibold text-slate-900">{petWeight(pet.weight_kg)}</dd>
                    </div>
                  </dl>
                  <div className="mt-auto flex gap-2 border-t border-slate-100 pt-4">
                    <Button
                      variant="outline"
                      className="flex-1 gap-2"
                      disabled={isRemoving}
                      aria-label={`Editar pet ${pet.name}`}
                      onClick={() => openForm(pet)}
                    >
                      <Pencil className="h-4 w-4" aria-hidden="true" />
                      Editar
                    </Button>
                    <Button
                      variant="outline"
                      className="gap-2 text-red-700 hover:bg-red-50 hover:text-red-700"
                      disabled={isRemoving}
                      aria-busy={isRemoving}
                      aria-label={`Excluir pet ${pet.name}`}
                      onClick={() => !isRemoving && setPetToDelete(pet)}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                      Excluir
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
