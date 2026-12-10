import Image from '@tiptap/extension-image'
import { EditorContent, useEditor, useEditorState } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { useRef, useState } from 'react'
import { cn } from '../../lib/utils'
import { api } from '../../services/api'

/** Editor de texto formatado (títulos, listas, citações, links e imagens). Salva HTML. */
export function RichTextEditor({ value, onChange, folder = 'artigos', placeholder = 'Escreva o conteúdo…' }: {
  value: string; onChange: (html: string) => void; folder?: string; placeholder?: string
}) {
  const fileRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [err, setErr] = useState('')
  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [2, 3] }, link: { openOnClick: false, autolink: true } }),
      Image.configure({ HTMLAttributes: { loading: 'lazy' } }),
    ],
    content: value,
    editorProps: { attributes: { class: 'tiptap prose-bs', 'aria-label': placeholder, 'data-placeholder': placeholder } },
    onUpdate: ({ editor: e }) => onChange(e.getHTML()),
  })
  const state = useEditorState({
    editor,
    selector: ({ editor: e }) => e ? {
      b: e.isActive('bold'), i: e.isActive('italic'), h2: e.isActive('heading', { level: 2 }), h3: e.isActive('heading', { level: 3 }),
      ul: e.isActive('bulletList'), ol: e.isActive('orderedList'), q: e.isActive('blockquote'), a: e.isActive('link'),
    } : null,
  })
  if (!editor) return null

  const setLink = () => {
    const prev = editor.getAttributes('link').href as string | undefined
    const url = window.prompt('Endereço do link (https://…)', prev ?? 'https://')
    if (url === null) return
    if (!url || url === 'https://') editor.chain().focus().unsetLink().run()
    else editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run()
  }
  const btn = (label: string, active: boolean | undefined, run: () => void, title: string) => (
    <button type="button" onClick={run} title={title} aria-label={title} aria-pressed={!!active}
      className={cn('min-h-9 min-w-9 rounded-lg px-2 text-sm font-bold transition', active ? 'bg-mata text-areia-50' : 'text-mata hover:bg-mata/10')}>{label}</button>
  )

  return (
    <div className="overflow-hidden rounded-xl border border-areia-300 bg-white focus-within:border-mata">
      <div className="sticky top-0 z-10 flex flex-wrap gap-1 border-b border-areia-300 bg-areia-50 p-1.5" role="toolbar" aria-label="Formatação">
        {btn('B', state?.b, () => editor.chain().focus().toggleBold().run(), 'Negrito')}
        {btn('I', state?.i, () => editor.chain().focus().toggleItalic().run(), 'Itálico')}
        {btn('H2', state?.h2, () => editor.chain().focus().toggleHeading({ level: 2 }).run(), 'Título')}
        {btn('H3', state?.h3, () => editor.chain().focus().toggleHeading({ level: 3 }).run(), 'Subtítulo')}
        {btn('•', state?.ul, () => editor.chain().focus().toggleBulletList().run(), 'Lista')}
        {btn('1.', state?.ol, () => editor.chain().focus().toggleOrderedList().run(), 'Lista numerada')}
        {btn('“”', state?.q, () => editor.chain().focus().toggleBlockquote().run(), 'Citação')}
        {btn('🔗', state?.a, setLink, 'Link')}
        {btn('—', false, () => editor.chain().focus().setHorizontalRule().run(), 'Divisor')}
        {btn(uploading ? '…' : '🖼', false, () => fileRef.current?.click(), 'Inserir imagem')}
        {btn('↶', false, () => editor.chain().focus().undo().run(), 'Desfazer')}
        {btn('↷', false, () => editor.chain().focus().redo().run(), 'Refazer')}
      </div>
      <EditorContent editor={editor} />
      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={async (e) => {
        const f = e.target.files?.[0]
        e.target.value = ''
        if (!f) return
        setUploading(true)
        setErr('')
        try {
          const url = await api.uploadImage(f, folder)
          const alt = window.prompt('Texto alternativo da imagem (acessibilidade):', '') ?? ''
          editor.chain().focus().setImage({ src: url, alt }).run()
        } catch (x) { setErr((x as Error).message) } finally { setUploading(false) }
      }} />
      {err && <p role="alert" className="border-t border-areia-300 px-3 py-2 text-xs font-semibold text-red-700">{err}</p>}
    </div>
  )
}
