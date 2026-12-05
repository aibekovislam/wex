import type { Metadata } from 'next';
import { requireUser } from '@/lib/session';
import { WorkspaceView } from './workspace-view';
import { sectionFor } from './workspace-sections';

type WorkspacePageProps = {
  searchParams: Promise<{ section?: string | string[] }>;
};

export async function generateMetadata({
  searchParams,
}: WorkspacePageProps): Promise<Metadata> {
  return { title: sectionFor((await searchParams).section).label };
}

export default async function HomePage({ searchParams }: WorkspacePageProps) {
  const user = await requireUser();
  const section = sectionFor((await searchParams).section);
  return (
    <WorkspaceView
      email={user.email}
      sectionId={section.id}
      title={section.label}
    />
  );
}
