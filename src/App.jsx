import { useEffect, useMemo, useState } from 'react'
import './App.css'

const STORAGE_KEY = 'memo-app-notes'
const NOTE_COLORS = ['#fff6b8', '#d4f5e0', '#d6e8ff', '#ffe0d6', '#f0e0ff']

function createId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
}

function loadMemos() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function formatDate(iso) {
  return new Date(iso).toLocaleString('ko-KR', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function MemoCard({ memo, isEditing, draft, onDraftChange, onEdit, onSave, onDelete }) {
  if (isEditing) {
    return (
      <div className="col-12 col-sm-6 col-lg-4">
        <article
          className="card memo-card h-100 border-0 shadow is-editing"
          style={{ backgroundColor: memo.color }}
        >
          <div className="card-body d-flex flex-column">
            <span className="badge text-bg-success align-self-start mb-2">
              <i className="bi bi-pencil-square me-1" aria-hidden="true" />
              수정 중
            </span>
            <input
              className="form-control form-control-lg fw-semibold mb-2 memo-field"
              type="text"
              value={draft.title}
              onChange={(e) => onDraftChange({ ...draft, title: e.target.value })}
              placeholder="제목"
              autoFocus
              aria-label="메모 제목"
            />
            <textarea
              className="form-control flex-grow-1 mb-3 memo-field"
              value={draft.content}
              onChange={(e) => onDraftChange({ ...draft, content: e.target.value })}
              placeholder="내용을 입력하세요…"
              aria-label="메모 내용"
              rows={6}
            />
            <div className="d-flex gap-2 mt-auto">
              <button type="button" className="btn btn-success flex-fill" onClick={onSave}>
                <i className="bi bi-check2-circle me-1" aria-hidden="true" />
                저장
              </button>
              <button type="button" className="btn btn-outline-danger" onClick={onDelete}>
                <i className="bi bi-trash3" aria-hidden="true" />
                <span className="visually-hidden">삭제</span>
              </button>
            </div>
          </div>
        </article>
      </div>
    )
  }

  return (
    <div className="col-12 col-sm-6 col-lg-4">
      <article
        className="card memo-card h-100 border-0 shadow-sm"
        style={{ backgroundColor: memo.color }}
      >
        <div className="card-body d-flex flex-column">
          <h2 className="h5 card-title fw-bold mb-2">{memo.title || '제목 없음'}</h2>
          <p className="card-text flex-grow-1 memo-preview mb-3">
            {memo.content || '내용 없음'}
          </p>
          <div className="d-flex align-items-center justify-content-between gap-2 mt-auto">
            <small className="text-muted">
              <i className="bi bi-clock me-1" aria-hidden="true" />
              <time dateTime={memo.updatedAt}>{formatDate(memo.updatedAt)}</time>
            </small>
            <div className="btn-group btn-group-sm">
              <button type="button" className="btn btn-outline-teal" onClick={onEdit}>
                <i className="bi bi-pencil me-1" aria-hidden="true" />
                수정
              </button>
              <button type="button" className="btn btn-outline-danger" onClick={onDelete}>
                <i className="bi bi-trash3 me-1" aria-hidden="true" />
                삭제
              </button>
            </div>
          </div>
        </div>
      </article>
    </div>
  )
}

export default function App() {
  const [memos, setMemos] = useState(loadMemos)
  const [editingId, setEditingId] = useState(null)
  const [draft, setDraft] = useState({ title: '', content: '' })
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(memos))
  }, [memos])

  const filteredMemos = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return memos
    return memos.filter(
      (m) =>
        m.title.toLowerCase().includes(q) || m.content.toLowerCase().includes(q),
    )
  }, [memos, searchQuery])

  function handleNewMemo() {
    const now = new Date().toISOString()
    const memo = {
      id: createId(),
      title: '',
      content: '',
      color: NOTE_COLORS[memos.length % NOTE_COLORS.length],
      createdAt: now,
      updatedAt: now,
    }
    setMemos((prev) => [memo, ...prev])
    setDraft({ title: '', content: '' })
    setEditingId(memo.id)
  }

  function handleEdit(memo) {
    setDraft({ title: memo.title, content: memo.content })
    setEditingId(memo.id)
  }

  function handleSave() {
    if (!editingId) return
    const now = new Date().toISOString()
    setMemos((prev) =>
      prev.map((m) =>
        m.id === editingId
          ? {
              ...m,
              title: draft.title.trim(),
              content: draft.content.trim(),
              updatedAt: now,
            }
          : m,
      ),
    )
    setEditingId(null)
    setDraft({ title: '', content: '' })
  }

  function handleDelete(id) {
    const ok = window.confirm('이 메모를 영구 삭제할까요?')
    if (!ok) return
    setMemos((prev) => prev.filter((m) => m.id !== id))
    if (editingId === id) {
      setEditingId(null)
      setDraft({ title: '', content: '' })
    }
  }

  return (
    <div className="app-shell min-vh-100">
      <div className="bg-glow" aria-hidden="true" />

      <nav className="navbar navbar-expand-lg navbar-dark app-navbar shadow-sm">
        <div className="container">
          <a className="navbar-brand fw-bold d-flex align-items-center gap-2" href="#">
            <span className="brand-mark d-inline-flex align-items-center justify-content-center">
              <i className="bi bi-journal-richtext" aria-hidden="true" />
            </span>
            Memo
          </a>
          <span className="navbar-text text-white-50 d-none d-md-inline">
            생각을 적어 두는 공간
          </span>
        </div>
      </nav>

      <div className="container py-4 py-md-5 position-relative">
        <div className="row align-items-end g-3 mb-4 hero-panel">
          <div className="col-lg-6">
            <p className="text-uppercase fw-semibold text-teal mb-1 small letter-spacing">
              Sticky Notes
            </p>
            <h1 className="display-6 fw-bold mb-2">나만의 메모보드</h1>
            <p className="text-secondary mb-0">
              새 메모를 만들고, 수정·저장·삭제한 뒤 키워드로 찾아보세요.
            </p>
          </div>
          <div className="col-lg-6">
            <div className="d-flex flex-column flex-sm-row gap-2">
              <div className="input-group shadow-sm flex-grow-1">
                <span className="input-group-text bg-white border-end-0">
                  <i className="bi bi-search text-secondary" aria-hidden="true" />
                </span>
                <input
                  className="form-control border-start-0 ps-0"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="메모 검색…"
                  aria-label="메모 검색"
                />
              </div>
              <button
                type="button"
                className="btn btn-teal btn-lg px-4 shadow-sm text-nowrap"
                onClick={handleNewMemo}
              >
                <i className="bi bi-plus-lg me-1" aria-hidden="true" />
                새 메모
              </button>
            </div>
          </div>
        </div>

        <div className="d-flex align-items-center justify-content-between mb-3">
          <span className="badge rounded-pill text-bg-light border text-secondary px-3 py-2">
            <i className="bi bi-collection me-1" aria-hidden="true" />
            {filteredMemos.length}개의 메모
          </span>
        </div>

        <main className="row g-3 g-md-4" aria-live="polite">
          {filteredMemos.length === 0 ? (
            <div className="col-12">
              <div className="alert alert-light border shadow-sm text-center py-5 mb-0 empty-state">
                <i className="bi bi-sticky display-4 text-teal d-block mb-3" aria-hidden="true" />
                <h2 className="h5 mb-2">
                  {searchQuery.trim() ? '검색 결과가 없습니다.' : '아직 메모가 없습니다.'}
                </h2>
                <p className="text-secondary mb-0">
                  {searchQuery.trim()
                    ? '다른 키워드로 다시 검색해 보세요.'
                    : '[새 메모] 버튼으로 첫 메모를 만들어 보세요.'}
                </p>
              </div>
            </div>
          ) : (
            filteredMemos.map((memo) => (
              <MemoCard
                key={memo.id}
                memo={memo}
                isEditing={editingId === memo.id}
                draft={draft}
                onDraftChange={setDraft}
                onEdit={() => handleEdit(memo)}
                onSave={handleSave}
                onDelete={() => handleDelete(memo.id)}
              />
            ))
          )}
        </main>
      </div>
    </div>
  )
}
