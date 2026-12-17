import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "../ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";
import { Input } from "../ui/input";
import { FormField, RequiredNote } from "../ui/form-field";
import { MoneyInput } from "../ui/money-input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { Textarea } from "../ui/textarea";
import { useAuth } from "../../contexts/AuthContext";
import { ApiError } from "../../lib/httpClient";
import {
  SERVICE_CATEGORIES,
  SERVICE_CATEGORY_LABELS,
  type Service,
  type ServiceInput,
} from "../../lib/services/serviceService";
import { formatMoney, parseMoney } from "../../lib/utils/masks";

const NAME_MAX = 150;
const DESCRIPTION_MAX = 5000;

/** Mesmos limites da API (`serviceSchemas.js`). */
const formSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Informe o nome do serviço")
    .min(3, "Use pelo menos 3 letras")
    .max(NAME_MAX, `Máximo de ${NAME_MAX} caracteres`),
  category: z.enum(SERVICE_CATEGORIES, { message: "Escolha o tipo de serviço" }),
  price: z
    .string()
    .min(1, "Informe o preço")
    .refine((value) => parseMoney(value) > 0, "O preço deve ser maior que zero"),
  description: z.string().trim().max(DESCRIPTION_MAX, `Máximo de ${DESCRIPTION_MAX} caracteres`),
});
type FormValues = z.infer<typeof formSchema>;

const EMPTY = { name: "", price: "", description: "", category: undefined };

/** Cadastro e edição de serviço. `service` nulo abre o formulário em branco. */
export function ServiceFormDialog({
  open,
  service,
  saving,
  onOpenChange,
  onSave,
}: {
  open: boolean;
  service: Service | null;
  saving: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (payload: ServiceInput) => Promise<unknown>;
}) {
  const { user } = useAuth();
  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(formSchema), defaultValues: EMPTY });

  useEffect(() => {
    if (!open) return;
    reset(
      service
        ? {
            name: service.name,
            category: service.category,
            price: formatMoney(service.price),
            description: service.description ?? "",
          }
        : EMPTY
    );
  }, [open, service, reset]);

  // A unidade é do backend (hotel cobra diária; pet sitter, hora). Aqui é só aviso.
  const unit = service
    ? service.billing_unit === "DIARIA"
      ? "por diária"
      : "por hora"
    : user?.role_id === 3
      ? "por diária"
      : user?.role_id === 4
        ? "por hora"
        : null;

  const submit = async (values: FormValues) => {
    try {
      await onSave({
        name: values.name,
        category: values.category,
        price: parseMoney(values.price),
        description: values.description || null,
      });
      toast.success(`"${values.name}" foi ${service ? "atualizado" : "criado"}.`);
      onOpenChange(false);
    } catch (err) {
      // O modal continua aberto: fechar perderia o que foi digitado.
      toast.error(
        err instanceof ApiError
          ? err.message
          : `Não foi possível ${service ? "atualizar" : "criar"} o serviço.`
      );
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !saving && onOpenChange(next)}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[540px]">
        <DialogHeader>
          <DialogTitle className="text-xl font-extrabold text-[var(--color-secondary-900)]">
            {service ? "Editar serviço" : "Novo serviço"}
          </DialogTitle>
          <DialogDescription className="text-slate-600">
            {service
              ? "O novo preço vale para as próximas solicitações."
              : "Depois de criado, o serviço já pode aparecer no seu perfil público."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(submit)} noValidate className="space-y-5 pt-2">
          <RequiredNote />
          <FormField id="name" label="Nome do serviço" required error={errors.name?.message}>
            <Input
              id="name"
              maxLength={NAME_MAX}
              placeholder="Ex.: Hospedagem com passeio diário"
              aria-required
              aria-invalid={!!errors.name}
              aria-describedby={errors.name ? "name-erro" : undefined}
              className={errors.name ? "border-red-500" : ""}
              {...register("name")}
            />
          </FormField>

          <div className="grid gap-5 sm:grid-cols-2">
            <FormField id="category" label="Tipo" required error={errors.category?.message}>
              <Controller
                control={control}
                name="category"
                render={({ field }) => (
                  <Select
                    value={field.value ?? ""}
                    // O Radix avisa "" ao sincronizar o campo escondido: não é escolha.
                    onValueChange={(value) => value && field.onChange(value)}
                  >
                    <SelectTrigger
                      id="category"
                      ref={field.ref}
                      aria-required
                      aria-invalid={!!errors.category}
                      aria-describedby={errors.category ? "category-erro" : undefined}
                      className={errors.category ? "border-red-500" : ""}
                    >
                      <SelectValue placeholder="Escolha o tipo" />
                    </SelectTrigger>
                    <SelectContent>
                      {SERVICE_CATEGORIES.map((category) => (
                        <SelectItem key={category} value={category}>
                          {SERVICE_CATEGORY_LABELS[category]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </FormField>

            <FormField
              id="price"
              label="Preço"
              required
              error={errors.price?.message}
              hint={unit ? `Cobrado ${unit}.` : undefined}
            >
              <Controller
                control={control}
                name="price"
                render={({ field }) => (
                  <MoneyInput
                    id="price"
                    ref={field.ref}
                    value={field.value}
                    onValueChange={field.onChange}
                    onBlur={field.onBlur}
                    aria-required
                    aria-invalid={!!errors.price}
                    aria-describedby={errors.price ? "price-erro" : unit ? "price-dica" : undefined}
                    className={errors.price ? "border-red-500" : ""}
                  />
                )}
              />
            </FormField>
          </div>

          <FormField
            id="description"
            label="Descrição"
            error={errors.description?.message}
            hint="Aparece no seu perfil público."
          >
            <Textarea
              id="description"
              rows={4}
              maxLength={DESCRIPTION_MAX}
              placeholder="O que está incluído, horários e cuidados com o pet."
              aria-describedby={errors.description ? "description-erro" : "description-dica"}
              className="resize-none"
              {...register("description")}
            />
          </FormField>

          <DialogFooter className="gap-2 border-t border-slate-200 pt-5 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              disabled={saving}
              onClick={() => onOpenChange(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={saving}>
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />}
              {saving ? "Salvando..." : service ? "Salvar alterações" : "Criar serviço"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
