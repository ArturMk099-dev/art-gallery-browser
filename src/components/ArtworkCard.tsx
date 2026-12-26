import type { Artwork } from "../types/artwork";
import ArtworkImage from "./ArtworkImage";
import { Link } from "react-router-dom";

interface ArtworkCardProps {
  artwork: Artwork;
  iiifUrl: string;
  gallerySearch: string;
}

export default function ArtworkCard(props: ArtworkCardProps) {
  const artwork = props.artwork;
  return (
    <li>
      <Link to={"/artworks/" + artwork.id + props.gallerySearch}>
        {artwork.image_id !== null ? (
          <ArtworkImage
            src={
              new URL(props.iiifUrl).pathname +
              "/" +
              artwork.image_id +
              "/full/400,/0/default.jpg"
            }
            alt={artwork.title ?? "Untitled"}
          />
        ) : (
          <p className="image-placeholder">No image available</p>
        )}
        <h2>{artwork.title ?? "Untitled"}</h2>
        <p>{artwork.artist_display ?? "Unknown artist"}</p>
        <p>{artwork.date_display ?? "Date unknown"}</p>
      </Link>
    </li>
  );
}
