import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { campaignApi } from '../api/campaignApi';

export function useCampaign(id) {
  return useQuery({
    queryKey: ['campaign', id],
    queryFn: () => campaignApi.get(id).then((r) => r.data.campaign),
    enabled: !!id && id !== 'new',
  });
}

export function useCampaigns(params) {
  return useQuery({
    queryKey: ['campaigns', params],
    queryFn: () => campaignApi.list(params).then((r) => r.data),
  });
}

export function useUpdateCampaign() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }) => campaignApi.update(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['campaign', id] });
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
    },
  });
}

export function usePublicCampaign(slug) {
  return useQuery({
    queryKey: ['public-campaign', slug],
    queryFn: () => campaignApi.getPublic(slug).then((r) => r.data.campaign),
    enabled: !!slug,
  });
}
