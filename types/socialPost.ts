
interface IUser {
  username: string;
  name: string;
  profile_img?: string;
}
interface IFile {
  key: string;
  type: string;
  uri: string;
}
interface ISocialPost {
  id: string;
  files: IFile[];
  caption: string;
  likes: number;
  dislikes: number;
  comments: number;
  user: IUser;
  created_at: string;
  is_liked: boolean;
  is_disliked: boolean;
}
