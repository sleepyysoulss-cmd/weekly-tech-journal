'use client';

interface CategoryChipsProps {
  categories: string[];
  active: string | null;
  onChange: (category: string | null) => void;
}

export function CategoryChips({ categories, active, onChange }: CategoryChipsProps) {
  const chip = (selected: boolean) =>
    `shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900 ${
      selected ? 'bg-stone-900 text-white' : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
    }`;

  return (
    <div className="no-scrollbar -mx-0 flex gap-2 overflow-x-auto px-3 py-1 sm:px-0" role="group" aria-label="Filter by topic">
      <button type="button" aria-pressed={active === null} onClick={() => onChange(null)} className={chip(active === null)}>
        All
      </button>
      {categories.map((c) => (
        <button key={c} type="button" aria-pressed={active === c} onClick={() => onChange(active === c ? null : c)} className={chip(active === c)}>
          {c}
        </button>
      ))}
    </div>
  );
}
