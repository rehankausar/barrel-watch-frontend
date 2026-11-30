import { useQuery } from '@tanstack/react-query'
import { apiService, Country, DashboardResponse, BreakdownResponse } from '../services/apiService'
import { Product } from '../types'

export const useCountries = () =>
  useQuery<Country[], Error>({
    queryKey: ['countries'],
    queryFn: () => apiService.getCountries(),
    staleTime: 24 * 60 * 60 * 1000,
  })

export const useProducts = (countryCode: string | null) =>
  useQuery<Product[], Error>({
    queryKey: ['products', countryCode],
    queryFn: () => apiService.getProducts(countryCode!) as Promise<Product[]>,
    enabled: !!countryCode,
    staleTime: 24 * 60 * 60 * 1000,
  })

export const useDashboard = (countryCode: string | null) =>
  useQuery<DashboardResponse, Error>({
    queryKey: ['dashboard', countryCode],
    queryFn: () => apiService.getDashboard(countryCode!),
    enabled: !!countryCode,
    staleTime: 15 * 60 * 1000,
    refetchInterval: 15 * 60 * 1000,
  })

export const useBreakdown = (countryCode: string | null, product: Product, enabled = true) =>
  useQuery<BreakdownResponse, Error>({
    queryKey: ['breakdown', countryCode, product],
    queryFn: () => apiService.getBreakdown(countryCode!, product),
    // `enabled` guards the window after a country switch where the selected
    // product isn't sold there yet — that request would 422.
    enabled: !!countryCode && enabled,
    staleTime: 15 * 60 * 1000,
    refetchInterval: 15 * 60 * 1000,
  })
