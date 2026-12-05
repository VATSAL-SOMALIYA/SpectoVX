import { useEffect, useState } from 'react';

export function useDeviceContext() {
  const getDevice = (width) => {
    if (width < 768) return 'mobile';
    if (width < 1180) return 'tablet';
    return 'desktop';
  };

  const [state, setState] = useState(() => {
    const width = typeof window !== 'undefined' ? window.innerWidth : 1440;
    return { viewportWidth: width, device: getDevice(width) };
  });

  useEffect(() => {
    const onResize = () => {
      const width = window.innerWidth;
      setState({ viewportWidth: width, device: getDevice(width) });
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return state;
}
