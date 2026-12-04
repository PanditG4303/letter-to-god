import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Camera, ImagePlus, Pause, Play } from 'lucide-react';
import { Flower, Heart, Tape } from './Doodles.jsx';

export function ScrapbookPhoto({
  photo,
  className = '',
  priority = false,
  tapeColor,
  caption,
}) {
  const reduceMotion = useReducedMotion();
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [videoPlaying, setVideoPlaying] = useState(false);
  // null means "follow the automatic behaviour"; true/false is a manual choice.
  const [motionChoice, setMotionChoice] = useState(null);
  const videoRef = useRef(null);
  const isVideo = photo?.type === 'video';

  useEffect(() => {
    if (!isVideo) return undefined;
    const video = videoRef.current;
    if (!video) return undefined;

    const shouldPlay = motionChoice === null ? !reduceMotion : motionChoice;
    if (!shouldPlay) {
      video.pause();
      return undefined;
    }

    let visible = false;
    const syncPlayback = () => {
      const canPlay = visible && document.visibilityState !== 'hidden';
      if (canPlay) {
        const attempt = video.play();
        attempt?.catch?.(() => {
          // Autoplay may be refused; the visible control can start it.
        });
      } else {
        video.pause();
      }
    };

    const observer =
      typeof IntersectionObserver === 'function'
        ? new IntersectionObserver(
            (entries) => {
              visible = entries.some((entry) => entry.isIntersecting);
              syncPlayback();
            },
            { threshold: 0.25 }
          )
        : null;

    if (observer) {
      observer.observe(video);
    } else {
      visible = true;
      syncPlayback();
    }
    document.addEventListener('visibilitychange', syncPlayback);

    return () => {
      observer?.disconnect();
      document.removeEventListener('visibilitychange', syncPlayback);
      video.pause();
    };
  }, [isVideo, motionChoice, reduceMotion]);

  if (!photo) return null;

  const figureClass = [
    'scrapbook-photo',
    isVideo ? 'scrapbook-photo--video' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <figure
      className={figureClass}
      style={{
        '--photo-tilt': `${photo.tilt || -3}deg`,
        ...(photo.aspect ? { '--photo-aspect': photo.aspect } : null),
      }}
    >
      <span className="scrapbook-photo__tape scrapbook-photo__tape--one">
        <Tape color={tapeColor || photo.tape || 'lavender'} />
      </span>
      <span className="scrapbook-photo__tape scrapbook-photo__tape--two">
        <Tape color={photo.tape === 'pink' ? 'lavender' : 'pink'} />
      </span>
      <div className={`scrapbook-photo__frame${loaded ? ' is-loaded' : ''}`}>
        {!failed ? (
          isVideo ? (
            <video
              ref={videoRef}
              src={photo.src}
              poster={photo.poster}
              aria-label={photo.alt}
              muted
              loop
              playsInline
              preload="metadata"
              disablePictureInPicture
              onLoadedMetadata={() => setLoaded(true)}
              onError={() => setFailed(true)}
              onPlay={() => setVideoPlaying(true)}
              onPause={() => setVideoPlaying(false)}
              onContextMenu={(event) => event.preventDefault()}
            />
          ) : (
            <img
              src={photo.src}
              alt={photo.alt}
              draggable={false}
              loading={priority ? 'eager' : 'lazy'}
              onLoad={() => setLoaded(true)}
              onError={() => setFailed(true)}
              onContextMenu={(event) => event.preventDefault()}
            />
          )
        ) : (
          <div className="photo-fallback" role="img" aria-label={photo.alt}>
            <div className="photo-fallback__flowers">
              <Flower size={44} color="#dcc2f3" />
              <Heart size={25} color="#f2a9c7" />
              <Flower size={34} color="#f7d6e5" />
            </div>
            <ImagePlus size={28} strokeWidth={1.6} />
            <strong>a little photo goes here</strong>
            <span>replace the file in public/assets/images</span>
          </div>
        )}
        {!loaded && !failed && (
          <div className="photo-loading" aria-hidden="true">
            <Camera size={24} strokeWidth={1.4} />
          </div>
        )}
        {isVideo && loaded && !failed ? (
          <button
            type="button"
            className="photo-video-toggle"
            onClick={() => setMotionChoice(!videoPlaying)}
            aria-label={videoPlaying ? 'Pause this video' : 'Play this video'}
            title={videoPlaying ? 'Pause this video' : 'Play this video'}
          >
            {videoPlaying ? (
              <Pause size={14} fill="currentColor" aria-hidden="true" />
            ) : (
              <Play size={14} fill="currentColor" aria-hidden="true" />
            )}
          </button>
        ) : null}
      </div>
      <figcaption className="scrapbook-photo__caption">
        {caption || photo.caption}
      </figcaption>
      {photo.note && failed ? (
        <span className="scrapbook-photo__note">{photo.note}</span>
      ) : null}
    </figure>
  );
}
