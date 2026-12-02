import {PlayerCoverProps} from "./player-cover.props";
import {MediaElement, PlaceholderIcons} from "@/src/shared/ui/media-element";

export const PlayerCover = ({src, alt, className, size}: PlayerCoverProps) => {

    const placeholder = <PlaceholderIcons type={'audio'} />

  return <div style={{width: size, height: size}}>
      <MediaElement mediaPlaceholder={placeholder}  alt={alt || 'Track cover'} src={src} type="image" className={className} style={{
      }}  />
  </div>
}