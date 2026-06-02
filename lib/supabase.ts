import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}

export type Donation = {
  id: string
  user_id: string
  beneficiary_type: string
  amount: number
  description: string | null
  status: string
  created_at: string
}

export const BENEFICIARY_TYPES = [
  'Todos',
  'Crianças',
  'Idosos',
  'Animais',
  'Meio Ambiente',
  'Educação',
  'Saúde',
]

export type SuggestedDonation = {
  id: string
  cause: string
  beneficiary_type: string
  description: string
  suggestedAmount: number
}

export const SUGGESTED_DONATIONS: SuggestedDonation[] = [
  {
    id: '1',
    cause: 'Alimentação Escolar',
    beneficiary_type: 'Crianças',
    description: 'Refeições nutritivas para crianças em escolas públicas',
    suggestedAmount: 50,
  },
  {
    id: '2',
    cause: 'Abrigo Seguro',
    beneficiary_type: 'Idosos',
    description: 'Moradia e cuidados para idosos em situação de vulnerabilidade',
    suggestedAmount: 100,
  },
  {
    id: '3',
    cause: 'Resgate de Animais',
    beneficiary_type: 'Animais',
    description: 'Resgate, tratamento e adoção de animais em risco',
    suggestedAmount: 75,
  },
  {
    id: '4',
    cause: 'Reflorestamento',
    beneficiary_type: 'Meio Ambiente',
    description: 'Plantio de árvores nativas e recuperação de florestas',
    suggestedAmount: 60,
  },
  {
    id: '5',
    cause: 'Bolsas de Estudo',
    beneficiary_type: 'Educação',
    description: 'Auxílio financeiro para estudantes carentes',
    suggestedAmount: 120,
  },
  {
    id: '6',
    cause: 'Campanhas Médicas',
    beneficiary_type: 'Saúde',
    description: 'Atendimentos de saúde gratuitos para comunidades carentes',
    suggestedAmount: 90,
  },
]
