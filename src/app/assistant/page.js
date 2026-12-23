"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { API_URL, authClient } from "@/lib/auth-client";
import SiteHeader from "@/components/layout/SiteHeader";

const starterQuestions = [
  "Which crops are commonly suitable for the current season in Bangladesh?",
  "How can I store harvested vegetables to keep them fresh?",
  "What should I consider before preparing soil for a new crop?",
];

export default function AgriculturalAssistantPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef(null);

  useEffect(() => {
    if (!isPending && !session) router.replace("/login");
  }, [isPending, session, router]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, sending]);

  const sendMessage = async (event, suggestedMessage) => {
    event?.preventDefault();
    const question = (suggestedMessage || message).trim();
    if (!question || sending) return;
    setError("");
    setMessage("");
    setMessages((current) => [...current, { role: "user", text: question }]);
    setSending(true);
    try {
      const tokenResult = await authClient.token();
      if (tokenResult.error || !tokenResult.data?.token) throw new Error("Your session could not be verified. Please sign in again.");
      const response = await fetch(`${API_URL}/api/ai/assistant`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${tokenResult.data.token}` },
        body: JSON.stringify({
          message: question,
          history: messages.slice(-8).map(({ role, text }) => ({ role, text })),
        }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) throw new Error(result.message || "The assistant could not respond.");
      setMessages((current) => [...current, { role: "model", text: result.data.answer }]);
    } catch (requestError) {
      setError(requestError.message || "Unable to contact the assistant.");
    } finally {
      setSending(false);
    }
  };

  if (isPending || !session) return <main className="dashboard-loading">Checking your account...</main>;

  return (
    <main className="marketplace-page">
      <SiteHeader />
      <section className="container assistant-page">
        <Link href="/dashboard" className="auth-back">← Back to workspace</Link>
        <div className="assistant-heading">
          <span className="section-kicker">NABANNAMART INTELLIGENCE</span>
          <h1>Your agricultural assistant.</h1>
          <p>Ask about crop planning, cultivation basics, harvest handling and storage. Answers are AI-generated and should be checked against local agricultural guidance.</p>
        </div>
        <section className="assistant-chat" aria-label="Agricultural assistant chat">
          <div className="assistant-chat-top">
            <span className="assistant-avatar">N</span>
            <div><strong>Nabanna AI</strong><small>Agricultural information assistant</small></div>
            <span className="assistant-online">READY</span>
          </div>
          <div className="assistant-messages" aria-live="polite">
            {messages.length === 0 ? (
              <div className="assistant-welcome">
                <span className="premium-kicker">HOW CAN I HELP?</span>
                <h2>Let’s grow with better information.</h2>
                <p>Choose a suggested question or type your own agricultural question below.</p>
                <div className="assistant-suggestions">
                  {starterQuestions.map((question) => <button type="button" key={question} onClick={() => sendMessage(null, question)} disabled={sending}>{question}<span>↗</span></button>)}
                </div>
              </div>
            ) : messages.map((item, index) => (
              <article className={item.role === "user" ? "assistant-message is-user" : "assistant-message is-model"} key={index}>
                <span>{item.role === "user" ? "YOU" : "NABANNA AI"}</span>
                <p>{item.text}</p>
              </article>
            ))}
            {sending && <div className="assistant-typing"><span /><span /><span /> Preparing an answer...</div>}
            <div ref={bottomRef} />
          </div>
          {error && <p className="assistant-error">{error}</p>}
          <form className="assistant-compose" onSubmit={(event) => sendMessage(event)}>
            <textarea value={message} onChange={(event) => setMessage(event.target.value)} placeholder="Ask an agricultural question..." rows={2} maxLength={1200} disabled={sending} />
            <div><small>{message.length}/1200 characters</small><button type="submit" disabled={sending || !message.trim()}>{sending ? "Thinking..." : "Send question"} <span>→</span></button></div>
          </form>
        </section>
        <p className="assistant-disclaimer">AI responses may be incomplete or inaccurate. For crop disease, pesticide and major crop-loss decisions, consult a qualified local agricultural extension officer.</p>
      </section>
    </main>
  );
}
