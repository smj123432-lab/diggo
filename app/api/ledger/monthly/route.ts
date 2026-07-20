import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { fetchLedgerMonthData } from '@/lib/utils/ledger-data'

// GET /api/ledger/monthly?year=&month= — 월 변경 시 클라이언트에서 호출
// 초기 로드는 page.tsx SSR prefetch로 처리 → 이 API는 월 변경 시에만 실행됨
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 })

    const { searchParams } = new URL(request.url)
    const year = parseInt(searchParams.get('year') ?? String(new Date().getFullYear()))
    const month = parseInt(searchParams.get('month') ?? String(new Date().getMonth() + 1))

    const [{ data: profile }] = await Promise.all([
      supabase.from('profiles').select('role').eq('id', user.id).single(),
    ])
    if (!profile) return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 })

    const data = await fetchLedgerMonthData(supabase, user.id, profile.role, year, month)
    return NextResponse.json({ data })
  } catch (error) {
    console.error('[GET /api/ledger/monthly]', error)
    return NextResponse.json({ error: '장부를 불러오지 못했습니다.' }, { status: 500 })
  }
}
