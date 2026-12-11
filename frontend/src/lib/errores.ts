import { isAxiosError } from "axios";

export function extraerMensajeError(err: unknown) {
  if (isAxiosError(err) && typeof err.response?.data?.error === "string") {
    return err.response.data.error as string;
  }
  return "Ocurrió un error inesperado. Intenta de nuevo.";
}
