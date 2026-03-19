'use client';

import { useMemo, useState } from 'react';
import { CalendarRange, ChefHat, PackageOpen, Sparkles } from 'lucide-react';

import { FoodCategory, NewInventoryItem, StorageZone } from '@/lib/types';
import { createDateFromToday, storageLabels } from '@/lib/utils';

const categoryOptions: FoodCategory[] = ['Rau củ', 'Thịt cá', 'Sữa trứng', 'Đồ khô', 'Gia vị', 'Đồ uống', 'Trái cây'];
const storageOptions: StorageZone[] = ['fridge', 'freezer', 'pantry'];

const templates: Array<Omit<NewInventoryItem, 'expiresAt'> & { expiresInDays: number }> = [
  { name: 'Trứng gà', category: 'Sữa trứng', quantity: 10, unit: 'quả', storage: 'fridge', note: 'Mẫu thêm nhanh', expiresInDays: 5 },
  { name: 'Cà chua', category: 'Rau củ', quantity: 4, unit: 'quả', storage: 'fridge', note: 'Mẫu thêm nhanh', expiresInDays: 3 },
  { name: 'Ức gà', category: 'Thịt cá', quantity: 2, unit: 'miếng', storage: 'freezer', note: 'Mẫu thêm nhanh', expiresInDays: 14 },
  { name: 'Mì Ý', category: 'Đồ khô', quantity: 1, unit: 'gói', storage: 'pantry', note: 'Mẫu thêm nhanh', expiresInDays: 120 },
];

export function ItemForm({
  initialValues,
  submitLabel,
  onSubmit,
  onCancel,
}: {
  initialValues?: NewInventoryItem;
  submitLabel: string;
  onSubmit: (payload: NewInventoryItem) => void;
  onCancel?: () => void;
}) {
  const [form, setForm] = useState<NewInventoryItem>(
    initialValues ?? {
      name: '',
      category: 'Rau củ',
      quantity: 1,
      unit: 'quả',
      storage: 'fridge',
      expiresAt: createDateFromToday(3),
      note: '',
    },
  );

  const summary = useMemo(
    () => `${form.name || 'Nguyên liệu mới'} • ${form.quantity} ${form.unit} • ${storageLabels[form.storage]}`,
    [form],
  );

  const setField = <K extends keyof NewInventoryItem>(key: K, value: NewInventoryItem[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const quickExpiry = [1, 3, 7, 14, 30];

  return (
    <form
      className='space-y-5'
      onSubmit={(event) => {
        event.preventDefault();
        if (!form.name.trim()) {
          window.alert('Vui lòng nhập tên thực phẩm.');
          return;
        }
        if (form.quantity <= 0) {
          window.alert('Số lượng phải lớn hơn 0.');
          return;
        }
        onSubmit({
          ...form,
          name: form.name.trim(),
          unit: form.unit.trim() || 'phần',
          note: form.note?.trim() || '',
        });
      }}
    >
      <section className='card-surface p-5'>
        <div className='flex items-start justify-between gap-4'>
          <div>
            <p className='text-sm font-semibold text-slate-900'>Thêm hoặc chỉnh sửa thực phẩm</p>
            <p className='mt-2 text-sm leading-6 text-slate-500'>Form đã có logic nhập thật, chia nhóm rõ ràng và có template để thao tác nhanh hơn.</p>
          </div>
          <div className='rounded-2xl bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700'>
            {summary}
          </div>
        </div>

        <div className='mt-4 grid gap-3 sm:grid-cols-2'>
          {templates.map((template) => (
            <button
              key={`${template.name}-${template.storage}`}
              type='button'
              onClick={() =>
                setForm({
                  name: template.name,
                  category: template.category,
                  quantity: template.quantity,
                  unit: template.unit,
                  storage: template.storage,
                  note: template.note,
                  expiresAt: createDateFromToday(template.expiresInDays),
                })
              }
              className='soft-section p-4 text-left transition hover:-translate-y-0.5 hover:border-emerald-200 hover:bg-white'
            >
              <div className='flex items-center gap-2 text-sm font-semibold text-slate-900'>
                <Sparkles size={16} className='text-emerald-600' /> {template.name}
              </div>
              <p className='mt-2 text-sm text-slate-500'>
                {template.quantity} {template.unit} • {storageLabels[template.storage]}
              </p>
            </button>
          ))}
        </div>
      </section>

      <section className='card-surface grid gap-4 p-5'>
        <div className='grid gap-4 sm:grid-cols-2'>
          <div>
            <label className='mb-2 block text-sm font-medium text-slate-700'>Tên thực phẩm</label>
            <input value={form.name} onChange={(event) => setField('name', event.target.value)} className='soft-input' placeholder='Ví dụ: Sữa chua không đường' />
          </div>
          <div>
            <label className='mb-2 block text-sm font-medium text-slate-700'>Nhóm thực phẩm</label>
            <select value={form.category} onChange={(event) => setField('category', event.target.value as FoodCategory)} className='soft-input'>
              {categoryOptions.map((category) => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>
        </div>

        <div className='grid gap-4 sm:grid-cols-[1fr_1fr]'>
          <div className='grid grid-cols-[1fr_120px] gap-3'>
            <div>
              <label className='mb-2 block text-sm font-medium text-slate-700'>Số lượng</label>
              <input type='number' min='1' value={form.quantity} onChange={(event) => setField('quantity', Number(event.target.value) || 1)} className='soft-input' />
            </div>
            <div>
              <label className='mb-2 block text-sm font-medium text-slate-700'>Đơn vị</label>
              <input value={form.unit} onChange={(event) => setField('unit', event.target.value)} className='soft-input' placeholder='quả / hộp / gói' />
            </div>
          </div>
          <div>
            <label className='mb-2 block text-sm font-medium text-slate-700'>Hạn sử dụng</label>
            <input type='date' value={form.expiresAt} onChange={(event) => setField('expiresAt', event.target.value)} className='soft-input' />
          </div>
        </div>

        <div>
          <div className='mb-2 flex items-center gap-2 text-sm font-medium text-slate-700'>
            <CalendarRange size={16} /> Chọn nhanh hạn dùng
          </div>
          <div className='flex flex-wrap gap-2'>
            {quickExpiry.map((days) => (
              <button key={days} type='button' onClick={() => setField('expiresAt', createDateFromToday(days))} className='chip-button'>
                +{days} ngày
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className='card-surface grid gap-4 p-5'>
        <div>
          <div className='mb-2 flex items-center gap-2 text-sm font-medium text-slate-700'>
            <PackageOpen size={16} /> Khu lưu trữ
          </div>
          <div className='grid gap-3 sm:grid-cols-3'>
            {storageOptions.map((storage) => (
              <button
                key={storage}
                type='button'
                onClick={() => setField('storage', storage)}
                className={`rounded-[24px] border px-4 py-4 text-left transition ${
                  form.storage === storage ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-white'
                }`}
              >
                <p className='font-semibold'>{storageLabels[storage]}</p>
                <p className='mt-1 text-sm'>
                  {storage === 'fridge' ? 'Đồ dùng trong vài ngày' : storage === 'freezer' ? 'Đồ bảo quản lâu hơn' : 'Đồ khô ít phụ thuộc nhiệt độ'}
                </p>
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className='mb-2 flex items-center gap-2 text-sm font-medium text-slate-700'>
            <ChefHat size={16} /> Ghi chú thêm
          </div>
          <textarea rows={4} value={form.note ?? ''} onChange={(event) => setField('note', event.target.value)} className='soft-input resize-none' placeholder='Ví dụ: đã mở nắp, ưu tiên dùng cho bữa sáng, cần rã đông trước 1 đêm...' />
        </div>
      </section>

      <div className='flex flex-wrap gap-3'>
        <button type='submit' className='primary-button'>
          {submitLabel}
        </button>
        <button
          type='button'
          onClick={() => {
            setForm(initialValues ?? {
              name: '',
              category: 'Rau củ',
              quantity: 1,
              unit: 'quả',
              storage: 'fridge',
              expiresAt: createDateFromToday(3),
              note: '',
            });
          }}
          className='secondary-button'
        >
          Đặt lại form
        </button>
        {onCancel ? (
          <button type='button' onClick={onCancel} className='secondary-button'>
            Huỷ
          </button>
        ) : null}
      </div>
    </form>
  );
}
