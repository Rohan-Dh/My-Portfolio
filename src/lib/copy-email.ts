import { profile } from "@/data/profile";

type Toast = { success: (m: string) => unknown; error: (m: string) => unknown };

export async function copyEmail(toast: Toast) {
  try {
    await navigator.clipboard.writeText(profile.email);
    toast.success("Email copied to clipboard");
    return true;
  } catch {
    toast.error(`Couldn't copy. My email is ${profile.email}`);
    return false;
  }
}
