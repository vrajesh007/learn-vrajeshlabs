import { useId } from 'react';

interface StudioFilmProps {
  title: string;
  mediaPath: string;
  duration: string;
}

export function StudioFilm({ title, mediaPath, duration }: StudioFilmProps) {
  const titleId = useId();
  return (
    <details className="studio-film" onToggle={event => {
      if (!event.currentTarget.open) event.currentTarget.querySelector('video')?.pause();
    }}>
      <summary>
        <span id={titleId}>{title}</span>
        <small>Opening film · {duration}</small>
      </summary>
      <video controls playsInline preload="none" width="1920" height="1080"
        aria-labelledby={titleId} poster={mediaPath + '-poster.png'}>
        <source src={mediaPath + '.mp4'} type="video/mp4" />
        <a href={mediaPath + '.mp4'}>Open the MP4</a>
      </video>
    </details>
  );
}
