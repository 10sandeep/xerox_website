"use client";

import { forwardRef, useImperativeHandle, useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Building2, Home, Hotel, MapPin, Pencil } from "lucide-react";
import { Field, Input, Textarea } from "@/components/ui/input";
import { Alert } from "@/components/ui/misc";
import { ChoiceGroup } from "@/components/ui/choice-group";
import { LocationPicker, getServiceability } from "@/components/map/location-picker";
import { CENTURION_MAIN_GATE } from "@/lib/data/coverage";
import { addressSchema, type AddressFormValues } from "@/lib/validation/schemas";
import { useOrder } from "@/lib/store/order-store";
import { authService } from "@/lib/services/auth";

export interface StepHandle {
  /** Validates the step; resolves true when the user may continue. */
  submit: () => Promise<boolean>;
}

export const StepDelivery = forwardRef<StepHandle>(function StepDelivery(_, ref) {
  const order = useOrder();
  const saved = order.address ?? {};
  const [hasSavedProfile, setHasSavedProfile] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    setError,
    watch,
    reset,
    formState: { errors },
  } = useForm<AddressFormValues>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      fullName: saved.fullName ?? "",
      phone: saved.phone ?? "",
      addressLine: saved.addressLine ?? "",
      landmark: saved.landmark ?? "",
      locationType: saved.locationType ?? "hostel",
      pincode: saved.pincode ?? "",
      instructions: saved.instructions ?? "",
      lat: order.location?.lat,
      lng: order.location?.lng,
    },
    mode: "onTouched",
  });

  // Load saved delivery address from server on mount
  useEffect(() => {
    const token = authService.getToken();
    if (!token) return;
    fetch("/api/user/profile", { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then((data: { deliveryAddress: AddressFormValues | null }) => {
        const addr = data.deliveryAddress;
        if (!addr || !addr.fullName) return;
        setHasSavedProfile(true);
        reset({
          fullName: addr.fullName ?? "",
          phone: addr.phone ?? "",
          addressLine: addr.addressLine ?? "",
          landmark: addr.landmark ?? "",
          locationType: addr.locationType ?? "hostel",
          pincode: addr.pincode ?? "",
          instructions: addr.instructions ?? "",
          lat: addr.lat ?? order.location?.lat,
          lng: addr.lng ?? order.location?.lng,
        });
        if (addr.lat && addr.lng) {
          order.setLocation({ lat: addr.lat, lng: addr.lng });
        }
      })
      .catch(() => {});
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const lat = watch("lat");
  const lng = watch("lng");

  useImperativeHandle(ref, () => ({
    submit: () =>
      new Promise<boolean>((resolve) => {
        handleSubmit(
          (values) => {
            const parsed = addressSchema.parse(values);
            const service = getServiceability({ lat: parsed.lat, lng: parsed.lng, label: order.location?.label });
            if (!service?.inZone) {
              setError("lat", { message: "This location is outside our delivery zones. Pick a location inside a zone." });
              resolve(false);
              return;
            }
            order.setAddress(parsed);
            // Save address to server for future pre-fill
            const token = authService.getToken();
            if (token) {
              fetch("/api/user/profile", {
                method: "POST",
                headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
                body: JSON.stringify({ deliveryAddress: parsed }),
              }).catch(() => {});
            }
            resolve(true);
          },
          () => {
            document.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
            resolve(false);
          },
        )();
      }),
  }));

  const formValues = watch();
  const isLocked = hasSavedProfile && !isEditing;

  return (
    <div className="grid gap-8">
      <div>
        <h1 className="text-2xl font-bold">Delivery details</h1>
        <p className="mt-1 text-muted-foreground">Where should we bring your prints?</p>
      </div>

      {hasSavedProfile && (
        <div className="flex items-start justify-between rounded-xl border-2 border-success/40 bg-success-soft px-4 py-3">
          <div className="grid gap-0.5">
            <p className="text-sm font-semibold text-success-foreground">Saved address loaded</p>
            <p className="text-xs text-muted-foreground">
              {formValues.fullName && `${formValues.fullName} · `}{formValues.addressLine}
              {formValues.pincode && ` · ${formValues.pincode}`}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsEditing((v) => !v)}
            className="ml-4 flex shrink-0 items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium hover:bg-muted"
          >
            <Pencil className="size-3" />
            {isEditing ? "Done" : "Edit"}
          </button>
        </div>
      )}

      <Alert variant="info" title="Delivery Charge Instructions">
        <ul className="mt-1 grid gap-1 text-xs sm:text-sm">
          <li>• <strong>Centurion College Main Gate:</strong> Delivery <strong>Free (₹0)</strong></li>
          <li>• <strong>In Jatani Area:</strong> Delivery Charge <strong>₹50 Extra / Additional</strong></li>
        </ul>
      </Alert>

      <div className={isLocked ? "pointer-events-none opacity-60 select-none" : undefined}>
      <section className="grid gap-3" aria-labelledby="loc-heading">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="loc-heading" className="font-sans text-sm font-semibold">
            1. Pin your location
          </h2>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                const p = { lat: CENTURION_MAIN_GATE.lat, lng: CENTURION_MAIN_GATE.lng, label: "Centurion College Main Gate, Jatani" };
                order.setLocation(p);
                setValue("lat", p.lat, { shouldValidate: true });
                setValue("lng", p.lng, { shouldValidate: true });
                setValue("locationType", "college");
              }}
              className="cursor-pointer rounded-full border-2 border-border bg-success-soft px-3 py-1 text-xs font-semibold hover:opacity-90"
            >
              Centurion College Main Gate (Free)
            </button>
            <button
              type="button"
              onClick={() => {
                const p = { lat: 20.165, lng: 85.708, label: "Jatani Area, Khordha" };
                order.setLocation(p);
                setValue("lat", p.lat, { shouldValidate: true });
                setValue("lng", p.lng, { shouldValidate: true });
              }}
              className="cursor-pointer rounded-full border-2 border-border bg-warning-soft px-3 py-1 text-xs font-semibold hover:opacity-90"
            >
              Jatani Area (+₹50 Extra)
            </button>
          </div>
        </div>
        <LocationPicker
          value={order.location ?? (lat != null && lng != null ? { lat, lng } : null)}
          onChange={(p) => {
            order.setLocation(p);
            setValue("lat", p.lat, { shouldValidate: true });
            setValue("lng", p.lng, { shouldValidate: true });
          }}
        />
        {(errors.lat || errors.lng) && (
          <p role="alert" className="text-[13px] text-destructive">
            {errors.lat?.message ?? errors.lng?.message}
          </p>
        )}
      </section>

      <section className="grid gap-5" aria-labelledby="addr-heading">
        <h2 id="addr-heading" className="font-sans text-sm font-semibold">
          2. Address details
        </h2>
        <Controller
          control={control}
          name="locationType"
          render={({ field }) => (
            <ChoiceGroup
              name="locationType"
              ariaLabel="Location type"
              columns={4}
              size="sm"
              value={field.value}
              onChange={field.onChange}
              options={[
                { value: "hostel", label: "Hostel", icon: <Hotel className="size-4" /> },
                { value: "college", label: "College", icon: <Building2 className="size-4" /> },
                { value: "home", label: "Home", icon: <Home className="size-4" /> },
                { value: "other", label: "Other", icon: <MapPin className="size-4" /> },
              ]}
            />
          )}
        />
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Full name" htmlFor="fullName" error={errors.fullName?.message}>
            <Input id="fullName" autoComplete="name" aria-invalid={!!errors.fullName} {...register("fullName")} />
          </Field>
          <Field label="Mobile number" htmlFor="phone" error={errors.phone?.message} hint="For delivery updates">
            <div className="flex">
              <span className="inline-flex items-center rounded-l-lg border-2 border-r-0 border-input bg-muted px-3 text-sm text-muted-foreground">
                +91
              </span>
              <Input
                id="phone"
                type="tel"
                inputMode="numeric"
                autoComplete="tel-national"
                className="rounded-l-none"
                aria-invalid={!!errors.phone}
                {...register("phone")}
              />
            </div>
          </Field>
        </div>
        <Field
          label="Room / flat, building, street"
          htmlFor="addressLine"
          error={errors.addressLine?.message}
        >
          <Input
            id="addressLine"
            autoComplete="street-address"
            placeholder="e.g. Room 214, Block B, Boys Hostel"
            aria-invalid={!!errors.addressLine}
            {...register("addressLine")}
          />
        </Field>
        <div className="grid gap-5 sm:grid-cols-[1fr_180px]">
          <Field label="Landmark (optional)" htmlFor="landmark" error={errors.landmark?.message}>
            <Input id="landmark" placeholder="e.g. Opposite the library" {...register("landmark")} />
          </Field>
          <Field label="PIN code" htmlFor="pincode" error={errors.pincode?.message}>
            <Input
              id="pincode"
              inputMode="numeric"
              autoComplete="postal-code"
              maxLength={6}
              aria-invalid={!!errors.pincode}
              {...register("pincode")}
            />
          </Field>
        </div>
        <Field label="Delivery instructions (optional)" htmlFor="instructions" error={errors.instructions?.message}>
          <Textarea id="instructions" rows={2} placeholder="e.g. Call when at the main gate" {...register("instructions")} />
        </Field>
      </section>
      </div>
    </div>
  );
});
