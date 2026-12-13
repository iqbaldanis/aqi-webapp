import { CATEGORIES } from '../lib/aqi'
import type { Category } from '../types/api'

interface CategoryBadgeProps {
  category: Category
  size?: 'sm' | 'md'
}

export function CategoryBadge({ category, size = 'md' }: CategoryBadgeProps) {
  const { label, shortLabel, color, textColor } = CATEGORIES[category]
  const sizing = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-sm'
  return (
    <span className={`inline-block rounded-full font-semibold whitespace-nowrap ${sizing}`}
      title={label} style={{ backgroundColor: color, color: textColor }}>
      {size === 'sm' ? shortLabel : label}
    </span>
  )
}
