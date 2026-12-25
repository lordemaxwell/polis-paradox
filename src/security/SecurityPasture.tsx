import { useEffect } from 'react';
import { LayoutGrid } from 'lucide-react';
import { pauseMusic } from '../core/sound';
import pasturePage from '../../security/pasture.html?raw';

interface SecurityPastureProps {
  muted: boolean;
  onBackToHub: () => void;
}

export function SecurityPasture({ muted, onBackToHub }: SecurityPastureProps) {
  // Hash navigation can enter the pasture while another episode is playing.
  useEffect(() => { pauseMusic(); }, []);
  return (
    <main className="security-pasture">
      <iframe
        title="圈里安全吗？ · 平安无事"
        srcDoc={pasturePage}
        allowFullScreen
        onLoad={({ currentTarget }) => {
          if (muted) currentTarget.contentDocument?.getElementById('sound')?.click();
        }}
      />
      <footer>
        <button type="button" onClick={onBackToHub}>
          <LayoutGrid size={16} aria-hidden="true" /> 返回政策悖论合集
        </button>
      </footer>
    </main>
  );
}
