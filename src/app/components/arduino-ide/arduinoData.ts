export interface FileNode {
  id: string;
  name: string;
  type: "file" | "folder";
  extension?: string;
  children?: FileNode[];
  content?: string;
}

export interface OpenTab {
  id: string;
  name: string;
  content: string;
  isDirty: boolean;
  extension: string;
}
