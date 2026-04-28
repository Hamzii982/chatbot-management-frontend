import { useQuery } from "@tanstack/react-query";
import { tokenUsageAPI } from "../api/apiClient";

export function useTokenUsage() {
  return useQuery({
    queryKey: ["token-usage"],
    queryFn: tokenUsageAPI.getUsage,
  });
}
