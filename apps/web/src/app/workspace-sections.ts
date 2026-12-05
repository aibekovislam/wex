import {
  Box,
  Building2,
  CalendarDays,
  CircleCheck,
  House,
  Notebook,
  PanelsTopLeft,
  Paperclip,
  Star,
  StickyNote,
  Tag,
  UsersRound,
} from 'lucide-react';

export const sectionGroups = [
  [
    { id: 'home', label: 'Главная', icon: House },
    { id: 'shortcuts', label: 'Ярлыки', icon: Star },
    { id: 'notes', label: 'Заметки', icon: StickyNote },
    { id: 'tasks', label: 'Задачи', icon: CircleCheck },
    { id: 'files', label: 'Файлы', icon: Paperclip },
    { id: 'calendar', label: 'Календарь', icon: CalendarDays },
    { id: 'templates', label: 'Шаблоны', icon: PanelsTopLeft },
  ],
  [
    { id: 'notebooks', label: 'Блокноты', icon: Notebook },
    { id: 'tags', label: 'Метки', icon: Tag },
    { id: 'shared', label: 'Доступные мне', icon: UsersRound },
  ],
  [
    { id: 'spaces', label: 'Пространства', icon: Box },
    { id: 'directory', label: 'Справочник', icon: Building2 },
  ],
];

export function sectionFor(id?: string | string[]) {
  return (
    sectionGroups.flat().find((section) => section.id === id) ??
    sectionGroups[0][0]
  );
}

export function sectionHref(id: string) {
  return id === 'home' ? '/' : '/?section=' + encodeURIComponent(id);
}
