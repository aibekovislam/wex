'use client';

import {
  Bell,
  CircleCheck,
  CircleEllipsis,
  Ellipsis,
  Plus,
  Search,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { sectionGroups, sectionHref } from './workspace-sections';

export type SidebarDialog = 'Аккаунт' | 'Уведомления' | 'Ещё' | 'Действия';

type SidebarProps = {
  email: string;
  sectionId: string;
  onDialog: (dialog: SidebarDialog) => void;
  onNavigate?: () => void;
  onExpand?: () => void;
};

export function WorkspaceSidebar({
  email,
  sectionId,
  onDialog,
  onNavigate,
  onExpand,
}: SidebarProps) {
  const [query, setQuery] = useState('');
  const router = useRouter();
  const filter = query.trim().toLocaleLowerCase('ru');
  const groups = sectionGroups.map((group) =>
    group.filter(({ label }) => label.toLocaleLowerCase('ru').includes(filter)),
  );
  const firstResult = groups.flat()[0];

  function navigate() {
    setQuery('');
    onNavigate?.();
  }

  return (
    <>
      <div className="sidebar-tools">
        <form
          role="search"
          className="rail-search"
          onSubmit={(event) => {
            event.preventDefault();
            if (filter && firstResult) {
              router.push(sectionHref(firstResult.id));
              navigate();
            }
          }}
        >
          <Search aria-hidden="true" />
          <input
            type="search"
            value={query}
            onFocus={onExpand}
            onChange={(event) => setQuery(event.target.value)}
            aria-label="Поиск по разделам"
            placeholder="Поиск"
            title="Поиск по разделам"
          />
        </form>
        <div
          className="quick-actions"
          role="group"
          aria-label="Быстрые действия"
        >
          <button
            type="button"
            className="tool-action new-note"
            aria-disabled="true"
            title="Создание заметок пока недоступно"
            aria-label="Создать заметку"
          >
            <Plus className="action-symbol" aria-hidden="true" />
            <span className="action-label">Заметка</span>
          </button>
          <button
            type="button"
            className="tool-action tools-more"
            title="Дополнительные действия"
            aria-label="Дополнительные действия"
            aria-disabled="true"
          >
            <Ellipsis size={18} aria-hidden="true" />
          </button>
        </div>
      </div>
      <nav className="sidebar-sections" aria-label="Основная навигация">
        {groups.map(
          (group) =>
            group.length > 0 && (
              <div className="rail-group" key={group[0].id}>
                {group.map(({ id, label, icon: Icon }) => (
                  <Link
                    key={id}
                    href={sectionHref(id)}
                    onClick={navigate}
                    className="rail-item"
                    aria-label={label}
                    title={label}
                    aria-current={sectionId === id ? 'page' : undefined}
                  >
                    <Icon aria-hidden="true" />
                    <span>{label}</span>
                  </Link>
                ))}
              </div>
            ),
        )}
        {filter && !firstResult && (
          <p role="status" className="rail-no-results">
            Разделы не найдены
          </p>
        )}
        {!filter && (
          <>
            <div className="rail-group">
              <button
                type="button"
                className="rail-item"
                disabled
                title="Рабочая область для одного владельца"
                aria-label="Пригласить"
              >
                <Plus />
                <span>Пригласить</span>
              </button>
            </div>
            <div className="rail-group">
              <button
                type="button"
                className="rail-item"
                title="Ещё"
                aria-label="Ещё"
                aria-haspopup="dialog"
                onClick={() => onDialog('Ещё')}
              >
                <CircleEllipsis />
                <span>Ещё</span>
              </button>
            </div>
          </>
        )}
      </nav>
      <div className="sidebar-footer">
        <button
          type="button"
          className="rail-account"
          title={email}
          aria-label="Аккаунт"
          aria-haspopup="dialog"
          onClick={() => onDialog('Аккаунт')}
        >
          <span className="account-avatar" aria-hidden="true">
            {email.slice(0, 1).toLocaleUpperCase()}
          </span>
          <span className="account-name">{email.split('@')[0]}</span>
        </button>
        <button
          type="button"
          className="icon-button notification-button"
          title="Уведомления"
          aria-label="Уведомления"
          aria-haspopup="dialog"
          onClick={() => onDialog('Уведомления')}
        >
          <Bell />
        </button>
      </div>
    </>
  );
}
