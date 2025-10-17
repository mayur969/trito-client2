import { useVideoPlayer, VideoView } from "expo-video";
import { useEffect } from "react";

export const VideoPlayer = ({
  uri,
  name,
  isActive,
  resize = "contain",
  preload = true
}: {
  uri: string;
  name: string;
  isActive: boolean;
  resize?: "contain" | "cover" | "fill";
  preload?: boolean;
}) => {
  const player = useVideoPlayer({
    uri,
    useCaching: preload,
  });

  useEffect(() => {
    if (isActive) {
      player.play();
    } else {
      player.pause();
    }
  }, [isActive]);

  return <VideoView player={player} contentFit={resize} style={{ flex: 1, width: '100%', height: '100%' }}/>;
};
