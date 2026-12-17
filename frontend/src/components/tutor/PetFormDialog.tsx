import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2, PawPrint } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "../ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "../ui/dialog";
import { FormField } from "../ui/form-field";
import { Input } from "../ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { Textarea } from "../ui/textarea";
import { ApiError } from "../../lib/httpClient";
import { petsQueryKey } from "../../lib/hooks/usePets";
import { petService, type Pet, type PetSpecies } from "../../lib/services/petService";

const petSchema = z.object({
  name: z.string().trim().min(1, "Nome obrigatório").max(100),
  species: z.enum(["DOG", "CAT", "OTHER"] as const),
  breed: z.string().trim().max(100).optional().or(z.literal("")),
  birth_date: z.string().optional().or(z.literal("")),
  weight_kg: z
    .union([z.string(), z.number()])
    .optional()
    .transform((v) => {
      if (v === "" || v === undefined || v === null) return undefined;
      const n = typeof v === "string" ? parseFloat(v) : v;
      return Number.isFinite(n) ? n : undefined;
    })
    .pipe(z.number().positive("Peso deve ser maior que zero").max(200, "Máx 200kg").optional()),
  medical_notes: z.string().trim().max(2000).optional().or(z.literal("")),
});

type PetForm = z.input<typeof petSchema>;

const EMPTY: PetForm = {
  name: "",
  species: "DOG",
  breed: "",
  birth_date: "",
  weight_kg: "",
  medical_notes: "",
};

/** Cadastro e edição de pet, usado em Meus Pets e dentro da reserva. */
export function PetFormDialog({
  open,
  pet = null,
  onOpenChange,
  onSaved,
}: {
  open: boolean;
  /** Pet em edição; sem ele, o formulário cadastra um novo. */
  pet?: Pet | null;
  onOpenChange: (open: boolean) => void;
  onSaved?: (pet: Pet) => void;
}) {
  const client = useQueryClient();
  const [saving, setSaving] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm<PetForm>({ resolver: zodResolver(petSchema), defaultValues: EMPTY });

  useEffect(() => {
    if (!open) return;
    reset(
      pet
        ? {
            name: pet.name,
            species: pet.species,
            breed: pet.breed ?? "",
            birth_date: pet.birth_date?.substring(0, 10) ?? "",
            weight_kg: pet.weight_kg ?? "",
            medical_notes: pet.medical_notes ?? "",
          }
        : EMPTY
    );
  }, [open, pet, reset]);

  const onSubmit = handleSubmit(async (values) => {
    if (saving) return;
    const payload = {
      name: values.name,
      species: values.species as PetSpecies,
      breed: values.breed || undefined,
      birth_date: values.birth_date ? new Date(values.birth_date).toISOString() : null,
      weight_kg: (values.weight_kg as number | undefined) ?? null,
      medical_notes: values.medical_notes || undefined,
    };
    setSaving(true);
    try {
      const saved = pet
        ? await petService.update(pet.id, payload)
        : await petService.create(payload);
      void client.invalidateQueries({ queryKey: petsQueryKey });
      toast.success(pet ? "Pet atualizado!" : "Pet adicionado com sucesso!");
      onSaved?.(saved);
      onOpenChange(false);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : "Erro ao salvar pet.");
    } finally {
      setSaving(false);
    }
  });

  return (
    <Dialog open={open} onOpenChange={(next) => !saving && onOpenChange(next)}>
      <DialogContent className="max-h-[90vh] w-[calc(100vw-2rem)] max-w-lg overflow-y-auto rounded-2xl p-6">
        <DialogTitle className="flex items-center gap-2 text-2xl font-bold text-slate-900">
          <PawPrint className="text-[var(--color-primary-500)]" aria-hidden="true" />
          {pet ? "Editar Pet" : "Novo Pet"}
        </DialogTitle>
        <DialogDescription className="sr-only">
          Preencha os dados do pet. Nome e espécie são obrigatórios.
        </DialogDescription>
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <FormField id="pet-name" label="Nome do Pet" required>
              <Input
                id="pet-name"
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? "pet-name-error" : undefined}
                {...register("name")}
              />
            </FormField>
            {errors.name && (
              <p id="pet-name-error" className="mt-1 text-sm text-red-700">
                {errors.name.message}
              </p>
            )}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <FormField id="pet-species" label="Espécie" required>
              <Controller
                name="species"
                control={control}
                render={({ field }) => (
                  <Select
                    value={field.value}
                    onValueChange={(value) => value && field.onChange(value)}
                  >
                    <SelectTrigger id="pet-species">
                      <SelectValue placeholder="Selecione..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="DOG">Cachorro</SelectItem>
                      <SelectItem value="CAT">Gato</SelectItem>
                      <SelectItem value="OTHER">Outro</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </FormField>
            <FormField id="pet-breed" label="Raça">
              <Input id="pet-breed" {...register("breed")} />
            </FormField>
            <FormField id="pet-birth-date" label="Data de Nascimento">
              <Input
                id="pet-birth-date"
                type="date"
                max={new Date().toISOString().substring(0, 10)}
                {...register("birth_date")}
              />
            </FormField>
            <div>
              <FormField id="pet-weight" label="Peso (kg)">
                <Input
                  id="pet-weight"
                  type="number"
                  step="0.1"
                  placeholder="Ex: 5,5"
                  aria-invalid={!!errors.weight_kg}
                  aria-describedby={errors.weight_kg ? "pet-weight-error" : undefined}
                  {...register("weight_kg")}
                />
              </FormField>
              {errors.weight_kg && (
                <p id="pet-weight-error" className="mt-1 text-sm text-red-700">
                  {errors.weight_kg.message}
                </p>
              )}
            </div>
          </div>
          <FormField id="pet-medical-notes" label="Observações Médicas">
            <Textarea
              id="pet-medical-notes"
              rows={3}
              placeholder="Alergias, medicamentos constantes..."
              {...register("medical_notes")}
            />
          </FormField>
          <div className="flex justify-end gap-3 pt-2">
            <Button
              type="button"
              variant="ghost"
              disabled={saving}
              onClick={() => onOpenChange(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={saving} className="gap-2">
              {saving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              {pet ? "Salvar Alterações" : "Cadastrar Pet"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
