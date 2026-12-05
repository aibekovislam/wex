'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { ChevronsLeft, House, Menu, UserRound, X } from 'lucide-react';
import Link from 'next/link';
import { useRef, useState } from 'react';
import { Brand } from '@/components/brand';
import { LogoutButton } from '@/components/logout-button';
import { WorkspaceSidebar, type SidebarDialog } from './workspace-sidebar';
import { sectionHref } from './workspace-sections';

type WorkspaceProps = { email: string; sectionId: string; title: string };

export function WorkspaceView({ email, sectionId, title }: WorkspaceProps) {
  const [collapsed, setCollapsed] = useState(false);
  const reduceMotion = useReducedMotion();
  const toggleLabel = collapsed ? 'Развернуть панель' : 'Свернуть панель';
  const [dialog, setDialog] = useState<SidebarDialog>('Аккаунт');
  const infoDialog = useRef<HTMLDialogElement>(null);
  const mobileMenu = useRef<HTMLDialogElement>(null);

  function openDialog(next: SidebarDialog) {
    mobileMenu.current?.close();
    setDialog(next);
    if (!infoDialog.current?.open) infoDialog.current?.showModal();
  }

  return (
    <motion.div
      className="workspace"
      data-collapsed={collapsed}
      initial={false}
      animate={{ '--rail-fold': collapsed ? 1 : 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.26, ease: [0.4, 0, 0.2, 1] }}
    >
      <aside className="sidebar" id="sidebar" aria-label="Боковая панель">
        <div className="sidebar-header">
          <Link href="/" className="sidebar-logo" aria-label="wex — на главную">
            <span className="rail-wordmark" aria-hidden={collapsed}>
              <Brand />
            </span>
            <span className="rail-mark" aria-hidden={!collapsed}>
              <Brand compact />
            </span>
          </Link>
        </div>
        <WorkspaceSidebar
          email={email}
          sectionId={sectionId}
          onDialog={openDialog}
          onExpand={() => setCollapsed(false)}
        />
      </aside>
      <div className="page-frame">
        <header className="navbar">
          <button
            type="button"
            className="icon-button rail-toggle"
            aria-controls="sidebar"
            aria-expanded={!collapsed}
            aria-label={toggleLabel}
            title={toggleLabel}
            onClick={() => setCollapsed((current) => !current)}
          >
            <ChevronsLeft aria-hidden="true" />
          </button>
          <Brand className="mobile-brand" />
          <h1>{title}</h1>
        </header>
        <main className="page-content" aria-label="Содержимое страницы" />
      </div>
      <nav className="bottom-nav" aria-label="Мобильная навигация">
        <Link href="/" aria-current={sectionId === 'home' ? 'page' : undefined}>
          <House />
          <span>Главная</span>
        </Link>
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={() => mobileMenu.current?.showModal()}
        >
          <Menu />
          <span>Меню</span>
        </button>
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={() => openDialog('Аккаунт')}
        >
          <UserRound />
          <span>Аккаунт</span>
        </button>
      </nav>
      <dialog ref={mobileMenu} className="mobile-menu" aria-label="Меню">
        <div className="dialog-header">
          <Link
            href="/"
            className="sidebar-logo"
            aria-label="wex — на главную"
            onClick={() => mobileMenu.current?.close()}
          >
            <Brand />
          </Link>
          <button
            type="button"
            className="icon-button"
            aria-label="Закрыть"
            onClick={() => mobileMenu.current?.close()}
          >
            <X />
          </button>
        </div>
        <WorkspaceSidebar
          email={email}
          sectionId={sectionId}
          onDialog={openDialog}
          onNavigate={() => mobileMenu.current?.close()}
        />
      </dialog>
      <dialog
        ref={infoDialog}
        className="account-dialog"
        aria-labelledby="info-heading"
      >
        <div className="dialog-header">
          <h2 id="info-heading">{dialog}</h2>
          <button
            type="button"
            className="icon-button"
            aria-label="Закрыть"
            onClick={() => infoDialog.current?.close()}
          >
            <X />
          </button>
        </div>
        {dialog === 'Аккаунт' && (
          <>
            <p className="account-email">{email}</p>
            <LogoutButton />
          </>
        )}
        {dialog === 'Уведомления' && (
          <p className="account-email">Уведомлений пока нет.</p>
        )}
        {dialog === 'Ещё' && (
          <button
            type="button"
            className="rail-item"
            onClick={() => openDialog('Аккаунт')}
          >
            <UserRound />
            Аккаунт
          </button>
        )}
        {dialog === 'Действия' && (
          <>
            <Link
              className="rail-item"
              href={sectionHref('templates')}
              onClick={() => infoDialog.current?.close()}
            >
              Открыть шаблоны
            </Link>
            <Link
              className="rail-item"
              href={sectionHref('files')}
              onClick={() => infoDialog.current?.close()}
            >
              Открыть файлы
            </Link>
          </>
        )}
      </dialog>
    </motion.div>
  );
}
