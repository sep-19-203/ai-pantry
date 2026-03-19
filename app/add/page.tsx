'use client';

import { useRouter } from 'next/navigation';
import { Plus } from 'lucide-react';

import { ItemForm } from '@/components/item-form';
import { PageHeader } from '@/components/page-header';
import { usePantry } from '@/providers/pantry-provider';

export default function AddPage() {
  const router = useRouter();
  const { addItem } = usePantry();

  return (
    <div className='space-y-5'>
      <PageHeader
        eyebrow='Thêm thực phẩm'
        title='Một trang riêng cho thao tác thêm mới'
        description='Mình đã tách riêng màn thêm mới để người dùng không bị rối. Trang này có template nhanh, form nhập đầy đủ và lưu thẳng vào kho offline.'
        action={
          <div className='hidden rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700 sm:inline-flex sm:items-center sm:gap-2'>
            <Plus size={16} /> Offline save
          </div>
        }
      />

      <ItemForm
        submitLabel='Lưu vào kho offline'
        onSubmit={(payload) => {
          addItem(payload);
          router.push('/inventory');
        }}
      />
    </div>
  );
}
