/**
 * Compressão de imagens no navegador antes do envio.
 * Redimensiona para no máximo `maxSize` px no maior lado e converte para WebP.
 */
export async function compressImage(file: File, maxSize = 1800, quality = 0.82): Promise<Blob> {
  if (!file.type.startsWith('image/')) throw new Error('O arquivo selecionado não é uma imagem.')
  if (file.size > 25 * 1024 * 1024) throw new Error('A imagem é muito grande (máximo de 25 MB).')
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, maxSize / Math.max(bitmap.width, bitmap.height))
  const w = Math.round(bitmap.width * scale)
  const h = Math.round(bitmap.height * scale)
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Não foi possível processar a imagem neste navegador.')
  ctx.drawImage(bitmap, 0, 0, w, h)
  bitmap.close()
  const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, 'image/webp', quality))
  if (!blob) throw new Error('Falha ao comprimir a imagem.')
  return blob
}

export function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader()
    r.onload = () => resolve(r.result as string)
    r.onerror = () => reject(new Error('Falha ao ler a imagem.'))
    r.readAsDataURL(blob)
  })
}
