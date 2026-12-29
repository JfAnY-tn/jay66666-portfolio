import { useRef, useState } from 'react';
import { useAudio } from '../../context/AudioContext';
import peak from '../../motion/generated/peak.webp';
import { filmPath } from '../../../media/film';
import './MotionFilm.css';

export default function MotionFilm() {
  const dialog = useRef(null);
  const video = useRef(null);
  const restoreMusic = useRef(false);
  const music = useAudio();
  const [failed, setFailed] = useState(false);

  function play() {
    if (!dialog.current.open) {
      restoreMusic.current = music.isPlaying;
      music.pause();
      dialog.current.classList.toggle('mk-keep-gutter', window.innerWidth > document.documentElement.clientWidth);
      dialog.current.showModal();
    }
    setFailed(false);
    const player = video.current;
    player.src = filmPath;
    player.play().catch(error => {
      if (error.name !== 'AbortError' && error.name !== 'NotAllowedError' && dialog.current?.open) {
        setFailed(true);
      }
    });
  }

  function close() {
    const player = video.current;
    player.pause();
    player.removeAttribute('src');
    player.load();
    if (restoreMusic.current) music.resume();
    restoreMusic.current = false;
  }

  return (
    <>
      <button type="button" className="mk-film" onClick={play} aria-haspopup="dialog"
        aria-label="观看帧集 MotionKit 宣传片，45 秒">
        <img loading="lazy" src={peak} alt="" />
        <svg className="mk-film-line" viewBox="0 0 600 54" fill="none" aria-hidden="true">
          <path d="M0 51C153 -30 230 50 338 27S456 5 508 17S557 12 600 10" stroke="currentColor" strokeWidth="1.4"/>
          <path d="m445 2 6 6-6 6-6-6z M508 11l6 6-6 6-6-6z" fill="currentColor"/>
        </svg>
        <span className="mk-film-label">帧集　/　MotionKit</span>
        <strong>让每一帧，都更有表现力。</strong>
        <span className="mk-film-play">
          <svg viewBox="0 0 36 36" width="36" height="36" aria-hidden="true">
            <circle cx="18" cy="18" r="18" fill="currentColor"/>
            <path d="M14 11.5 25 18l-11 6.5z" fill="#171717"/>
          </svg>
          观看宣传片 <span>00:45</span>
        </span>
      </button>
      <dialog ref={dialog} className="mk-film-viewer" aria-label="帧集 MotionKit 宣传片"
        onClose={close} onClick={e => { if (e.target === dialog.current) dialog.current.close(); }}>
        <div>
          <div className="mk-film-bar">帧集 MotionKit
            <button type="button" aria-label="关闭宣传片" onClick={() => dialog.current.close()}>×</button>
          </div>
          <video ref={video} controls playsInline preload="none" poster={peak} aria-label="帧集宣传片"
            onError={() => { if (dialog.current?.open) setFailed(true); }} />
          {failed && <div className="mk-film-error" role="alert">
            <p>宣传片暂时无法播放，请检查网络连接。</p>
            <button type="button" onClick={play}>重新播放</button>
          </div>}
        </div>
      </dialog>
    </>
  );
}
