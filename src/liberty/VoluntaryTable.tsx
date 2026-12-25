import { useEffect, useRef, useState } from 'react';
import tablePage from '../../liberty-table/table.html?raw';

const hosted = location.pathname === '/collection' && location.protocol !== 'file:';

function initialSource() {
  if (!hosted) return undefined;
  const query = new URLSearchParams(location.search);
  return '/?' + query.toString();
}

interface VoluntaryTableProps {
  active: boolean;
  muted: boolean;
  onWakeAudio?: () => void;
}

export function VoluntaryTable({ active, muted, onWakeAudio }: VoluntaryTableProps) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [src] = useState(initialSource);
  const loadedRef = useRef(false);

  function syncAudio() {
    frame.current?.contentWindow?.postMessage({ type: 'collection-mute', value: muted }, '*');
  }

  function notifyEnter() {
    if (!active || !loadedRef.current) return;
    frame.current?.contentWindow?.postMessage({ type: 'collection-enter' }, '*');
  }

  useEffect(syncAudio, [muted]);

  useEffect(() => {
    if (active) {
      notifyEnter();
    }
  }, [active]);

  useEffect(() => {
    function onMessage(event: MessageEvent) {
      if (event.source !== frame.current?.contentWindow) return;
      if (event.data?.type === 'table-audio-wake') {
        onWakeAudio?.();
        return;
      }
      if (!hosted || event.origin !== location.origin) return;
      if (event.data?.type !== 'table-route' || typeof event.data.query !== 'string') return;
      const query = new URLSearchParams(event.data.query);
      const search = ['screen', 'room', 'class'].find((k) => /^\d{5,6}$/.test(query.get(k) || ''));
      const suffix = search ? '?' + search + '=' + query.get(search) : '';
      history.replaceState(null, '', '/collection' + suffix + '#liberty');
    }
    window.addEventListener('message', onMessage);
    return () => {
      window.removeEventListener('message', onMessage);
    };
  }, [onWakeAudio]);

  return (
    <iframe
      ref={frame}
      className={active ? 'voluntary-table voluntary-table--active' : 'voluntary-table voluntary-table--preload'}
      title="全凭自愿 · 牌桌与课堂大屏"
      src={src}
      srcDoc={src ? undefined : tablePage}
      tabIndex={active ? 0 : -1}
      aria-hidden={!active}
      onLoad={() => {
        loadedRef.current = true;
        syncAudio();
        notifyEnter();
      }}
      allowFullScreen
      allow="clipboard-write"
    />
  );
}
