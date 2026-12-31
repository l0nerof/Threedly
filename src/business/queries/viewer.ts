import type { Tables } from "@/src/business/types/database.generated";
import { createClient } from "@/src/business/utils/supabase/server";
import { cache } from "react";

export type Viewer = Pick<Tables<"profiles">, "can_upload" | "id" | "plan_key">;

/** Who opens the page. Null for a guest. */
export const fetchViewer = cache(async (): Promise<Viewer | null> => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const { data, error } = await supabase
    .from("profiles")
    .select("id, can_upload, plan_key")
    .eq("id", user.id)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return data;
});
