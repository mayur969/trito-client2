
export type MediaTypes = "images" | "videos" | ["images", "videos"];

export type AspectRatio =
  | [1, 1]
  | [4, 5]
  | [5, 4]
  | [3, 4]
  | [4, 3]
  | [16, 9]
  | [9, 16]
  | [3, 2]
  | [2, 3];

export type Location = {
  address?: string,
  latitude: number,
  longitude: number
}