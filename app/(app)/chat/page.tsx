import { ChatWindow } from "@/components/chat/ChatWindow";
import { PageHeader } from "@/components/layout/PageHeader";

export const metadata = {
  title: "AI Copilot - Lumos",
  description: "Chat with your personal academic intelligence.",
};

export default function ChatPage() {
  return (
    <div className="max-w-5xl mx-auto space-y-5 h-full">
      <PageHeader
        title="AI Copilot"
        description="Ask questions about your academic status, grades, and strategy."
      />

      <ChatWindow />
    </div>
  );
}
