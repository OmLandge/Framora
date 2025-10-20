export type User = {
    id: string;
    userId: string;
    firstName: string;
    lastName: string;
    email: string;
    imageUrl: string;
    createdAt: Date;
    updatedAt: Date;
};

export interface Message {
  content: string;
  role: "user" | "assistant";
}

export interface DisplayMessage {
  role: "user" | "assistant";
  content?: string;
}

export interface ChatProps {
  updateSketchCode: (code: string) => void;
  handleRetry: () => void;
  retry: boolean;
  queryPrompt: string;
  queryChatId: string;
  user: User;
}

export interface Credit{
  creditsRemaining: number;
  lastResetAt: Date;
}

export interface p5WrapperProps{
    sketchCode: string;
    dimensions: {width: number, height: number};
    handleRetry: () => void;
    userTier?: "FREE" | "PRO" | "MAX";
}

export interface Chat {
  id: string;
  title: string;
  updatedAt: Date;
}

export interface Subscription {
  status: "active" | "expired";
  plan: "FREE" | "PRO" | "MAX";
}