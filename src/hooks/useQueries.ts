import { useQuery } from '@tanstack/react-query'
import {
  apiService,
  Country,
  DashboardResponse,
  BreakdownResponse,
  SimulatorResponse,
  SimulatorCalculateResponse,
  HistoryPoint,
  CompareCountry,
} from '../services/apiService'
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

export const useBreakdown = (countryCode: string | null, product: Product) =>
  useQuery<BreakdownResponse, Error>({
    queryKey: ['breakdown', countryCode, product],
    queryFn: () => apiService.getBreakdown(countryCode!, product),
    enabled: !!countryCode,
    staleTime: 15 * 60 * 1000,
    refetchInterval: 15 * 60 * 1000,
  })

export const useSimulator = (countryCode: string | null) =>
  useQuery<SimulatorResponse, Error>({
    queryKey: ['simulator', countryCode],
    queryFn: () => apiService.getSimulator(countryCode!),
    enabled: !!countryCode,
    staleTime: 15 * 60 * 1000,
    refetchInterval: 15 * 60 * 1000,
  })

export const useHistory = (countryCode: string | null, product: Product, range: string) =>
  useQuery<{ data: HistoryPoint[]; currency_symbol: string }, Error>({
    queryKey: ['history', countryCode, product, range],
    queryFn: () => apiService.getHistory(countryCode!, product, range),
    enabled: !!countryCode,
    staleTime: 60 * 60 * 1000,
  })

export const useCompare = (countries: string[], product: string) =>
  useQuery<{ countries: CompareCountry[]; wti_price: number }, Error>({
    queryKey: ['compare', countries.join(','), product],
    queryFn: () => apiService.getCompare(countries, product),
    enabled: countries.length > 0,
    staleTime: 15 * 60 * 1000,
    refetchInterval: 15 * 60 * 1000,
  })

export const useSimulatorCalculate = (
  countryCode: string | null,
  barrelPrice: number,
  exchangeRate: number,
  enabled: boolean
) =>
  useQuery<SimulatorCalculateResponse, Error>({
    queryKey: ['simulatorCalculate', countryCode, barrelPrice, exchangeRate],
    queryFn: () => apiService.calculateSimulator(countryCode!, barrelPrice, exchangeRate),
    enabled: enabled && !!countryCode && barrelPrice > 0 && exchangeRate > 0,
    staleTime: 5 * 60 * 1000,
    placeholderData: (prev) => prev,
  })
