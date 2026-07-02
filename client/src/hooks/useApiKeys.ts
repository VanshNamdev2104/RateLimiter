import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { QUERY_KEYS } from "../constants/queryKeys";
import { apiKeyService, CreateApiKeyPayload, UpdateApiKeyPayload } from "../services/apikey.service";
import { toast } from "sonner";

export function useApiKeys() {
  const queryClient = useQueryClient();

  const keysQuery = useQuery({
    queryKey: QUERY_KEYS.API_KEYS.LIST,
    queryFn: () => apiKeyService.getKeys(),
    select: (res) => res.data.apiKeys,
  });

  const activeKeyQuery = useQuery({
    queryKey: QUERY_KEYS.API_KEYS.ACTIVE,
    queryFn: () => apiKeyService.getActiveKey(),
    select: (res) => res.data?.apiKey,
    retry: false, // Don't spam if there's no active key
  });

  const invalidateCache = () => {
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.API_KEYS.LIST });
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.API_KEYS.ACTIVE });
    queryClient.invalidateQueries({ queryKey: QUERY_KEYS.DASHBOARD.OVERVIEW });
  };

  const createMutation = useMutation({
    mutationFn: (payload: CreateApiKeyPayload) => apiKeyService.createKey(payload),
    onSuccess: (res) => {
      invalidateCache();
      toast.success(`API Key "${res.data.apiKey.name}" created successfully.`);
    },
    onError: (err: any) => {
      const msg = err.response?.data?.message || err.message || "Failed to create API key";
      toast.error(msg);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateApiKeyPayload }) =>
      apiKeyService.updateKey(id, payload),
    onSuccess: (res) => {
      invalidateCache();
      toast.success(`API Key "${res.data.apiKey.name}" updated successfully.`);
    },
    onError: (err: any) => {
      const msg = err.response?.data?.message || err.message || "Failed to update API key";
      toast.error(msg);
    },
  });

  const revokeMutation = useMutation({
    mutationFn: (id: string) => apiKeyService.revokeKey(id),
    onSuccess: (res) => {
      invalidateCache();
      toast.success(`API Key "${res.data.apiKey.name}" revoked successfully.`);
    },
    onError: (err: any) => {
      const msg = err.response?.data?.message || err.message || "Failed to revoke API key";
      toast.error(msg);
    },
  });

  return {
    apiKeys: keysQuery.data || [],
    activeApiKey: activeKeyQuery.data,
    isLoading: keysQuery.isLoading || activeKeyQuery.isLoading,
    isError: keysQuery.isError,
    createKey: createMutation.mutateAsync,
    isCreating: createMutation.isPending,
    updateKey: updateMutation.mutateAsync,
    isUpdating: updateMutation.isPending,
    revokeKey: revokeMutation.mutateAsync,
    isRevoking: revokeMutation.isPending,
    refetchKeys: keysQuery.refetch,
  };
}
