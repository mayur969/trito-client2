
interface IUser {
  username: string;
  name: string;
  profileImg?: string;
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
  createdAt: string;
  is_liked: boolean;
  is_disliked: boolean;
}
