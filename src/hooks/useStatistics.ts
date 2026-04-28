import { useQuery } from "@tanstack/react-query";
import { statisticsAPI } from "../api/apiClient";

export function useStatistics() {
  return useQuery({
    queryKey: ["statistics"],
    queryFn: statisticsAPI.getSummary,
  });
}
