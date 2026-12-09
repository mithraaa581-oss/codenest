// VideoPlayer: a YouTube video that only loads when you press play.
//
// Why not put the YouTube <iframe> on the page straight away? Each one downloads about
// 1 MB of YouTube code, even if nobody presses play. A page with ten videos would be slow.
// So we first show just the thumbnail picture (a few KB). Pressing it swaps in the real player.
//
// The player comes from youtube-nocookie.com, YouTube's privacy-enhanced mode:
// it does not store cookies about the learner until they actually play the video.
import { useState } from 'react';
import { Play } from 'lucide-react';

import './VideoPlayer.css';

export default function VideoPlayer({ video }) {
  const [playing, setPlaying] = useState(false);
  const label = `${video.title}, by ${video.channel}`;

  if (playing) {
    return (
      <div className="video-player">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0`}
          title={label}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      </div>
    );
  }

  return (
    <button type="button" className="video-player video-player--poster" onClick={() => setPlaying(true)} aria-label={`Play video: ${label}`}>
      {/* hqdefault.jpg is the thumbnail YouTube makes for every video. */}
      <img src={`https://i.ytimg.com/vi/${video.id}/hqdefault.jpg`} alt="" loading="lazy" />
      <span className="video-player__play" aria-hidden>
        <Play size={26} fill="currentColor" />
      </span>
      <span className="video-player__length">{video.length}</span>
    </button>
  );
}
