import Sidebar from './Sidebar';
import TopBar from './TopBar';

export default function Layout({ children, title }) {
  return (
    <div className="page-layout">
      <Sidebar />
      <div className="main-content">
        <TopBar title={title} />
        <div className="page-body animate-fade-in">
          {children}
        </div>
      </div>
    </div>
  );
}
