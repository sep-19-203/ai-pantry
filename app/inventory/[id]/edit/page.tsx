'use client';

import { useParams, useRouter } from 'next/navigation';

import { EmptyState } from '@/components/empty-state';
import { ItemForm } from '@/components/item-form';
import { PageHeader } from '@/components/page-header';
import { usePantry } from '@/providers/pantry-provider';

export default function EditInventoryPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { isReady, getItemById, updateItem } = usePantry();
  const item = getItemById(params.id);

  if (!isReady) {
    return <div className='card-surface p-6 text-sm text-slate-500'>Đang tải form chỉnh sửa...</div>;
  }

  if (!item) {
    return (
      <EmptyState
        icon={null}
        title='Không tìm thấy món để sửa'
        description='Món này có thể đã bị xoá khỏi kho của bạn.'
      />
    );
  }

  return (
    <div className='space-y-5'>
      <PageHeader
        eyebrow='Chỉnh sửa'
        title={`Cập nhật ${item.name}`}
        description='Trang sửa dùng lại cùng form với trang thêm mới để trải nghiệm thống nhất và dễ dùng hơn.'
      />

      <ItemForm
        initialValues={{
          name: item.name,
          category: item.category,
          quantity: item.quantity,
          unit: item.unit,
          storage: item.storage,
          expiresAt: item.expiresAt,
          note: item.note ?? '',
        }}
        submitLabel='Lưu thay đổi'
        onSubmit={(payload) => {
          updateItem(item.id, payload);
          router.push(`/inventory/${item.id}`);
        }}
        onCancel={() => router.push(`/inventory/${item.id}`)}
      />
    </div>
  );
}
