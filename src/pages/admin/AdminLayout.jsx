import { Outlet } from 'react-router-dom';
import SideNav from '../../components/layout/SideNav';
import { useDocumentTitle } from '../../lib/hooks';

export default function AdminLayout() {
  useDocumentTitle('Admin');
  return (
    <div className="container-x py-10">
      <div className="mb-8"><p className="eyebrow">Administration</p><h1 className="text-3xl font-semibold">Control room</h1></div>
      <div className="flex flex-col gap-8 lg:flex-row">
        <SideNav title="Admin" items={[['/admin', 'Overview', true], ['/admin/users', 'Users'], ['/admin/articles', 'Articles'], ['/admin/categories', 'Categories'], ['/admin/comments', 'Comments'], ['/admin/messages', 'Messages']]} />
        <div className="min-w-0 flex-1"><Outlet /></div>
      </div>
    </div>
  );
}
