"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import {
  ArrowLeft,
  Plus,
  Container,
  Info,
  AlertCircle,
} from "lucide-react";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import {
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import { toast } from "sonner";

import { ticketService } from "@/services/ticket.service";
import { ApiError } from "@/lib/api-client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import {
  Card,
  CardHeader,
  CardContent,
} from "@/components/ui/card";

import { PageHeader } from "@/components/shared/page-header";

const ticketSchema = z.object({
  container_number: z
    .string()
    .trim()
    .min(1, "Container number is required.")
    .max(30, "Maximum 30 characters.")
    .regex(
      /^[a-zA-Z0-9-]+$/,
      "Only letters, numbers and hyphens are allowed.",
    ),

  truck_plate: z
    .string()
    .trim()
    .min(1, "Truck plate is required.")
    .max(20, "Maximum 20 characters.")
    .regex(
      /^[a-zA-Z0-9 -]+$/,
      "Invalid truck plate format.",
    ),

  driver_name: z
    .string()
    .trim()
    .min(2, "Driver name is required.")
    .max(100, "Maximum 100 characters."),
});

type TicketFormData = z.infer<typeof ticketSchema>;

const fields = [
  {
    name: "container_number",
    label: "Container Number",
    placeholder: "MSCU1234566",
    uppercase: true,
  },
  {
    name: "truck_plate",
    label: "Truck Plate",
    placeholder: "B 1234 ABC",
    uppercase: true,
  },
  {
    name: "driver_name",
    label: "Driver Name",
    placeholder: "Enter driver's full name",
    uppercase: false,
  },
] as const;

export function TicketForm() {
  const router = useRouter();

  const queryClient = useQueryClient();

  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<TicketFormData>({
    resolver: zodResolver(ticketSchema),
    defaultValues: {
      container_number: "",
      truck_plate: "",
      driver_name: "",
    },
  });

  const createMutation = useMutation({
    mutationFn: ticketService.create,

    onSuccess: (result) => {
      void queryClient.invalidateQueries({
        queryKey: ["tickets"],
      });

      toast.success("Ticket created successfully.");

      router.replace(`/tickets/${result.data.id}`);
    },

    onError: (error) => {
      if (error instanceof ApiError && error.errors) {
        for (const field of fields) {
          const messages = error.errors[field.name];

          if (messages?.length) {
            setError(field.name, {
              type: "server",
              message: messages[0],
            });
          }
        }
      }

      setServerError(error.message);

      toast.error("Unable to create ticket.");
    },
  });

  function onSubmit(data: TicketFormData) {
    setServerError("");

    createMutation.mutate({
      container_number:
        data.container_number.trim().toUpperCase(),

      truck_plate:
        data.truck_plate.trim().toUpperCase(),

      driver_name: data.driver_name.trim(),
    });
  }

  return (
    <>

      <PageHeader
        title="Create Ticket"
        description="Register a new container and vehicle."
        actions={
          <Link
            href="/tickets"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-blue-600"
          >
            <ArrowLeft size={18} />
            Back to Tickets
          </Link>
        }
      />

      <Card className="max-w-3xl">

        <CardHeader className="border-b border-slate-200 pb-5">

          <div className="flex items-center gap-3">

            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <Container size={26} />
            </div>

            <div>
              <h2 className="font-semibold text-slate-900">
                Vehicle & Container Information
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Enter the details of the incoming vehicle.
              </p>
            </div>

          </div>

        </CardHeader>

        <CardContent>

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-6"
            noValidate
          >

            {serverError && (
              <div
                role="alert"
                className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
              >
                <AlertCircle
                  size={18}
                  className="shrink-0"
                />

                {serverError}
              </div>
            )}

            {fields.map((field) => (
              <div key={field.name}>

                <label
                  htmlFor={field.name}
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  {field.label}{" "}
                  <span className="text-red-500">*</span>
                </label>

                <Input
                  id={field.name}
                  placeholder={field.placeholder}
                  autoComplete="off"
                  disabled={createMutation.isPending}
                  aria-invalid={Boolean(errors[field.name])}
                  className={
                    field.uppercase ? "uppercase" : ""
                  }
                  {...register(field.name)}
                />

                {errors[field.name] && (
                  <p className="mt-2 text-xs text-red-600">
                    {errors[field.name]?.message}
                  </p>
                )}

              </div>
            ))}

            <div className="flex items-start gap-3 rounded-lg bg-blue-50 p-4 text-sm text-blue-700">

              <Info size={20} className="shrink-0" />

              <p>
                A unique ticket code will be generated
                automatically. The initial status will
                be PENDING.
              </p>

            </div>

            <div className="flex flex-wrap justify-end gap-3 border-t border-slate-200 pt-5">

              <Link
                href="/tickets"
                className="inline-flex min-h-10 items-center rounded-lg border border-slate-300 px-4 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </Link>

              <Button
                type="submit"
                loading={createMutation.isPending}
              >
                {!createMutation.isPending && (
                  <Plus size={18} />
                )}

                Create Ticket
              </Button>

            </div>

          </form>

        </CardContent>

      </Card>

    </>
  );
}