import { useCallback, useEffect, useState, type ChangeEvent } from 'react';
import { getSupabaseClient } from '../../lib/supabase';
import type { ProdutoImagem } from '../../tipos/database';
import { MAX_PRODUCT_IMAGES, SUMMERLOVE_IMAGE_BUCKET, sanitizeProductImage, validateProductImage } from './productImageValidation';

// Keep the generated client schema independent from Summer Love's prefixed tables.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type ImageClient = { from: (table: string) => any; storage: any };

type DisplayImage = ProdutoImagem & { signedUrl: string };

function randomObjectName(file: File) {
  const extension = file.type === 'image/jpeg' ? 'jpg' : file.type === 'image/png' ? 'png' : 'webp';
  return `${crypto.randomUUID()}.${extension}`;
}

export function ProductImageManager({ productId }: { productId: string }) {
  const client = getSupabaseClient();
  const [images, setImages] = useState<DisplayImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  const load = useCallback(async () => {
    if (!client) { setLoading(false); return; }
    const db = client as unknown as ImageClient;
    setLoading(true);
    const { data, error } = await db.from('summerlove_produto_imagens')
      .select('*').eq('produto_id', productId).order('ordem');
    if (error) {
      setMessage('Não foi possível carregar as imagens. Tente novamente.');
      setImages([]);
      setLoading(false);
      return;
    }
    const rows = (data ?? []) as ProdutoImagem[];
    if (rows.length === 0) { setImages([]); setLoading(false); return; }
    const signed = await db.storage.from(SUMMERLOVE_IMAGE_BUCKET)
      .createSignedUrls(rows.map(row => row.caminho_storage), 3600);
    if (signed.error) {
      setMessage('Não foi possível gerar a prévia das imagens.');
      setImages([]);
    } else {
      setImages(rows.map((row, index) => ({ ...row, signedUrl: signed.data?.[index]?.signedUrl ?? '' })));
    }
    setLoading(false);
  }, [client, productId]);

  useEffect(() => { void load(); }, [load]);

  async function upload(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = '';
    if (!client || files.length === 0) return;
    if (images.length + files.length > MAX_PRODUCT_IMAGES) {
      setMessage('Este produto pode ter até 8 imagens. Selecione menos arquivos.');
      return;
    }
    for (const file of files) {
      const invalid = validateProductImage(file, images.length);
      if (invalid) { setMessage(invalid); return; }
    }

    const db = client as unknown as ImageClient;
    setBusy(true);
    setMessage('');
    let nextOrder = images.length;
    for (const file of files) {
      let sanitized: File;
      try {
        sanitized = await sanitizeProductImage(file);
      } catch (error) {
        setMessage(error instanceof Error ? error.message : 'Não foi possível preparar a imagem.');
        break;
      }
      const path = `${productId}/${randomObjectName(file)}`;
      const { error: uploadError } = await db.storage.from(SUMMERLOVE_IMAGE_BUCKET)
        .upload(path, sanitized, { contentType: sanitized.type, upsert: false });
      if (uploadError) { setMessage('O upload falhou. Confira o formato, tamanho e acesso.'); break; }
      const { error: rowError } = await db.from('summerlove_produto_imagens').insert({
        produto_id: productId, caminho_storage: path, ordem: nextOrder++, texto_alternativo: '',
      });
      if (rowError) {
        await db.storage.from(SUMMERLOVE_IMAGE_BUCKET).remove([path]);
        setMessage(rowError.code === '23514' ? 'Este produto já atingiu o limite de 8 imagens.' : 'O arquivo foi enviado, mas não foi possível salvar seus dados.');
        break;
      }
    }
    setBusy(false);
    await load();
  }

  async function saveAlt(image: DisplayImage, text: string) {
    if (!client) return;
    const db = client as unknown as ImageClient;
    const { error } = await db.from('summerlove_produto_imagens').update({ texto_alternativo: text }).eq('id', image.id);
    setMessage(error ? 'Não foi possível salvar o texto alternativo.' : 'Texto alternativo salvo.');
    if (!error) await load();
  }

  async function move(index: number, direction: -1 | 1) {
    const otherIndex = index + direction;
    if (!client || otherIndex < 0 || otherIndex >= images.length) return;
    const db = client as unknown as ImageClient;
    const current = images[index];
    const other = images[otherIndex];
    setBusy(true);
    const temp = Math.max(...images.map(image => image.ordem), 0) + 1;
    const first = await db.from('summerlove_produto_imagens').update({ ordem: temp }).eq('id', current.id);
    const second = first.error ? first : await db.from('summerlove_produto_imagens').update({ ordem: current.ordem }).eq('id', other.id);
    const third = second.error ? second : await db.from('summerlove_produto_imagens').update({ ordem: other.ordem }).eq('id', current.id);
    let rollbackFailed = false;
    if (third.error) {
      const rollbackMove = await db.from('summerlove_produto_imagens').update({ ordem: temp + 1 }).eq('id', other.id);
      const rollbackCurrent = rollbackMove.error ? rollbackMove : await db.from('summerlove_produto_imagens').update({ ordem: current.ordem }).eq('id', current.id);
      const rollbackOther = rollbackCurrent.error ? rollbackCurrent : await db.from('summerlove_produto_imagens').update({ ordem: other.ordem }).eq('id', other.id);
      rollbackFailed = Boolean(rollbackOther.error);
    }
    setBusy(false);
    setMessage(third.error ? rollbackFailed ? 'A reordenação falhou. Recarregue a lista e confira a ordem.' : 'Não foi possível reordenar; a lista foi restaurada.' : 'Ordem atualizada.');
    await load();
  }

  async function remove(image: DisplayImage) {
    if (!client || !window.confirm('Remover esta imagem do produto?')) return;
    const db = client as unknown as ImageClient;
    setBusy(true);
    const { error: storageError } = await db.storage.from(SUMMERLOVE_IMAGE_BUCKET).remove([image.caminho_storage]);
    if (storageError) { setMessage('Não foi possível apagar o arquivo; a imagem continua cadastrada.'); setBusy(false); return; }
    const { error: rowError } = await db.from('summerlove_produto_imagens').delete().eq('id', image.id);
    setMessage(rowError ? 'O arquivo foi apagado, mas não foi possível remover os dados da imagem.' : 'Imagem removida.');
    setBusy(false);
    await load();
  }

  return <section className="admin-image-manager" aria-labelledby="product-images-title">
    <div className="admin-panel-head"><h3 id="product-images-title">Fotos do produto <span>{images.length}/{MAX_PRODUCT_IMAGES}</span></h3>
      <label className="admin-primary admin-upload-label">Adicionar fotos<input type="file" accept="image/jpeg,image/png,image/webp" multiple disabled={busy || images.length >= MAX_PRODUCT_IMAGES} onChange={event => void upload(event)} /></label></div>
    <p className="admin-hint">JPG, PNG ou WebP · até 5 MB cada · as fotos de rascunho ficam privadas.</p>
    {message && <p className="admin-hint" role="status">{message}</p>}
    {loading ? <p className="admin-state">Carregando fotos…</p> : images.length === 0 ? <p className="admin-state">Nenhuma foto adicionada ainda.</p> : <div className="admin-image-list">
      {images.map((image, index) => <article className="admin-image-item" key={image.id}>
        {image.signedUrl ? <img src={image.signedUrl} alt={image.texto_alternativo || 'Prévia da imagem do produto'} /> : <div className="admin-image-placeholder">Prévia indisponível</div>}
        <div className="admin-image-actions"><label>Texto alternativo<input maxLength={180} defaultValue={image.texto_alternativo} onBlur={event => { if (event.currentTarget.value !== image.texto_alternativo) void saveAlt(image, event.currentTarget.value); }} /></label>
          <div><button type="button" disabled={busy || index === 0} onClick={() => void move(index, -1)}>Subir</button><button type="button" disabled={busy || index === images.length - 1} onClick={() => void move(index, 1)}>Descer</button><button type="button" disabled={busy} onClick={() => void remove(image)}>Remover</button></div>
        </div>
      </article>)}
    </div>}
  </section>;
}
