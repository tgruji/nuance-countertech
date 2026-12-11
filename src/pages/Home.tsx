import { useApp } from '../store/AppContext';
import { PostCard } from '../components/PostCard';
import { ProfileSidebar, SuggestionsSidebar } from '../components/Sidebars';

export function Home() {
  const app = useApp();

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-[225px_1fr] lg:grid-cols-[225px_1fr_300px]">
      <aside className="max-md:hidden">
        <ProfileSidebar />
      </aside>
      <main className="min-w-0 space-y-2">
        {app.posts.map((p) => (
          <PostCard key={p.id} post={p} />
        ))}
      </main>
      <aside className="max-lg:hidden">
        <SuggestionsSidebar />
      </aside>
    </div>
  );
}
