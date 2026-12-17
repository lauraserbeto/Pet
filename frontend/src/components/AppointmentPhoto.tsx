import { useState } from "react";
import { Hotel, PawPrint } from "lucide-react";
import { isHotelService } from "../lib/appointmentDisplay";
import type { Appointment } from "../lib/services/appointmentService";

/** Foto do parceiro; sem foto, um ícone do tipo de serviço. O nome fica sempre ao lado. */
export function AppointmentPhoto({ appointment }: { appointment: Appointment }) {
  const src = appointment.provider?.gallery_images?.[0];
  const [broken, setBroken] = useState(false);
  if (src && !broken)
    return (
      <img
        src={src}
        alt=""
        loading="lazy"
        onError={() => setBroken(true)}
        className="size-20 shrink-0 rounded-xl border border-slate-200 bg-white object-cover"
      />
    );
  const Icon = isHotelService(appointment) ? Hotel : PawPrint;
  return (
    <span className="flex size-20 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-[var(--color-secondary-50)] text-[var(--color-secondary-700)]">
      <Icon className="size-8" aria-hidden="true" />
    </span>
  );
}
