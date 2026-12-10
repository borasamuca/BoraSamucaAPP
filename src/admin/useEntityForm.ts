import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from '../components/Toast'
import { api } from '../services/api'
import type { AdminEntityMap, AdminTable } from '../services/types'
import { afterChange, focusFirstError, type Errors } from './lib'

/** Estado de formulário de edição/criação com carregamento, validação e salvamento. */
export function useEntityForm<K extends AdminTable>(table: K, id: string | undefined, blank: () => AdminEntityMap[K], validate: (v: AdminEntityMap[K]) => Errors) {
  const isNew = !id || id === 'novo'
  const [value, setValue] = useState<AdminEntityMap[K] | null>(isNew ? blank() : null)
  const [loadError, setLoadError] = useState<Error | null>(null)
  const [errors, setErrors] = useState<Errors>({})
  const [saving, setSaving] = useState(false)
  const [dirty, setDirty] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    if (isNew) return
    api.adminGet(table, id!).then((v) => (v ? setValue(v) : setLoadError(new Error('Item não encontrado.')))).catch(setLoadError)
  }, [table, id, isNew])

  useEffect(() => {
    if (!dirty) return
    const h = (e: BeforeUnloadEvent) => { e.preventDefault() }
    window.addEventListener('beforeunload', h)
    return () => window.removeEventListener('beforeunload', h)
  }, [dirty])

  const set = <F extends keyof AdminEntityMap[K]>(k: F, v: AdminEntityMap[K][F]) => {
    setValue((cur) => (cur ? { ...cur, [k]: v } : cur))
    setDirty(true)
    if (errors[k as string]) setErrors((e) => { const n = { ...e }; delete n[k as string]; return n })
  }

  const save = async (e?: React.FormEvent, transform?: (v: AdminEntityMap[K]) => AdminEntityMap[K]) => {
    e?.preventDefault()
    if (!value) return
    const v = transform ? transform(value) : value
    const errs = validate(v)
    setErrors(errs)
    if (Object.keys(errs).length) {
      toast('Corrija os campos destacados.')
      focusFirstError()
      return
    }
    setSaving(true)
    try {
      await api.adminSave(table, v)
      afterChange()
      setDirty(false)
      toast('Salvo com sucesso')
      navigate(`/admin/${table}`)
    } catch (x) {
      toast((x as Error).message)
      setErrors((cur) => ({ ...cur, _form: (x as Error).message }))
    } finally {
      setSaving(false)
    }
  }

  const cancel = () => {
    if (dirty && !confirm('Descartar as alterações não salvas?')) return
    navigate(`/admin/${table}`)
  }

  return { value, set, setValue, errors, saving, dirty, save, cancel, isNew, loadError }
}
