import { useEffect, useState } from "react";
import { supabase, supabaseConfigured } from "../lib/supabase";
import { MOCK_STUDENT } from "../lib/mockData";

export type ProfileRow = {
  full_name: string;
  roll_number: string;
  branch: string;
  year: string;
};

export function useProfile(userId: string | undefined): ProfileRow {
  const [p, setP] = useState<ProfileRow>(MOCK_STUDENT);

  useEffect(() => {
    if (!userId || !supabaseConfigured) {
      setP(MOCK_STUDENT);
      return;
    }

    let cancelled = false;
    (async () => {
      const { data } = await supabase
        .from("profiles")
        .select("full_name, roll_number, branch, year")
        .eq("id", userId)
        .maybeSingle();

      if (!cancelled && data) {
        setP({
          full_name: data.full_name || MOCK_STUDENT.full_name,
          roll_number: data.roll_number || MOCK_STUDENT.roll_number,
          branch: data.branch || MOCK_STUDENT.branch,
          year: data.year || MOCK_STUDENT.year,
        });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [userId]);

  return p;
}
