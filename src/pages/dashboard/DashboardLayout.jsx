import { Outlet } from 'react-router-dom';
import SideNav from '../../components/layout/SideNav';
import { useAuth } from '../../context/AuthContext';
import { Avatar } from '../../components/ui';
import { useDocumentTitle } from '../../lib/hooks';

export default function DashboardLayout() {
  const { user } = useAuth();
  useDocumentTitle('Dashboard');
  return (
    <div className="container-x py-10">
      <div className="mb-8 flex items-center gap-4">
        <Avatar user={user} size={52} />
        <div><p className="eyebrow">Your dashboard</p><h1 className="text-3xl font-semibold">Hello, {user.name.split(' ')[0]}</h1></div>
      </div>
      <div className="flex flex-col gap-8 lg:flex-row">
        <SideNav title="Dashboard" items={[['/dashboard', 'My articles', true], ['/dashboard/new', 'New article'], ['/dashboard/bookmarks', 'Bookmarks'], ['/dashboard/profile', 'Profile']]} />
        <div className="min-w-0 flex-1"><Outlet /></div>
      </div>
    </div>
  );
}
