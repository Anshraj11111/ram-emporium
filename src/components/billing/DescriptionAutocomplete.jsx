import { useState, useRef, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { productsAPI } from '../../services'

/**
 * Description field with product name autocomplete.
 * - Type any letter → matching products appear as suggestions
 * - Click a suggestion → fills description (free text, no stock link)
 * - User can still type any custom description
 */
export default function DescriptionAutocomplete({ value, onChange, placeholder }) {
  const [open, setOpen] = useState(false)
  const wrapRef         = useRef(null)

  const { data: results } = useQuery({
    queryKey: ['desc-autocomplete', value],
    queryFn:  () => productsAPI.search(value, 15).then(r => r.data.data),
    enabled:  value?.trim().length > 0,
    staleTime: 0,
  })

  // Close on outside click
  useEffect(() => {
    const handler = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleSelect = (name) => {
    onChange(name)
    setOpen(false)
  }

  const suggestions = (results || []).filter(p =>
    p.name.toLowerCase().includes(value?.toLowerCase() || '')
  )

  return (
    <div ref={wrapRef} className="relative flex-1">
      <input
        className="glass-input rounded-xl px-3 py-2 text-sm w-full"
        placeholder={placeholder}
        value={value}
        onChange={e => { onChange(e.target.value); setOpen(true) }}
        onFocus={() => value?.trim().length > 0 && setOpen(true)}
        autoComplete="off"
      />

      {open && suggestions.length > 0 && (
        <div
          className="absolute left-0 right-0 z-50 mt-1 rounded-2xl border border-white/10 overflow-hidden"
          style={{
            background:     'rgba(10,10,30,0.98)',
            backdropFilter: 'blur(20px)',
            boxShadow:      '0 10px 40px rgba(0,0,0,0.7)',
            maxHeight:      '220px',
            overflowY:      'auto',
          }}
        >
          {suggestions.map(p => (
            <button
              key={p._id}
              type="button"
              className="w-full flex items-center justify-between px-4 py-2.5 hover:bg-white/6 transition-colors border-b border-white/4 last:border-0 text-left"
              onMouseDown={e => e.preventDefault()} // prevent blur before click
              onClick={() => handleSelect(p.name)}
            >
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-200 truncate">
                  {/* Highlight matching part */}
                  {p.name.split(new RegExp(`(${value})`, 'gi')).map((part, i) =>
                    part.toLowerCase() === value?.toLowerCase()
                      ? <mark key={i} className="bg-brand-500/40 text-brand-200 rounded px-0.5">{part}</mark>
                      : part
                  )}
                </p>
                <p className="text-xs text-brand-400">{p.sku}</p>
              </div>
              <p className="text-xs text-slate-500 ml-3 flex-shrink-0">₹{p.sellingPrice}</p>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
