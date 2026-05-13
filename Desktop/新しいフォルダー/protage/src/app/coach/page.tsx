'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { calculateLevel } from '@/lib/xp'

type Student = {
  id: string
  name: string
  activities: {
    id: string
    date: string
    type: string
    subject?: string
    unit?: string
    keep?: string
    problem?: string
    try?: string
    xp: number
    createdAt: string
    files: { id: string; fileType: string; url: string }[]
  }[]
}

export default function CoachPage() {
  const [students, setStudents] = useState<Student[]>([])
  const [selected, setSelected] = useState<Student | null>(null)
  const [xpAmount, setXpAmount] = useState('')
  const [xpReason, setXpReason] = useState('')
  const { data: session, status } = useSession()
  const router = useRouter()

  useEffect(() => {
    if (status === 'loading') return
    if (!session || session.role !== 'coach') { router.push('/'); return }
    loadData()
  }, [session, status, router])

  const loadData = () => {
    fetch('/api/coach').then(r => r.json()).then(setStudents)
  }

  const grantXp = async (userId: string) => {
    if (!xpAmount) return
    await fetch('/api/coach', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, xp: Number(xpAmount), reason: xpReason }),
    })
    setXpAmount('')
    setXpReason('')
    loadData()
  }

  const ranking = students
    .map(s => ({ ...s, totalXp: s.activities.reduce((sum, a) => sum + a.xp, 0) }))
    .sort((a, b) => b.totalXp - a.totalXp)

  if (selected) {
    const totalXp = selected.activities.reduce((sum, a) => sum + a.xp, 0)
    const { level } = calculateLevel(totalXp)

    return (
      <div className="min-h-screen bg-gray-950 p-4">
        <button onClick={() => { setSelected(null); loadData() }} className="text-cyan-400 text-sm mb-4">← 一覧に戻る</button>

        <div className="bg-gray-900 rounded-xl p-4 border border-gray-800 mb-4">
          <h2 className="text-xl font-bold">{selected.name}</h2>
          <div className="text-sm text-gray-400">Lv.{level} / {totalXp} XP / {selected.activities.length} 活動</div>
        </div>

        {/* XP Grant */}
        <div className="bg-gray-900 rounded-xl p-4 border border-gray-800 mb-4">
          <h3 className="text-sm font-semibold text-gray-300 mb-2">XP手動付与</h3>
          <div className="flex gap-2">
            <input value={xpAmount} onChange={(e) => setXpAmount(e.target.value)} type="number" placeholder="XP"
              className="w-20 px-2 py-1 bg-gray-800 border border-gray-700 rounded text-white text-sm" />
            <input value={xpReason} onChange={(e) => setXpReason(e.target.value)} placeholder="理由"
              className="flex-1 px-2 py-1 bg-gray-800 border border-gray-700 rounded text-white text-sm" />
            <button onClick={() => grantXp(selected.id)}
              className="px-3 py-1 bg-cyan-600 rounded text-sm font-medium">付与</button>
          </div>
        </div>

        {/* Activities */}
        <div className="space-y-3">
          {selected.activities.map(a => (
            <div key={a.id} className="bg-gray-900 rounded-lg p-3 border border-gray-800">
              <div className="flex justify-between items-center mb-2">
                <span className="text-xs px-2 py-0.5 rounded bg-purple-900 text-purple-300">
                  {a.type === 'lesson_before' ? '授業前' : a.type === 'lesson_after' ? '授業後' : a.type === 'self_study' ? '自習' : a.type === 'school_note' ? '学校ノート' : 'その他'}
                </span>
                <span className="text-xs text-gray-500">{new Date(a.createdAt).toLocaleDateString('ja-JP')}</span>
              </div>
              {a.subject && <div className="text-sm text-gray-300">{a.subject} {a.unit && `- ${a.unit}`}</div>}
              {a.keep && <div className="text-xs text-green-400 mt-1">KEEP: {a.keep}</div>}
              {a.problem && <div className="text-xs text-red-400">PROBLEM: {a.problem}</div>}
              {a.try && <div className="text-xs text-yellow-400">TRY: {a.try}</div>}
              {a.files.length > 0 && (
                <div className="mt-2 flex gap-2">
                  {a.files.map(f => (
                    <a key={f.id} href={f.url} target="_blank" rel="noopener noreferrer"
                      className="text-xs px-2 py-1 bg-cyan-900 text-cyan-300 rounded hover:bg-cyan-800">
                      {f.fileType} PDF
                    </a>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-950 p-4">
      <header className="mb-6">
        <h1 className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-purple-500 bg-clip-text text-transparent">PROTAGE</h1>
        <p className="text-sm text-gray-400">監督ダッシュボード</p>
      </header>

      {/* Ranking */}
      <div className="mb-6">
        <h2 className="text-lg font-semibold mb-3">XPランキング</h2>
        <div className="space-y-2">
          {ranking.map((s, i) => (
            <button key={s.id} onClick={() => setSelected(s)}
              className="w-full flex items-center p-3 bg-gray-900 border border-gray-800 rounded-lg hover:border-cyan-700 transition-colors text-left">
              <span className={`text-lg font-bold w-8 ${i === 0 ? 'text-yellow-400' : i === 1 ? 'text-gray-300' : i === 2 ? 'text-orange-400' : 'text-gray-500'}`}>
                {i + 1}
              </span>
              <span className="flex-1 font-medium">{s.name}</span>
              <span className="text-cyan-400 font-bold text-sm">{s.totalXp} XP</span>
              <span className="text-gray-500 text-xs ml-2">{s.activities.length}件</span>
            </button>
          ))}
        </div>
      </div>

      {/* Recent Activities */}
      <div>
        <h2 className="text-lg font-semibold mb-3">直近の活動</h2>
        <div className="space-y-2">
          {ranking.flatMap(s => s.activities.map(a => ({ ...a, studentName: s.name })))
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
            .slice(0, 10)
            .map(a => (
              <div key={a.id} className="bg-gray-900 rounded-lg p-3 border border-gray-800 flex justify-between items-center">
                <div>
                  <span className="text-sm font-medium">{a.studentName}</span>
                  <span className="text-xs text-gray-500 ml-2">
                    {a.type === 'lesson_before' ? '授業前' : a.type === 'lesson_after' ? '授業後' : a.type === 'self_study' ? '自習' : '学校ノート'}
                  </span>
                </div>
                <span className="text-xs text-gray-500">{new Date(a.createdAt).toLocaleDateString('ja-JP')}</span>
              </div>
            ))}
        </div>
      </div>
    </div>
  )
}
