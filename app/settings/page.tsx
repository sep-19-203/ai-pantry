'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Download, FileUp, LayoutGrid, RefreshCcw, Shield, Trash2 } from 'lucide-react';

import { PageHeader } from '@/components/page-header';
import { StatCard } from '@/components/stat-card';
import { usePantry } from '@/providers/pantry-provider';

const structureItems = [
  { href: '/', title: 'Dashboard', desc: 'Tổng quan, thống kê và lối vào nhanh.' },
  { href: '/inventory', title: 'Kho thực phẩm', desc: 'Tìm kiếm, lọc, phân trang và quản lý từng món.' },
  { href: '/add', title: 'Thêm mới', desc: 'Form riêng cho nhập mới hoặc dùng template.' },
  { href: '/alerts', title: 'Cảnh báo', desc: 'Tập trung xử lý món sắp hỏng hoặc quá hạn.' },
  { href: '/recipes', title: 'Món ăn', desc: 'Gợi ý món offline và xem cách nấu chi tiết.' },
  { href: '/ai', title: 'Khu AI', desc: 'Online-only: demo scan ảnh, scan hoá đơn, gợi ý món.' },
] as const;

export default function SettingsPage() {
  const { items, favoriteRecipeIds, online, exportBackup, importBackup, seedDemo, clearAll } = usePantry();
  const [message, setMessage] = useState('');

  return (
    <div className='space-y-5'>
      <PageHeader
        eyebrow='Cài đặt & cấu trúc'
        title='Khu quản lý dữ liệu offline và sơ đồ app'
        description='Trang này giúp bạn nhìn rõ kiến trúc giao diện, xuất/nhập dữ liệu local và reset demo nhanh hơn trong lúc phát triển.'
      />

      <section className='grid grid-cols-2 gap-3 sm:grid-cols-4'>
        <StatCard label='Tổng món trong kho' value={items.length} hint='Dữ liệu local hiện có' icon={<LayoutGrid size={18} />} />
        <StatCard label='Món đã lưu' value={favoriteRecipeIds.length} hint='Yêu thích từ trang món ăn' icon={<Shield size={18} />} accent='bg-pink-50 text-pink-700' />
        <StatCard label='Trạng thái mạng' value={online ? 'Online' : 'Offline'} hint='Chỉ khu AI phụ thuộc mạng' icon={<Shield size={18} />} accent={online ? 'bg-sky-50 text-sky-700' : 'bg-amber-50 text-amber-700'} />
        <StatCard label='Backup' value='JSON' hint='Xuất và nhập trực tiếp từ thiết bị' icon={<Download size={18} />} />
      </section>

      <section className='card-surface p-5'>
        <div className='flex items-center justify-between gap-4'>
          <div>
            <p className='text-xs font-semibold uppercase tracking-[0.24em] text-slate-400'>Sơ đồ trang</p>
            <h2 className='mt-1 text-xl font-semibold text-slate-900'>Cấu trúc mới dễ hiểu hơn</h2>
          </div>
        </div>
        <div className='mt-4 grid gap-3 sm:grid-cols-2'>
          {structureItems.map((item) => (
            <Link key={item.href} href={item.href} className='rounded-[24px] border border-slate-200 bg-slate-50 p-4 transition hover:-translate-y-0.5 hover:bg-white'>
              <h3 className='text-base font-semibold text-slate-900'>{item.title}</h3>
              <p className='mt-2 text-sm leading-6 text-slate-500'>{item.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className='card-surface p-5'>
        <p className='text-sm font-semibold text-slate-900'>Quản lý dữ liệu local</p>
        <p className='mt-2 text-sm leading-6 text-slate-500'>Bạn có thể export backup, import lại backup, nạp dữ liệu demo hoặc xoá sạch dữ liệu để test các luồng khác nhau.</p>

        <div className='mt-4 flex flex-wrap gap-3'>
          <button type='button' onClick={() => { exportBackup(); setMessage('Đã xuất backup JSON.'); }} className='primary-button'>
            <Download size={16} /> Xuất backup
          </button>

          <label className='secondary-button cursor-pointer'>
            <FileUp size={16} /> Nhập backup
            <input
              type='file'
              accept='application/json'
              className='hidden'
              onChange={async (event) => {
                const file = event.target.files?.[0];
                if (!file) return;
                const result = await importBackup(file);
                setMessage(result.message);
                event.currentTarget.value = '';
              }}
            />
          </label>

          <button type='button' onClick={() => { seedDemo(); setMessage('Đã nạp lại dữ liệu demo.'); }} className='secondary-button'>
            <RefreshCcw size={16} /> Nạp demo
          </button>

          <button
            type='button'
            onClick={() => {
              if (window.confirm('Xoá toàn bộ dữ liệu offline hiện tại?')) {
                clearAll();
                setMessage('Đã xoá toàn bộ dữ liệu offline.');
              }
            }}
            className='danger-button'
          >
            <Trash2 size={16} /> Xoá tất cả
          </button>
        </div>

        {message ? <p className='mt-4 text-sm font-medium text-emerald-700'>{message}</p> : null}
      </section>

      <section className='card-surface p-5'>
        <p className='text-sm font-semibold text-slate-900'>Gợi ý kiến trúc để nối backend sau</p>
        <div className='mt-4 grid gap-3 sm:grid-cols-3'>
          <div className='soft-section p-4'>
            <p className='font-semibold text-slate-900'>Offline core</p>
            <p className='mt-2 text-sm text-slate-500'>Dashboard, Kho, Thêm mới, Cảnh báo, Món ăn và backup đều chạy local.</p>
          </div>
          <div className='soft-section p-4'>
            <p className='font-semibold text-slate-900'>Online AI</p>
            <p className='mt-2 text-sm text-slate-500'>Tách riêng /ai để scan ảnh, quét hoá đơn, gợi ý món nâng cao.</p>
          </div>
          <div className='soft-section p-4'>
            <p className='font-semibold text-slate-900'>Dễ nâng cấp</p>
            <p className='mt-2 text-sm text-slate-500'>Sau này chỉ cần thay local storage bằng IndexedDB hoặc sync API là có thể mở rộng.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
