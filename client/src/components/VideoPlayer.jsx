// VideoPlayer: a YouTube video that only loads when you press play, and remembers how far you got.
//
// Why not put the YouTube <iframe> on the page straight away? Each one downloads about
// 1 MB of YouTube code, even if nobody presses play. A page with ten videos would be slow.
// So we first show just the thumbnail picture (a few KB). Pressing it swaps in the real player.
//
// The player comes from youtube-nocookie.com, YouTube's privacy-enhanced mode:
// it does not store cookies about the learner until they actually play the video.
//
// Remembering your place: with `enablejsapi=1` the YouTube player sends messages to our page
// (window "message" events) saying where the video is. We save that with savePosition(),
// and next time we add `start=` to the link so the video carries on where you stopped.
import { useEffect, useRef, useState } from 'react';
import { Check, Play, RotateCcw } from 'lucide-react';

import { fractionWatched, markStarted, savePosition, useWatched } from '../hooks/useWatched.js';
import './VideoPlayer.css';

const YT_ORIGIN = 'https://www.youtube-nocookie.com';
const SAVE_EVERY_MS = 5000; // saving every 5 seconds is plenty, and keeps localStorage quiet

export default function VideoPlayer({ video }) {
  const [playing, setPlaying] = useState(false);
  const [startAt, setStartAt] = useState(0);
  const iframeRef = useRef(null);
  const record = useWatched().get(video.id);
  const label = `${video.title}, by ${video.channel}`;

  // While the player is open, listen for its "where are we?" messages.
  useEffect(() => {
    if (!playing) return undefined;
    let lastSave = 0;
    let duration = 0;

    const onMessage = (event) => {
      // Only trust messages from THIS video's player (there can be many on one page).
      if (event.origin !== YT_ORIGIN || event.source !== iframeRef.current?.contentWindow) return;
      let data;
      try {
        data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
      } catch {
        return; // not a message we understand
      }
      const info = data?.info;
      if (!info) return;
      if (info.duration > 0) duration = info.duration;

      const ended = info.playerState === 0; // 0 means "the video ended"
      if (ended && duration > 0) {
        savePosition(video.id, duration, duration);
      } else if (typeof info.currentTime === 'number' && Date.now() - lastSave > SAVE_EVERY_MS) {
        lastSave = Date.now();
        savePosition(video.id, info.currentTime, duration);
      }
    };

    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [playing, video.id]);

  // Once the player has loaded, ask it to start sending us messages.
  const startListening = () => {
    iframeRef.current?.contentWindow?.postMessage(JSON.stringify({ event: 'listening', id: video.id }), YT_ORIGIN);
  };

  const play = (fromStart = false) => {
    // Carry on a few seconds before where you stopped, so you don't miss a word.
    const resume = !fromStart && record && !record.done ? Math.max(Math.floor(record.t) - 5, 0) : 0;
    setStartAt(resume);
    markStarted(video.id);
    setPlaying(true);
  };

  if (playing) {
    const params = new URLSearchParams({ autoplay: '1', rel: '0', enablejsapi: '1', origin: window.location.origin });
    if (startAt > 0) params.set('start', String(startAt));
    return (
      <div className="video-player">
        <iframe
          ref={iframeRef}
          src={`${YT_ORIGIN}/embed/${video.id}?${params}`}
          title={label}
          onLoad={startListening}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      </div>
    );
  }

  const fraction = fractionWatched(record);
  const resuming = record && !record.done && record.t > 10;

  return (
    <div className="video-player-wrap">
      <button
        type="button"
        className="video-player video-player--poster"
        onClick={() => play()}
        aria-label={`${resuming ? 'Continue' : 'Play'} video: ${label}`}
      >
        {/* hqdefault.jpg is the thumbnail YouTube makes for every video. */}
        <img src={`https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`} alt="" loading="lazy" />
        <span className="video-player__play" aria-hidden>
          <Play size={26} fill="currentColor" />
        </span>
        {record?.done && (
          <span className="video-player__watched">
            <Check size={14} aria-hidden /> Watched
          </span>
        )}
        {resuming && <span className="video-player__resume">Continue from {formatTime(record.t)}</span>}
        <span className="video-player__length">{video.length}</span>
        {fraction > 0 && (
          <span className="video-player__progress" aria-hidden>
            <span style={{ width: `${fraction * 100}%` }} />
          </span>
        )}
      </button>
      {/* A separate small button, because a button cannot sit inside another button. */}
      {resuming && (
        <button type="button" className="video-player__restart" onClick={() => play(true)} aria-label={`Start again: ${label}`} title="Start from the beginning">
          <RotateCcw size={14} aria-hidden />
        </button>
      )}
    </div>
  );
}

// 312 seconds → "5:12"; 3725 → "1:02:05" (the same style YouTube uses).
export function formatTime(seconds) {
  const s = Math.floor(seconds);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = String(s % 60).padStart(2, '0');
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`;
}
