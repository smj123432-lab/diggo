// 장부 페이지 — SSR에서 auth + role + 현재 월 데이터를 한 번에 prefetch
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { fetchLedgerMonthData } from '@/lib/utils/ledger-data'
import { LedgerClientPage } from './LedgerClientPage'

export default async function LedgerPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const now = new Date()
  const year = now.getFullYear()
  const month = now.getMonth() + 1

  // profile + 소장/기사 데이터를 한 번에 병렬 조회 (라운드트립 2회로 처리)
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  const role = profile?.role ?? 'driver'

  const initialData = await fetchLedgerMonthData(supabase, user.id, role, year, month)

  return (
    <LedgerClientPage
      role={role}
      initialData={initialData}
      initialYear={year}
      initialMonth={month}
    />
  )
}
