import { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { api, ApiError } from '../api';
import { categories, categoryKeys, fullName, Item } from '../menu';
import { amount } from '../money';
import { pictureData } from '../picture';
import { useStore } from '../store';
import { Confirm } from '../ui/Confirm';
import { Field, latinDigits } from '../ui/Field';
import { Result } from '../ui/Result';
import { useSend } from '../useSend';

const preview = (item: Item) => `/api/v1/items/${item.id}/image/preview?v=${item.imageVersion}`;

export function Items() {
  // null: closed. 'new': an empty form
  const [editing, setEditing] = useState<Item | 'new' | null>(null);
  const [items, setItems] = useState<Item[] | null>(null);
  const [search, setSearch] = useState('');
  const { reload: reloadMenu } = useStore();
  const { busy, error, done, setError, send } = useSend();
  const form = useRef<HTMLFormElement>(null);
  const item = editing === 'new' ? null : editing;

  const load = useCallback(async () => {
    const all: Item[] = [];
    for (let page = 1, more = true; more; page++) {
      const part = await api<{ items: Item[]; hasMore: boolean }>(`items/all?page=${page}&limit=100`);
      all.push(...part.items);
      more = part.hasMore;
    }
    setItems(all);
  }, []);
  useEffect(() => {
    load().catch((e: Error) => setError(e.message));
  }, [load, setError]);

  // The form is above the list: go there
  useEffect(() => {
    if (editing) form.current?.querySelector<HTMLInputElement>('[name=name]')?.focus();
  }, [editing]);

  const refresh = () => Promise.all([load(), reloadMenu()]);
  // Somebody else changed it: show their version instead of overwriting it
  const failed = (e: Error) => {
    if ((e as ApiError).status !== 409) return;
    setEditing(null);
    void load();
  };

  function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!e.currentTarget.checkValidity()) return;
    const fields = new FormData(e.currentTarget);
    const text = (name: string) => String(fields.get(name) ?? '').trim();
    const price = latinDigits(text('price')).replace(/[,،٬\s]/g, '');
    const body = {
      name: text('name'),
      size: text('size'),
      description: text('description'),
      category: text('category'),
      priceCents: price ? Math.round(Number(price) * 100) : null,
      hidden: fields.has('hidden'),
      featured: fields.has('featured'),
    };
    const file = (e.currentTarget.elements.namedItem('picture') as HTMLInputElement).files?.[0];
    send(async () => {
      // Read the picture first, so a bad file saves nothing
      const data = file ? await pictureData(file) : null;
      const saved = item
        ? await api<Item>(`items/${item.id}`, 'PATCH', { ...body, version: item.version })
        : await api<Item>('items', 'POST', body);
      if (data) {
        try {
          await api(`items/${saved.id}/image`, 'PUT', { data });
        } catch (failure) {
          // The next try edits this item, so it is not added twice
          setEditing(saved);
          void refresh();
          throw new Error(`انحفظ الصنف، بس مش الصورة: ${(failure as Error).message}`, { cause: failure });
        }
      }
      setEditing(null);
      await refresh();
      return `انحفظ: ${fullName(saved)}`;
    }, failed);
  }

  const act = (path: string, message: string) =>
    send(async () => {
      await api(path, 'DELETE');
      setEditing(null);
      await refresh();
      return message;
    }, failed);

  const shown = items?.filter((one) => fullName(one).includes(search.trim()));

  return (
    <>
      <Result error={error} done={done} />
      {!editing && (
        <button type="button" className="button" onClick={() => setEditing('new')}>
          ضيف صنف
        </button>
      )}
      {editing && (
        <form ref={form} key={item?.id ?? 'new'} className="panel narrow" onSubmit={save} noValidate>
          <h2>{item ? `عدّل: ${fullName(item)}` : 'صنف جديد'}</h2>
          <Field label="الاسم" name="name" maxLength={100} defaultValue={item?.name} required />
          <Field
            label="الخيار"
            name="size"
            maxLength={40}
            defaultValue={item?.size ?? ''}
            hint="متلاً: سندويش، وجبة، كيلو. كل خيار صنف لحاله بنفس الاسم، وبيبينوا جنب بعض."
          />
          <div className="field">
            <label htmlFor="category">القسم</label>
            <select id="category" name="category" defaultValue={item?.category ?? 'SANDWICHES'}>
              {categoryKeys.map((key) => (
                <option key={key} value={key}>
                  {categories[key]}
                </option>
              ))}
            </select>
          </div>
          <Field
            label="السعر بالليرة"
            name="price"
            inputMode="numeric"
            dir="ltr"
            pattern="[0-9٠-٩,،٬ ]{1,14}"
            wrong="اكتب أرقام بس، متلاً 450,000"
            hint="450 عالمنيو يعني 450,000. إذا تركتها فاضية بيبين الصنف، بس ما حدا بيقدر يطلبه."
            defaultValue={item?.priceCents ? amount(item.priceCents) : ''}
          />
          <Field
            label="الوصف"
            name="description"
            rows={2}
            maxLength={500}
            defaultValue={item?.description ?? ''}
            hint="شو بيجي معه، متلاً: مع بطاطا وثوم"
          />
          {item?.imageVersion && <img src={preview(item)} alt={`صورة ${item.name}`} width="120" height="120" />}
          <div className="field">
            <label htmlFor="picture">
              الصورة <small>(مش ضروري)</small>
            </label>
            <input id="picture" name="picture" type="file" accept="image/jpeg,image/png,image/webp" />
            <p className="hint">صورة حقيقية من المطعم. منصغّرها لحالنا.</p>
          </div>
          <label className="check">
            <input type="checkbox" name="featured" defaultChecked={item?.featured} /> بيبين عالصفحة الأولى
          </label>
          <label className="check">
            <input type="checkbox" name="hidden" defaultChecked={item?.hidden} /> مخبّى عن الزباين (متلاً خلص اليوم)
          </label>
          <div className="buttons">
            <button className="button" disabled={busy}>
              {busy ? 'عم ينحفظ...' : 'احفظ'}
            </button>
            <button type="button" className="button second" onClick={() => setEditing(null)}>
              بلا تغيير
            </button>
          </div>
          {item && (
            <div className="buttons">
              {item.imageVersion && (
                <Confirm
                  danger
                  label="شيل الصورة"
                  question="نشيل الصورة؟"
                  yes="إي، شيلها"
                  disabled={busy}
                  onYes={() => act(`items/${item.id}/image`, 'انشالت الصورة.')}
                />
              )}
              <Confirm
                danger
                label="امحي الصنف"
                question="تمحيه نهائياً؟ إذا خلص اليوم بس، خبّيه أحسن."
                yes="إي، امحيه"
                disabled={busy}
                onYes={() => act(`items/${item.id}?version=${item.version}`, `انمحى: ${fullName(item)}`)}
              />
            </div>
          )}
        </form>
      )}
      <Field
        label="فتّش عن صنف"
        name="search"
        type="search"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      {!items && !error && <p aria-busy="true">عم نجيب المنيو...</p>}
      {shown?.length === 0 && <p>ما في صنف بهالاسم.</p>}
      {categoryKeys.map((key) => {
        const inside = shown?.filter((one) => one.category === key) ?? [];
        return (
          inside.length > 0 && (
            <section key={key}>
              <h2>{categories[key]}</h2>
              <ul className="list">
                {inside.map((one) => (
                  <li key={one.id} data-off={one.hidden || undefined}>
                    <span>
                      {fullName(one)}
                      {one.hidden && <small> مخبّى</small>}
                      {one.featured && <small> عالصفحة الأولى</small>}
                    </span>
                    <span className="sum">{one.priceCents === null ? 'بلا سعر' : amount(one.priceCents)}</span>
                    <button type="button" className="link" onClick={() => setEditing({ ...one })}>
                      عدّل<span className="sr"> {fullName(one)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )
        );
      })}
    </>
  );
}
