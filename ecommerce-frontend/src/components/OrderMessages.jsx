import { useCallback, useEffect, useState } from "react";
import api from "../api/axios";

export default function OrderMessages({ orderId }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const role = localStorage.getItem("role");

  const loadMessages = useCallback(async () => {
    try {
      const response = await api.get(`/messages/orders/${orderId}`);
      setMessages(response.data);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Could not load messages");
    }
  }, [orderId]);

  useEffect(() => {
    if (!open) return undefined;
    loadMessages();
    const timer = window.setInterval(loadMessages, 5000);
    return () => window.clearInterval(timer);
  }, [open, loadMessages]);

  const sendMessage = async event => {
    event.preventDefault();
    const body = draft.trim();
    if (!body || sending) return;
    setSending(true);
    setError("");
    try {
      await api.post(`/messages/orders/${orderId}`, { body });
      setDraft("");
      await loadMessages();
    } catch (err) {
      setError(err.response?.data?.message || "Could not send message");
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="order-messages">
      <button className="seller-update-stock-btn" type="button" onClick={() => setOpen(value => !value)}>
        {open ? "Close conversation" : "Message buyer and seller"}
      </button>
      {open && (
        <div className="order-message-panel">
          <p className="order-message-help">Messages are visible to the buyer and seller on this order.</p>
          {error && <p className="order-message-error" role="alert">{error}</p>}
          <div className="order-message-list" aria-live="polite">
            {messages.length === 0 ? <p>No messages yet. Start the conversation.</p> : messages.map(message => (
              <div key={message._id} className={`order-message ${message.senderRole === role ? "mine" : "theirs"}`}>
                <strong>{message.sender?.name || message.senderRole}</strong>
                <p>{message.body}</p>
                <small>{new Date(message.createdAt).toLocaleString()}</small>
              </div>
            ))}
          </div>
          <form className="order-message-compose" onSubmit={sendMessage}>
            <textarea value={draft} maxLength={2000} onChange={event => setDraft(event.target.value)} placeholder="Write a message" aria-label="Write a message" required />
            <button className="seller-approve-btn" type="submit" disabled={!draft.trim() || sending}>{sending ? "Sending…" : "Send"}</button>
          </form>
        </div>
      )}
    </section>
  );
}
