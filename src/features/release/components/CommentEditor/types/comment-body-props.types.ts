export type CommentBodyProps = {
  initial: string;
  reply?: { text: string };
  update: (value: string) => void;
};
