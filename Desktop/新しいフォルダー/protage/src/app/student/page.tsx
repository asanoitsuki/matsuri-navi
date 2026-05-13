'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { calculateLevel } from '@/lib/xp'

type Activity = {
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
}

type RankingEntry = { id: string; name: string; totalXp: number }

export default function StudentPage() {
  const [tab, setTab] = useState<'home' | 'ranking' | 'lesson'>('home')
  const { data: session, status } = useSession()
  const router = useRouter()

  if (status === 'loading') return <div className="min-h-screen flex items-center justify-center bg-gray-950 text-gray-400">読み込み中...</div>
  if (!session || session.role !== 'student') { router.push('/'); return null }

  const userId = session.userId as string
  const studentName = session.studentName as string

  return (
    <div className="min-h-screen bg-gray-950">
      {/* Header */}
      <header className="border-b border-gray-800 px-4 py-3 flex items-center justify-between">
        <h1 className="text-xl font-bold bg-gradient-to-r from-cyan-400 to-purple-500 bg-clip-text text-transparent">PROTAGE</h1>
        <span className="text-sm text-gray-400">{studentName}</span>
      </header>

      {/* Tab Content */}
      <main className="p-4 pb-20">
        {tab === 'home' && <HomeTab userId={userId} />}
        {tab === 'ranking' && <RankingTab userId={userId} />}
        {tab === 'lesson' && <LessonTab userId={userId} />}
      </main>

      {/* Bottom Nav */}
      <nav className="fixed bottom-0 left-0 right-0 bg-gray-900 border-t border-gray-800 flex">
        {(['home', 'ranking', 'lesson'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 py-3 text-center text-sm font-medium transition-colors ${tab === t ? 'text-cyan-400 border-t-2 border-cyan-400' : 'text-gray-500'}`}
          >
            {t === 'home' ? 'Home' : t === 'ranking' ? 'Ranking' : 'Lesson'}
          </button>
        ))}
      </nav>
    </div>
  )
}

function HomeTab({ userId }: { userId: string }) {
  const [stats, setStats] = useState<{ totalXp: number; totalDays: number } | null>(null)
  const [activities, setActivities] = useState<Activity[]>([])

  useEffect(() => {
    fetch(`/api/stats?userId=${userId}`).then(r => r.json()).then(setStats)
    fetch(`/api/activities?userId=${userId}`).then(r => r.json()).then(setActivities)
  }, [userId])

  if (!stats) return <div className="text-center text-gray-500 py-8">読み込み中...</div>

  const { level, currentXp, nextLevelXp } = calculateLevel(stats.totalXp)
  const progress = (currentXp / nextLevelXp) * 100

  return (
    <div className="space-y-6">
      {/* Level Card */}
      <div className="bg-gray-900 rounded-xl p-6 border border-gray-800">
        <div className="text-center">
          <div className="text-4xl font-bold text-cyan-400">Lv.{level}</div>
          <div className="text-gray-400 text-sm mt-1">{stats.totalXp} XP</div>
          <div className="mt-4 bg-gray-800 rounded-full h-3 overflow-hidden">
            <div className="h-full bg-gradient-to-r from-cyan-500 to-purple-500 transition-all" style={{ width: `${progress}%` }} />
          </div>
          <div className="text-xs text-gray-500 mt-1">次のレベルまで {nextLevelXp - currentXp} XP</div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-gray-900 rounded-lg p-4 border border-gray-800 text-center">
          <div className="text-2xl font-bold text-purple-400">{stats.totalDays}</div>
          <div className="text-xs text-gray-500">活動日数</div>
        </div>
        <div className="bg-gray-900 rounded-lg p-4 border border-gray-800 text-center">
          <div className="text-2xl font-bold text-green-400">{activities.length}</div>
          <div className="text-xs text-gray-500">総提出数</div>
        </div>
      </div>

      {/* Timeline */}
      <div>
        <h2 className="text-lg font-semibold mb-3">活動履歴</h2>
        <div className="space-y-2">
          {activities.slice(0, 20).map((a) => (
            <div key={a.id} className="bg-gray-900 rounded-lg p-3 border border-gray-800 flex justify-between items-center">
              <div>
                <span className="text-xs px-2 py-0.5 rounded bg-cyan-900 text-cyan-300">
                  {a.type === 'lesson_before' ? '授業前' : a.type === 'lesson_after' ? '授業後' : a.type === 'self_study' ? '自習' : '学校ノート'}
                </span>
                <span className="text-sm text-gray-300 ml-2">{a.subject}</span>
              </div>
              <span className="text-xs text-yellow-400 font-bold">+{a.xp} XP</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function RankingTab({ userId }: { userId: string }) {
  const [ranking, setRanking] = useState<RankingEntry[]>([])

  useEffect(() => {
    fetch('/api/ranking').then(r => r.json()).then(setRanking)
  }, [])

  return (
    <div>
      <h2 className="text-lg font-semibold mb-4">XP ランキング</h2>
      <div className="space-y-2">
        {ranking.map((r, i) => (
          <div
            key={r.id}
            className={`flex items-center p-4 rounded-lg border ${r.id === userId ? 'bg-cyan-950 border-cyan-700' : 'bg-gray-900 border-gray-800'}`}
          >
            <span className={`text-2xl font-bold w-10 ${i === 0 ? 'text-yellow-400' : i === 1 ? 'text-gray-300' : i === 2 ? 'text-orange-400' : 'text-gray-500'}`}>
              {i + 1}
            </span>
            <span className="flex-1 font-medium">{r.name}</span>
            <span className="text-cyan-400 font-bold">{r.totalXp} XP</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function LessonTab({ userId }: { userId: string }) {
  const [step, setStep] = useState<'menu' | 'lesson_before' | 'lesson_after' | 'self_study' | 'school_note'>('menu')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [subject, setSubject] = useState('')
  const [unit, setUnit] = useState('')
  const [keep, setKeep] = useState('')
  const [problem, setProblem] = useState('')
  const [tryText, setTryText] = useState('')
  const [noteFile, setNoteFile] = useState<File | null>(null)
  const [pastExamFile, setPastExamFile] = useState<File | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState('')

  const subjects = ['数学', '英語', '国語', '理科', '社会']

  const uploadFile = async (file: File): Promise<string> => {
    const formData = new FormData()
    formData.append('file', file)
    const res = await fetch('/api/upload', { method: 'POST', body: formData })
    const data = await res.json()
    return data.url
  }

  const handleSubmit = async (type: string) => {
    setSubmitting(true)
    try {
      const fileUrls: { fileType: string; url: string }[] = []

      if (noteFile) {
        const url = await uploadFile(noteFile)
        fileUrls.push({ fileType: type === 'lesson_before' ? 'note' : type === 'self_study' ? 'self_study' : 'school_note', url })
      }
      if (pastExamFile) {
        const url = await uploadFile(pastExamFile)
        fileUrls.push({ fileType: 'past_exam', url })
      }

      await fetch('/api/activities', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId, date, type, subject, unit,
          keep: keep || undefined,
          problem: problem || undefined,
          tryText: tryText || undefined,
          fileUrls,
        }),
      })

      setSuccess('提出完了！')
      setTimeout(() => { setSuccess(''); setStep('menu') }, 2000)
      setSubject(''); setUnit(''); setKeep(''); setProblem(''); setTryText('')
      setNoteFile(null); setPastExamFile(null)
    } finally {
      setSubmitting(false)
    }
  }

  if (success) {
    return <div className="text-center py-12 text-green-400 text-xl font-bold">{success}</div>
  }

  if (step === 'menu') {
    return (
      <div className="space-y-4">
        <div>
          <label className="text-sm text-gray-400">日付</label>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)}
            className="w-full mt-1 px-3 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          {[
            { key: 'lesson_before', label: '授業前提出' },
            { key: 'lesson_after', label: '授業後ログ' },
            { key: 'self_study', label: '自習提出' },
            { key: 'school_note', label: '学校ノート' },
          ].map((item) => (
            <button
              key={item.key}
              onClick={() => setStep(item.key as typeof step)}
              className="p-4 bg-gray-900 border border-gray-700 rounded-lg hover:border-cyan-500 transition-colors text-center"
            >
              <div className="font-medium">{item.label}</div>
              <div className="text-xs text-gray-500 mt-1">
                {item.key === 'lesson_after' ? '+500 XP' : item.key === 'lesson_before' ? '' : '+200 XP'}
              </div>
            </button>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <button onClick={() => setStep('menu')} className="text-cyan-400 text-sm">← 戻る</button>

      {(step === 'lesson_before' || step === 'self_study' || step === 'school_note') && (
        <>
          <div>
            <label className="text-sm text-gray-400">科目</label>
            <select value={subject} onChange={(e) => setSubject(e.target.value)}
              className="w-full mt-1 px-3 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white">
              <option value="">選択してください</option>
              {subjects.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          {step === 'lesson_before' && (
            <div>
              <label className="text-sm text-gray-400">単元名</label>
              <input value={unit} onChange={(e) => setUnit(e.target.value)}
                className="w-full mt-1 px-3 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white" />
            </div>
          )}

          <div>
            <label className="text-sm text-gray-400">
              {step === 'lesson_before' ? 'ノートPDF（必須）' : 'PDF提出'}
            </label>
            <input type="file" accept=".pdf" onChange={(e) => setNoteFile(e.target.files?.[0] || null)}
              className="w-full mt-1 text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:bg-cyan-900 file:text-cyan-300" />
          </div>

          {step === 'lesson_before' && (
            <div>
              <label className="text-sm text-gray-400">過去問PDF（任意）</label>
              <input type="file" accept=".pdf" onChange={(e) => setPastExamFile(e.target.files?.[0] || null)}
                className="w-full mt-1 text-sm text-gray-400 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:bg-gray-800 file:text-gray-300" />
            </div>
          )}

          <button onClick={() => handleSubmit(step)} disabled={submitting || !subject || (step === 'lesson_before' && !noteFile)}
            className="w-full py-3 bg-gradient-to-r from-cyan-500 to-purple-600 rounded-lg font-semibold disabled:opacity-50">
            {submitting ? '送信中...' : '提出する'}
          </button>
        </>
      )}

      {step === 'lesson_after' && (
        <>
          <div>
            <label className="text-sm text-gray-400">KEEP（良かったこと）</label>
            <textarea value={keep} onChange={(e) => setKeep(e.target.value)}
              className="w-full mt-1 px-3 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white h-20" />
          </div>
          <div>
            <label className="text-sm text-gray-400">PROBLEM（課題）</label>
            <textarea value={problem} onChange={(e) => setProblem(e.target.value)}
              className="w-full mt-1 px-3 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white h-20" />
          </div>
          <div>
            <label className="text-sm text-gray-400">TRY（次にやること）</label>
            <textarea value={tryText} onChange={(e) => setTryText(e.target.value)}
              className="w-full mt-1 px-3 py-2 bg-gray-900 border border-gray-700 rounded-lg text-white h-20" />
          </div>
          <button onClick={() => handleSubmit('lesson_after')} disabled={submitting || (!keep && !problem && !tryText)}
            className="w-full py-3 bg-gradient-to-r from-cyan-500 to-purple-600 rounded-lg font-semibold disabled:opacity-50">
            {submitting ? '送信中...' : '提出する (+500 XP)'}
          </button>
        </>
      )}
    </div>
  )
}
