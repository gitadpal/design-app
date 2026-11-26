export type CategoryId =
  | 'tech'
  | 'coffee'
  | 'sport'
  | 'auto'
  | 'game'
  | 'life'
  | 'style';

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  color: string;
}

export const CATEGORIES: Record<CategoryId, CategoryMeta> = {
  tech:   { id: 'tech',   label: '数码', color: '#00B4D8' },
  coffee: { id: 'coffee', label: '咖啡', color: '#F59E0B' },
  sport:  { id: 'sport',  label: '运动', color: '#22C55E' },
  auto:   { id: 'auto',   label: '出行', color: '#EF4444' },
  game:   { id: 'game',   label: '游戏', color: '#A855F7' },
  life:   { id: 'life',   label: '生活', color: '#06B6D4' },
  style:  { id: 'style',  label: '潮流', color: '#EC4899' },
};
