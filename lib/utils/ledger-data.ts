// 장부 월별 데이터 fetch 공통 함수 — SSR(page.tsx)과 API Route 양쪽에서 재사용
import type { SupabaseClient } from '@supabase/supabase-js'
import { LEDGER_LOOKBACK_DAYS } from '@/lib/constants'
import { getServerDateStr } from '@/lib/utils/date'
import {
  buildIncomeEntries,
  buildExpenseEntries,
  buildJobEntries,
  buildMonthData,
} from '@/lib/utils/ledger'
import type { LedgerMonthData } from '@/types'

export async function fetchLedgerMonthData(
  supabase: SupabaseClient,
  userId: string,
  role: string,
  year: number,
  month: number,
): Promise<LedgerMonthData> {
  const startDate = `${year}-${String(month).padStart(2, '0')}-01`
  const lastDay = new Date(year, month, 0).getDate()
  const endDate = `${year}-${String(month).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`
  const lookbackDate = getServerDateStr(
    new Date(new Date(`${startDate}T00:00:00Z`).getTime() - LEDGER_LOOKBACK_DAYS * 24 * 60 * 60 * 1000)
  )

  if (role === 'manager') {
    const [{ data: rawJobs }, { data: rawExpenses }] = await Promise.all([
      supabase
        .from('jobs')
        .select('id, title, work_date, location, equipment_codes, pay_amounts, work_days, status')
        .eq('manager_id', userId)
        .gte('work_date', lookbackDate)
        .lte('work_date', endDate),
      supabase
        .from('ledger_expenses')
        .select('id, expense_date, category, memo, amount')
        .eq('driver_id', userId)
        .gte('expense_date', startDate)
        .lte('expense_date', endDate),
    ])
    const jobs = buildJobEntries(rawJobs ?? []).filter(e => e.date >= startDate && e.date <= endDate)
    return buildMonthData({ year, month, incomes: [], expenses: buildExpenseEntries(rawExpenses ?? []), jobs })
  }

  // 기사: applications + jobs join으로 날짜 필터를 DB에서 처리
  const [{ data: rawApps }, { data: rawExpenses }] = await Promise.all([
    supabase
      .from('applications')
      .select(`
        job_id, equipment_id, applied_equipment_code,
        jobs!inner(id, title, location, work_date, pay_amounts, work_days, pay_due_type, status, equipment_codes),
        equipments(id, model_code)
      `)
      .eq('driver_id', userId)
      .eq('status', 'accepted')
      .gte('jobs.work_date', lookbackDate)
      .lte('jobs.work_date', endDate),
    supabase
      .from('ledger_expenses')
      .select('id, expense_date, category, memo, amount')
      .eq('driver_id', userId)
      .gte('expense_date', startDate)
      .lte('expense_date', endDate),
  ])

  type IncomeJobShape = Parameters<typeof buildIncomeEntries>[0][number]['jobs']
  const incomeRaw = (rawApps ?? []).map((a) => ({
    equipment_id: a.equipment_id,
    applied_equipment_code: (a.applied_equipment_code as string | null) ?? null,
    equipments: (a.equipments as unknown as { id: string; model_code: string } | null) ?? null,
    jobs: (a.jobs as unknown as IncomeJobShape) ?? null,
  }))

  const allIncomes = buildIncomeEntries(incomeRaw as Parameters<typeof buildIncomeEntries>[0])
  const incomes = allIncomes.filter(e => e.date >= startDate && e.date <= endDate)
  return buildMonthData({ year, month, incomes, expenses: buildExpenseEntries(rawExpenses ?? []), jobs: [] })
}
