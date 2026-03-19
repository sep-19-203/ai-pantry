'use client';

import { ChangeEvent, useMemo, useState } from 'react';
import { Bot, Cloud, CloudOff, Copy, FileImage, ReceiptText, Sparkles, Soup } from 'lucide-react';

import { PageHeader } from '@/components/page-header';
import { createDateFromToday } from '@/lib/utils';
import { usePantry } from '@/providers/pantry-provider';

type ModeId = 'fridge-scan' | 'receipt-scan' | 'recipe-ai';

type ScanResultItem = {
  name: string;
  quantity: number;
  unit: string;
  storage: 'fridge' | 'freezer' | 'pantry';
  category: 'Rau củ' | 'Thịt cá' | 'Sữa trứng' | 'Đồ khô' | 'Gia vị' | 'Đồ uống' | 'Trái cây';
  expiresInDays: number;
  note?: string;
};

type DemoResult = {
  title: string;
  summary: string;
  items?: ScanResultItem[];
  suggestions?: string[];
};

const modes = [
  { id: 'fridge-scan', title: 'Quét ảnh tủ lạnh', description: 'Giả lập AI nhận diện thực phẩm từ ảnh tủ lạnh.', icon: FileImage },
  { id: 'receipt-scan', title: 'Quét hoá đơn', description: 'Giả lập AI bóc tách món mới mua từ hoá đơn.', icon: ReceiptText },
  { id: 'recipe-ai', title: 'Gợi ý món bằng AI', description: 'Giả lập AI dùng prompt và kho hiện có để đề xuất món ăn.', icon: Soup },
] as const;

const buildDemoResult = (modeId: ModeId, fileName: string, prompt: string, inventoryNames: string[]): DemoResult => {
  if (modeId === 'fridge-scan') {
    return {
      title: 'Kết quả nhận diện demo',
      summary: fileName ? `AI demo đã đọc ảnh “${fileName}” và nhận diện một vài món phổ biến trong tủ lạnh.` : 'AI demo giả lập một ảnh tủ lạnh và trả về vài món phổ biến.',
      items: [
        { name: 'Trứng gà', quantity: 6, unit: 'quả', storage: 'fridge', category: 'Sữa trứng', expiresInDays: 5, note: 'Nhận diện từ ảnh tủ lạnh' },
        { name: 'Rau cải', quantity: 1, unit: 'bó', storage: 'fridge', category: 'Rau củ', expiresInDays: 2, note: 'Nên dùng sớm' },
        { name: 'Sữa tươi', quantity: 1, unit: 'hộp', storage: 'fridge', category: 'Đồ uống', expiresInDays: 4 },
      ],
    };
  }

  if (modeId === 'receipt-scan') {
    return {
      title: 'Kết quả quét hoá đơn demo',
      summary: fileName ? `Từ file “${fileName}”, AI demo đã tách các món mới mua và gợi ý hạn dùng.` : 'AI demo đã tạo sẵn một kết quả quét hoá đơn để bạn thử UI.',
      items: [
        { name: 'Cà chua', quantity: 4, unit: 'quả', storage: 'fridge', category: 'Rau củ', expiresInDays: 3 },
        { name: 'Mì Ý', quantity: 1, unit: 'gói', storage: 'pantry', category: 'Đồ khô', expiresInDays: 120 },
        { name: 'Ức gà', quantity: 2, unit: 'miếng', storage: 'freezer', category: 'Thịt cá', expiresInDays: 14 },
      ],
    };
  }

  const preferredCuisine = prompt.trim() || 'bữa cơm gia đình';
  return {
    title: 'Gợi ý món AI demo',
    summary: `Dựa trên prompt “${preferredCuisine}” và kho hiện có, AI demo đang ưu tiên những món dễ nấu nhất.`,
    suggestions: [
      `Trứng sốt cà chua kiểu ${preferredCuisine}`,
      inventoryNames.includes('Ức gà') ? 'Gà xào nấm cho bữa tối' : 'Canh cà chua trứng đơn giản',
      'Salad lạnh tận dụng đồ sắp hết hạn',
    ],
  };
};

export default function AiPage() {
  const { online, items, addItem } = usePantry();
  const [selectedModeId, setSelectedModeId] = useState<ModeId>('fridge-scan');
  const [fileName, setFileName] = useState('');
  const [showPayload, setShowPayload] = useState(true);
  const [prompt, setPrompt] = useState('Món Việt Nam cho bữa tối nhanh gọn');
  const [result, setResult] = useState<DemoResult | null>(null);
  const [message, setMessage] = useState('');
  const [copyLabel, setCopyLabel] = useState('Sao chép payload');
  const [isGenerating, setIsGenerating] = useState(false);

  const selectedMode = useMemo(() => modes.find((mode) => mode.id === selectedModeId) ?? modes[0], [selectedModeId]);
  const payload = useMemo(() => {
    if (selectedModeId === 'recipe-ai') {
      return {
        mode: 'recipe-ai',
        inventory: items.slice(0, 6).map((item) => item.name),
        prompt,
        responseFormat: { suggestions: ['Tên món 1', 'Tên món 2', 'Tên món 3'] },
      };
    }
    return {
      mode: selectedModeId,
      image: fileName || 'base64-image',
      responseFormat: { items: [{ name: 'Cà chua', quantity: 4, unit: 'quả', storage: 'fridge', expiresInDays: 3 }] },
    };
  }, [fileName, items, prompt, selectedModeId]);

  return (
    <div className='space-y-5'>
      <PageHeader
        eyebrow='AI online-only'
        title='Khu online riêng, có demo kết quả và nút áp dụng'
        description='Mình giữ toàn bộ phần AI ở một trang riêng. Tại đây bạn có thể chọn mode, upload thử file, xem payload mẫu, chạy demo phản hồi và đẩy kết quả về kho offline.'
      />

      <section className='card-surface p-5'>
        <div className='flex flex-wrap items-start justify-between gap-4'>
          <div className='max-w-xl'>
            <div className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium ${online ? 'bg-sky-50 text-sky-700' : 'bg-amber-50 text-amber-700'}`}>
              {online ? <Cloud size={14} /> : <CloudOff size={14} />}
              {online ? 'Có thể chạy AI demo ngay bây giờ' : 'Đang offline - AI tạm khóa'}
            </div>
            <h2 className='mt-4 text-xl font-semibold text-slate-900'>Chỉ AI mới cần mạng</h2>
            <p className='mt-2 text-sm leading-6 text-slate-500'>Frontend chỉ gửi đúng dữ liệu cần thiết cho AI như ảnh hoặc danh sách nguyên liệu hiện có. Sau khi có kết quả, bạn có thể nhập ngược lại vào kho local.</p>
          </div>

          <div className='rounded-[24px] border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600'>
            <p className='font-semibold text-slate-900'>Đề xuất endpoint</p>
            <ul className='mt-3 space-y-2'>
              <li>• POST /api/ai/scan-fridge</li>
              <li>• POST /api/ai/scan-receipt</li>
              <li>• POST /api/ai/suggest-recipes</li>
            </ul>
          </div>
        </div>
      </section>

      <section className='grid gap-3'>
        {modes.map((mode) => {
          const Icon = mode.icon;
          const active = selectedMode.id === mode.id;
          return (
            <button
              key={mode.id}
              type='button'
              onClick={() => {
                setSelectedModeId(mode.id);
                setResult(null);
                setMessage('');
              }}
              className={`card-surface flex items-start gap-3 p-4 text-left transition ${active ? 'ring-2 ring-emerald-200' : 'hover:-translate-y-0.5'}`}
            >
              <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}><Icon size={20} /></div>
              <div>
                <p className='text-base font-semibold text-slate-900'>{mode.title}</p>
                <p className='mt-1 text-sm leading-6 text-slate-500'>{mode.description}</p>
              </div>
            </button>
          );
        })}
      </section>

      <section className='card-surface p-5'>
        <div className='grid gap-4 sm:grid-cols-[1.1fr_0.9fr]'>
          <div>
            <p className='text-sm font-semibold text-slate-900'>Khung thao tác AI</p>
            <p className='mt-2 text-sm leading-6 text-slate-500'>Đây là UI có hành vi sẵn để bạn nối backend sau. Các nút hiện đã có logic demo rõ ràng thay vì chỉ là placeholder.</p>

            {selectedModeId === 'recipe-ai' ? (
              <div className='mt-4'>
                <label className='mb-2 block text-sm font-medium text-slate-700'>Prompt / nhu cầu món ăn</label>
                <textarea rows={4} value={prompt} onChange={(event) => setPrompt(event.target.value)} className='soft-input resize-none' placeholder='Ví dụ: Gợi ý 3 món Việt Nam ít dầu mỡ cho bữa tối' />
              </div>
            ) : (
              <label className={`mt-4 flex min-h-44 cursor-pointer flex-col items-center justify-center rounded-[28px] border border-dashed p-6 text-center transition ${online ? 'border-emerald-200 bg-emerald-50/70 hover:bg-emerald-50' : 'border-slate-200 bg-slate-50 text-slate-400'}`}>
                <input type='file' className='hidden' disabled={!online} accept='image/*,application/pdf' onChange={(event: ChangeEvent<HTMLInputElement>) => setFileName(event.target.files?.[0]?.name ?? '')} />
                <Bot size={28} className='mb-3' />
                <p className='text-sm font-semibold'>{online ? 'Chọn ảnh hoặc file để demo AI' : 'Bật mạng để chọn file'}</p>
                <p className='mt-2 text-sm text-slate-500'>{fileName ? `Đã chọn: ${fileName}` : 'Kéo thả hoặc bấm để tải file lên'}</p>
              </label>
            )}

            <div className='mt-4 flex flex-wrap gap-2'>
              <button
                type='button'
                disabled={!online || isGenerating}
                onClick={() => {
                  setIsGenerating(true);
                  window.setTimeout(() => {
                    const nextResult = buildDemoResult(selectedModeId, fileName, prompt, items.map((item) => item.name));
                    setResult(nextResult);
                    setMessage('Đã tạo phản hồi AI demo.');
                    setIsGenerating(false);
                  }, 550);
                }}
                className='primary-button disabled:cursor-not-allowed disabled:opacity-50'
              >
                <Sparkles size={16} /> {isGenerating ? 'Đang tạo demo...' : 'Chạy AI demo'}
              </button>
              <button type='button' onClick={() => setShowPayload((value) => !value)} className='secondary-button'>{showPayload ? 'Ẩn payload' : 'Xem payload'}</button>
              <button
                type='button'
                className='secondary-button'
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(JSON.stringify(payload, null, 2));
                    setCopyLabel('Đã sao chép');
                    window.setTimeout(() => setCopyLabel('Sao chép payload'), 1400);
                  } catch {
                    setCopyLabel('Không copy được');
                    window.setTimeout(() => setCopyLabel('Sao chép payload'), 1400);
                  }
                }}
              >
                <Copy size={15} /> {copyLabel}
              </button>
            </div>

            {result ? (
              <div className='mt-5 rounded-[28px] border border-emerald-200 bg-emerald-50/70 p-4'>
                <p className='text-sm font-semibold text-slate-900'>{result.title}</p>
                <p className='mt-2 text-sm leading-6 text-slate-600'>{result.summary}</p>
                {result.items?.length ? (
                  <div className='mt-4 space-y-2'>
                    {result.items.map((item) => (
                      <div key={`${result.title}-${item.name}`} className='rounded-2xl bg-white px-4 py-3 text-sm text-slate-600'><span className='font-semibold text-slate-900'>{item.name}</span> • {item.quantity} {item.unit} • {item.storage}</div>
                    ))}
                  </div>
                ) : null}
                {result.suggestions?.length ? (
                  <div className='mt-4 space-y-2'>
                    {result.suggestions.map((suggestion) => (
                      <div key={suggestion} className='rounded-2xl bg-white px-4 py-3 text-sm text-slate-600'>{suggestion}</div>
                    ))}
                  </div>
                ) : null}
                {result.items?.length ? (
                  <button
                    type='button'
                    className='primary-button mt-4'
                    onClick={() => {
                      result.items?.forEach((item) => {
                        addItem({
                          name: item.name,
                          category: item.category,
                          quantity: item.quantity,
                          unit: item.unit,
                          storage: item.storage,
                          expiresAt: createDateFromToday(item.expiresInDays),
                          note: item.note ?? 'Nhập từ AI demo',
                        });
                      });
                      setMessage(`Đã nhập ${result.items?.length ?? 0} món vào kho offline.`);
                    }}
                  >
                    Đưa kết quả vào kho offline
                  </button>
                ) : null}
              </div>
            ) : null}

            {message ? <p className='mt-3 text-sm font-medium text-emerald-700'>{message}</p> : null}
          </div>

          <div>
            <div className='rounded-[28px] border border-slate-200 bg-slate-50 p-4'>
              <div className='flex items-center justify-between gap-3'>
                <p className='text-sm font-semibold text-slate-900'>Payload mẫu</p>
                <span className='rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-slate-500'>{selectedMode.title}</span>
              </div>
              {showPayload ? (
                <pre className='mt-4 overflow-x-auto rounded-[24px] bg-slate-900 p-4 text-xs leading-6 text-slate-100'>
{JSON.stringify(payload, null, 2)}
                </pre>
              ) : (
                <div className='mt-4 rounded-[24px] bg-white p-4 text-sm text-slate-500'>Payload đang được ẩn. Bấm “Xem payload” để kiểm tra dữ liệu mẫu trước khi nối API thật.</div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
