import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  CheckCheck,
  Clock,
  Copy,
  FileCode2,
  FileText,
  Info,
  MessageSquare,
  Paperclip,
  Pencil,
  Pin,
  Reply,
  Search,
  Send,
  ShieldCheck,
  Smile,
  SquarePen,
  Trash2,
  User,
  X,
  Zap,
  AlertCircle,
} from "lucide-react";
import { supabase } from "../lib/supabaseClient";
import {
  EMOJIS,
  LABEL_STYLES,
  REACTION_SET,
  createQuickReply,
  createTemplate,
  deleteQuickReply,
  deleteTemplate,
  editMessageText,
  fetchAllowedStaffIds,
  fetchContacts,
  fetchMessages,
  fetchQuickReplies,
  fetchStaffList,
  fetchTemplates,
  formatDateLabel,
  formatTime,
  getInitials,
  markContactRead,
  sendOmnichatMessage,
  setStaffCrmAccess,
  softDeleteMessage,
  updateContact,
  updateMessageReaction,
  uploadAttachment,
  upsertContact,
} from "../lib/crmApi";
import {
  disableWebPush,
  enableWebPush,
  getPushStatusDetail,
  isPushSupported,
  showSystemNotification,
  syncPushSubscriptionIfGranted,
} from "../lib/pushNotifications";
import NewChatModal from "../components/NewChatModal";
import TemplateModal from "../components/TemplateModal";
import ContactInfoDrawer from "../components/ContactInfoDrawer";
import TemplatesAndRepliesPanel from "../components/TemplatesAndRepliesPanel";
import ProfileSettingsPanel from "../components/ProfileSettingsPanel";
import StaffAccessPanel from "../components/StaffAccessPanel";

export default function CrmWorkspace({ staff }) {
  const [activeTab, setActiveTab] = useState("chats");
  const [contacts, setContacts] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loadingContacts, setLoadingContacts] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);

  const [chatFilter, setChatFilter] = useState("all");
  const [labelFilter, setLabelFilter] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [inChatSearchOpen, setInChatSearchOpen] = useState(false);
  const [inChatSearch, setInChatSearch] = useState("");

  const [messageInput, setMessageInput] = useState("");
  const [replyTo, setReplyTo] = useState(null);
  const [editingMessage, setEditingMessage] = useState(null);
  const [sendCorrectionOnEdit, setSendCorrectionOnEdit] = useState(true);
  const [queuedSend, setQueuedSend] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [sending, setSending] = useState(false);

  const [emojiOpen, setEmojiOpen] = useState(false);
  const [quickReplyOpen, setQuickReplyOpen] = useState(false);
  const [attachOpen, setAttachOpen] = useState(false);
  const [uploadingAttachment, setUploadingAttachment] = useState(false);
  const [reactionTargetId, setReactionTargetId] = useState(null);

  const [infoDrawerOpen, setInfoDrawerOpen] = useState(false);
  const [newChatOpen, setNewChatOpen] = useState(false);
  const [templateModalOpen, setTemplateModalOpen] = useState(false);

  const [templates, setTemplates] = useState([]);
  const [quickReplies, setQuickReplies] = useState([]);
  const [staffList, setStaffList] = useState([]);
  const [allowedStaffIds, setAllowedStaffIds] = useState([]);
  const [updatingStaffId, setUpdatingStaffId] = useState(null);

  const [enterToSend, setEnterToSend] = useState(() => {
    const saved = localStorage.getItem("wa_crm_enter_to_send");
    return saved === null ? true : saved === "true";
  });
  const [notificationsEnabled, setNotificationsEnabled] = useState(() => {
    const saved = localStorage.getItem("wa_crm_notifications");
    return saved === null ? true : saved === "true";
  });
  const [customSoundUrl, setCustomSoundUrl] = useState(
    () => localStorage.getItem("wa_crm_sound_data") || ""
  );
  const [customSoundName, setCustomSoundName] = useState(
    () => localStorage.getItem("wa_crm_sound_name") || ""
  );
  const [pushStatus, setPushStatus] = useState(() =>
    isPushSupported()
      ? Notification.permission === "granted"
        ? "checking"
        : Notification.permission
      : "unsupported"
  );
  const [toast, setToast] = useState("");

  const messagesEndRef = useRef(null);
  const toastTimerRef = useRef(null);
  const attachmentInputRef = useRef(null);
  const composerFooterRef = useRef(null);

  useEffect(() => {
    if (!attachOpen && !emojiOpen && !quickReplyOpen) return undefined;
    const handleOutsideClick = (event) => {
      if (
        composerFooterRef.current &&
        !composerFooterRef.current.contains(event.target)
      ) {
        setAttachOpen(false);
        setEmojiOpen(false);
        setQuickReplyOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("touchstart", handleOutsideClick);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("touchstart", handleOutsideClick);
    };
  }, [attachOpen, emojiOpen, quickReplyOpen]);

  const showToast = useCallback((msg) => {
    setToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(""), 2800);
  }, []);

  const playNotificationSound = useCallback(() => {
    if (customSoundUrl) {
      const audio = new Audio(customSoundUrl);
      audio.play().catch(() => {});
      return;
    }
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      [660, 880].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now + idx * 0.11);
        gain.gain.setValueAtTime(0.001, now + idx * 0.11);
        gain.gain.exponentialRampToValueAtTime(0.14, now + idx * 0.11 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.11 + 0.18);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.11);
        osc.stop(now + idx * 0.11 + 0.2);
      });
    } catch {
      // Audio playback blocked or unsupported
    }
  }, [customSoundUrl]);

  const handleUploadSound = (file) => {
    if (file.size > 1.5 * 1024 * 1024) {
      showToast("Ukuran file audio maksimal 1.5 MB");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === "string" ? reader.result : "";
      if (!dataUrl) return;
      try {
        localStorage.setItem("wa_crm_sound_data", dataUrl);
        localStorage.setItem("wa_crm_sound_name", file.name);
        setCustomSoundUrl(dataUrl);
        setCustomSoundName(file.name);
        showToast(`Nada notifikasi "${file.name}" disimpan`);
      } catch {
        showToast("Gagal menyimpan audio (ukuran terlalu besar untuk browser)");
      }
    };
    reader.readAsDataURL(file);
  };

  const loadInitialData = useCallback(async () => {
    setLoadingContacts(true);
    try {
      const [contactRows, tplRows, qrRows, staffRows, allowedIds] = await Promise.all([
        fetchContacts(),
        fetchTemplates(),
        fetchQuickReplies(),
        fetchStaffList(),
        fetchAllowedStaffIds().catch(() => []),
      ]);
      setContacts(contactRows);
      setTemplates(tplRows);
      setQuickReplies(qrRows);
      setStaffList(staffRows);
      setAllowedStaffIds(allowedIds);
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Gagal memuat data CRM");
    } finally {
      setLoadingContacts(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadInitialData();
  }, [loadInitialData]);

  useEffect(() => {
    let active = true;
    const refreshPush = async () => {
      if (notificationsEnabled && staff?.id) {
        await syncPushSubscriptionIfGranted(staff.id);
      }
      const detail = await getPushStatusDetail();
      if (!active) return;
      if (detail.permission !== "granted") {
        setPushStatus(detail.permission);
      } else if (detail.hasSubscription && detail.hasVapidKey) {
        setPushStatus("active");
      } else {
        setPushStatus("local-only");
      }
    };
    refreshPush();
    return () => {
      active = false;
    };
  }, [notificationsEnabled, staff?.id]);

  const activeContact = useMemo(
    () => contacts.find((c) => c.id === activeChatId) || null,
    [contacts, activeChatId]
  );

  const loadMessagesForChat = useCallback(
    async (contactId) => {
      if (!contactId) {
        setMessages([]);
        return;
      }
      setLoadingMessages(true);
      try {
        const rows = await fetchMessages(contactId);
        setMessages(rows);
      } catch (err) {
        showToast(err instanceof Error ? err.message : "Gagal memuat pesan");
      } finally {
        setLoadingMessages(false);
      }
    },
    [showToast]
  );

  const handleSelectChat = useCallback(
    async (contact) => {
      setActiveChatId(contact.id);
      setReplyTo(null);
      setEditingMessage(null);
      setInChatSearch("");
      setInChatSearchOpen(false);
      setEmojiOpen(false);
      setQuickReplyOpen(false);
      setReactionTargetId(null);

      await loadMessagesForChat(contact.id);

      if (contact.unread_count > 0) {
        setContacts((prev) =>
          prev.map((c) => (c.id === contact.id ? { ...c, unread_count: 0 } : c))
        );
        try {
          await markContactRead(contact.id);
        } catch {
          // Non-blocking
        }
      }
    },
    [loadMessagesForChat]
  );

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, activeChatId]);

  useEffect(() => {
    if (!supabase) return undefined;

    const channel = supabase
      .channel("wa-crm-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "wa_contacts" },
        (payload) => {
          if (payload.eventType === "INSERT") {
            setContacts((prev) => {
              if (prev.some((c) => c.id === payload.new.id)) return prev;
              return [payload.new, ...prev];
            });
          } else if (payload.eventType === "UPDATE") {
            setContacts((prev) =>
              prev
                .map((c) => (c.id === payload.new.id ? payload.new : c))
                .sort((a, b) => {
                  if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
                  return (
                    new Date(b.last_message_at).getTime() -
                    new Date(a.last_message_at).getTime()
                  );
                })
            );
          } else if (payload.eventType === "DELETE") {
            setContacts((prev) => prev.filter((c) => c.id !== payload.old.id));
          }
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "wa_messages" },
        (payload) => {
          if (payload.eventType === "INSERT") {
            const incoming = payload.new;
            const targetContact = contacts.find(
              (c) => c.id === incoming.contact_id
            );
            const isMuted = Boolean(targetContact?.muted);

            if (incoming.direction === "inbound" && notificationsEnabled && !isMuted) {
              playNotificationSound();
              if (document.hidden) {
                showSystemNotification({
                  title: incoming.sender_name || "Pesan WhatsApp Baru",
                  body: incoming.text || "Lampiran media",
                  tag: `wa-chat-${incoming.contact_id}`,
                });
              }
            }

            if (incoming.contact_id === activeChatId) {
              setMessages((prev) => {
                if (prev.some((m) => m.id === incoming.id)) return prev;
                return [...prev, incoming];
              });
              if (incoming.direction === "inbound") {
                markContactRead(incoming.contact_id).catch(() => {});
              }
            } else if (
              incoming.direction === "inbound" &&
              notificationsEnabled &&
              !isMuted
            ) {
              showToast(`Pesan baru dari ${incoming.sender_name || "Kontak"}`);
            }
          } else if (payload.eventType === "UPDATE") {
            const updated = payload.new;
            if (updated.contact_id === activeChatId) {
              setMessages((prev) =>
                prev.map((m) => (m.id === updated.id ? updated : m))
              );
            }
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [activeChatId, contacts, notificationsEnabled, playNotificationSound, showToast]);

  const totalUnread = useMemo(
    () => contacts.reduce((sum, c) => sum + (c.unread_count || 0), 0),
    [contacts]
  );

  const allLabels = useMemo(() => {
    const set = new Set();
    contacts.forEach((c) => {
      if (Array.isArray(c.labels)) {
        c.labels.forEach((l) => set.add(l));
      }
    });
    return Array.from(set);
  }, [contacts]);

  const filteredContacts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return contacts.filter((c) => {
      const isGroupContact =
        Boolean(c.is_group) ||
        String(c.phone || "").endsWith("@g.us") ||
        String(c.jid || "").endsWith("@g.us");
      if (chatFilter === "unread" && (c.unread_count || 0) === 0) return false;
      if (chatFilter === "groups" && !isGroupContact) return false;
      if (chatFilter === "pinned" && !c.pinned) return false;
      if (labelFilter && !(c.labels || []).includes(labelFilter)) return false;
      if (q) {
        const hay = `${c.name} ${c.phone} ${c.role} ${c.last_message_text}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [contacts, chatFilter, labelFilter, searchQuery]);

  const filteredMessages = useMemo(() => {
    const q = inChatSearch.trim().toLowerCase();
    if (!q) return messages;
    return messages.filter((m) => (m.text || "").toLowerCase().includes(q));
  }, [messages, inChatSearch]);

  const executeSendText = useCallback(
    async ({ contactId, contactName, text, currentReply }) => {
      setSending(true);
      try {
        const res = await sendOmnichatMessage({
          contactId,
          method: "text",
          text,
          replyToId: currentReply?.id || null,
          replyToPreview: currentReply
            ? {
                author: currentReply.sender_name || contactName,
                text: currentReply.text,
              }
            : null,
        });

        if (res?.message && contactId === activeChatId) {
          setMessages((prev) =>
            prev.some((m) => m.id === res.message.id)
              ? prev
              : [...prev, res.message]
          );
        }
      } catch (err) {
        showToast(err instanceof Error ? err.message : "Gagal mengirim pesan");
        if (contactId === activeChatId) {
          await loadMessagesForChat(contactId);
        }
      } finally {
        setSending(false);
      }
    },
    [activeChatId, loadMessagesForChat, showToast]
  );

  useEffect(() => {
    if (!queuedSend) return undefined;
    if (queuedSend.secondsLeft <= 0) {
      const pending = queuedSend;
      setQueuedSend(null);
      executeSendText(pending);
      return undefined;
    }

    const timer = setTimeout(() => {
      setQueuedSend((prev) =>
        prev ? { ...prev, secondsLeft: prev.secondsLeft - 1 } : null
      );
    }, 1000);

    return () => clearTimeout(timer);
  }, [queuedSend, executeSendText]);

  const handleSendText = async () => {
    const trimmed = messageInput.trim();
    if (!trimmed || !activeContact || sending) return;

    setEmojiOpen(false);
    setQuickReplyOpen(false);

    if (editingMessage) {
      setSending(true);
      try {
        const updated = await editMessageText(
          editingMessage.id,
          trimmed,
          editingMessage.raw_payload
        );
        setMessages((prev) =>
          prev.map((m) => (m.id === updated.id ? updated : m))
        );

        if (sendCorrectionOnEdit) {
          const correctionText = `*[Koreksi pesan sebelumnya]*:\n${trimmed}`;
          const res = await sendOmnichatMessage({
            contactId: activeContact.id,
            method: "text",
            text: correctionText,
            replyToId: editingMessage.id,
            replyToPreview: {
              author: editingMessage.sender_name || staff?.name || "Staff",
              text: editingMessage.text,
            },
          });
          if (res?.message) {
            setMessages((prev) =>
              prev.some((m) => m.id === res.message.id)
                ? prev
                : [...prev, res.message]
            );
          }
          showToast("Pesan diperbarui & ralat terkirim ke WhatsApp");
        } else {
          showToast("Pesan diperbarui di CRM");
        }

        setEditingMessage(null);
        setMessageInput("");
      } catch (err) {
        showToast(err instanceof Error ? err.message : "Gagal mengedit pesan");
      } finally {
        setSending(false);
      }
      return;
    }

    if (queuedSend) {
      const prevPending = queuedSend;
      setQueuedSend(null);
      await executeSendText(prevPending);
    }

    const currentReply = replyTo;
    setMessageInput("");
    setReplyTo(null);
    setQueuedSend({
      contactId: activeContact.id,
      contactName: activeContact.name,
      text: trimmed,
      currentReply,
      secondsLeft: 4,
    });
  };

  const handleSendAttachment = async (file) => {
    if (!file || !activeContact || uploadingAttachment) return;
    if (file.size > 10 * 1024 * 1024) {
      showToast("Ukuran lampiran maksimal 10 MB");
      return;
    }

    setAttachOpen(false);
    setUploadingAttachment(true);
    try {
      const publicUrl = await uploadAttachment(activeContact.id, file);
      const caption = messageInput.trim();
      const msgType = file.type.startsWith("image/")
        ? "image"
        : file.type.startsWith("video/")
          ? "video"
          : file.type.startsWith("audio/")
            ? "audio"
            : "document";

      const res = await sendOmnichatMessage({
        contactId: activeContact.id,
        method: "text",
        text: caption,
        mediaUrl: publicUrl,
        msgType,
        filename: file.name,
        mimetype: file.type || "application/octet-stream",
      });

      setMessageInput("");
      if (res?.message) {
        setMessages((prev) =>
          prev.some((m) => m.id === res.message.id)
            ? prev
            : [...prev, res.message]
        );
      }
      showToast("Lampiran berhasil dikirim");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Gagal mengirim lampiran");
    } finally {
      setUploadingAttachment(false);
    }
  };

  const handleSendTemplate = async ({ templateId, variables, text }) => {
    if (!activeContact) return;
    setSending(true);
    try {
      const res = await sendOmnichatMessage({
        contactId: activeContact.id,
        method: "template",
        templateId,
        variables,
        text,
      });
      if (res?.message) {
        setMessages((prev) =>
          prev.some((m) => m.id === res.message.id)
            ? prev
            : [...prev, res.message]
        );
      }
      showToast("Template berhasil dikirim");
    } finally {
      setSending(false);
    }
  };

  const handleCreateNewChat = async ({ phone, name, role }) => {
    setSending(true);
    try {
      const contact = await upsertContact({ phone, name, role });
      setContacts((prev) =>
        prev.some((c) => c.id === contact.id) ? prev : [contact, ...prev]
      );
      setActiveTab("chats");
      await handleSelectChat(contact);
      showToast("Obrolan siap dimulai");
    } finally {
      setSending(false);
    }
  };

  const handleUpdateContact = async (contactId, patch) => {
    try {
      const updated = await updateContact(contactId, patch);
      setContacts((prev) =>
        prev.map((c) => (c.id === contactId ? updated : c))
      );
      showToast("Data kontak diperbarui");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Gagal memperbarui kontak");
    }
  };

  const handleReaction = async (messageId, emoji) => {
    setReactionTargetId(null);
    const target = messages.find((m) => m.id === messageId);
    const nextReaction = target?.reaction === emoji ? "" : emoji;
    try {
      const updated = await updateMessageReaction(messageId, nextReaction);
      setMessages((prev) =>
        prev.map((m) => (m.id === messageId ? updated : m))
      );
    } catch {
      showToast("Gagal memberi reaksi");
    }
  };

  const handleDeleteMessage = async (msg, notifyWhatsApp = false) => {
    if (!msg) return;
    setDeleteTarget(null);
    const originalText = msg.text;
    const originalAuthor = msg.sender_name || activeContact?.name || "Staff";
    try {
      const updated = await softDeleteMessage(msg.id);
      setMessages((prev) =>
        prev.map((m) => (m.id === msg.id ? updated : m))
      );

      if (notifyWhatsApp && activeContact) {
        const res = await sendOmnichatMessage({
          contactId: activeContact.id,
          method: "text",
          text: "*[Mohon abaikan pesan sebelumnya]*",
          replyToId: msg.id,
          replyToPreview: {
            author: originalAuthor,
            text: originalText,
          },
        });
        if (res?.message) {
          setMessages((prev) =>
            prev.some((m) => m.id === res.message.id)
              ? prev
              : [...prev, res.message]
          );
        }
        showToast("Pesan dihapus & info pengabaian dikirim ke WhatsApp");
      } else {
        showToast("Pesan dihapus di CRM");
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Gagal menghapus pesan");
    }
  };

  const handleCopyText = (text) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    showToast("Teks disalin");
  };

  const sidebarTitle =
    activeTab === "chats"
      ? "Obrolan"
      : activeTab === "templates"
        ? "Template & Quick Reply"
        : activeTab === "staff"
          ? "Akses Staff"
          : "Profil & Webhook";

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-paper">
      {/* Desktop Left Navigation Rail */}
      <aside className="hidden w-[68px] shrink-0 flex-col items-center justify-between border-r border-line bg-navy py-5 text-paper md:flex">
        <div className="flex flex-col items-center gap-6">
          <button
            type="button"
            onClick={() => setActiveTab("chats")}
            className="grid h-11 w-11 place-items-center overflow-hidden rounded-2xl bg-navy transition-transform duration-300 hover:-translate-y-0.5"
            title="TurkiUp WhatsApp CRM"
          >
            <img
              src="/icon.svg"
              alt="TurkiUp WhatsApp CRM"
              className="h-11 w-11 object-cover"
            />
          </button>

          <nav className="flex flex-col items-center gap-2" aria-label="Navigasi utama">
            <button
              type="button"
              onClick={() => setActiveTab("chats")}
              className={`relative grid h-11 w-11 place-items-center rounded-full transition-colors duration-300 ${
                activeTab === "chats"
                  ? "bg-lime text-navy"
                  : "text-paper/75 hover:bg-white/10 hover:text-paper"
              }`}
              title="Obrolan"
            >
              <MessageSquare className="h-5 w-5" strokeWidth={1.8} />
              {totalUnread > 0 && (
                <span className="absolute -right-0.5 -top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-orange px-1 text-[10px] font-bold text-white">
                  {totalUnread}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("templates")}
              className={`grid h-11 w-11 place-items-center rounded-full transition-colors duration-300 ${
                activeTab === "templates"
                  ? "bg-lime text-navy"
                  : "text-paper/75 hover:bg-white/10 hover:text-paper"
              }`}
              title="Template & Quick Reply"
            >
              <FileCode2 className="h-5 w-5" strokeWidth={1.8} />
            </button>

            {staff?.role === "Super Admin" && (
              <button
                type="button"
                onClick={() => setActiveTab("staff")}
                className={`grid h-11 w-11 place-items-center rounded-full transition-colors duration-300 ${
                  activeTab === "staff"
                    ? "bg-lime text-navy"
                    : "text-paper/75 hover:bg-white/10 hover:text-paper"
                }`}
                title="Akses Staff CRM"
              >
                <ShieldCheck className="h-5 w-5" strokeWidth={1.8} />
              </button>
            )}
          </nav>
        </div>

        <button
          type="button"
          onClick={() => setActiveTab("profile")}
          className={`grid h-11 w-11 place-items-center rounded-full transition-colors duration-300 ${
            activeTab === "profile" ? "ring-2 ring-lime" : ""
          }`}
          title="Profil & Webhook"
        >
          <span className="grid h-9 w-9 place-items-center rounded-full bg-lime font-display text-xs font-bold text-navy">
            {getInitials(staff?.name || staff?.email)}
          </span>
        </button>
      </aside>

      {/* Left Sidebar Pane */}
      <section
        className={`${
          activeChatId ? "hidden md:flex" : "flex"
        } h-full w-full shrink-0 flex-col border-r border-line bg-paper md:w-[340px] lg:w-[390px]`}
      >
        <header className="flex h-[72px] shrink-0 items-center justify-between border-b border-line bg-paper px-5">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <img
                src="/icon.svg"
                alt="TurkiUp WhatsApp CRM"
                className="h-8 w-8 shrink-0 rounded-xl object-cover md:hidden"
              />
              <h1 className="truncate font-display text-xl font-bold tracking-tight text-navy">
                {sidebarTitle}
              </h1>
            </div>
            <p className="font-body text-[11px] font-bold uppercase tracking-[0.18em] text-orange">
              TurkiUp Connect · Omnichat
            </p>
          </div>

          <button
            type="button"
            onClick={() => setNewChatOpen(true)}
            className="grid h-10 w-10 place-items-center rounded-full bg-lime text-navy transition-transform duration-300 hover:-translate-y-0.5"
            title="Obrolan Baru"
          >
            <SquarePen className="h-[18px] w-[18px]" strokeWidth={2} />
          </button>
        </header>

        {activeTab === "chats" && (
          <div className="flex flex-1 flex-col overflow-hidden">
            <div className="space-y-2.5 border-b border-line bg-paper px-4 py-3">
              <div className="flex items-center gap-2 rounded-full border border-line bg-white px-3.5 py-2 focus-within:border-navy">
                <Search className="h-4 w-4 shrink-0 text-slate2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari nama, nomor, atau pesan..."
                  className="w-full bg-transparent font-body text-xs text-navy placeholder:text-slate2 focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="text-slate2 hover:text-navy"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                {[
                  { id: "all", label: "Semua" },
                  { id: "unread", label: "Belum Dibaca" },
                  { id: "groups", label: "Grup" },
                  { id: "pinned", label: "Disematkan" },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => {
                      setChatFilter(f.id);
                      setLabelFilter("");
                    }}
                    className={`shrink-0 rounded-full px-3 py-1 font-body text-[11px] font-bold transition-colors ${
                      chatFilter === f.id && !labelFilter
                        ? "bg-navy text-lime"
                        : "border border-line bg-white text-slate2 hover:text-navy"
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
                {allLabels.map((lbl) => (
                  <button
                    key={lbl}
                    type="button"
                    onClick={() =>
                      setLabelFilter((prev) => (prev === lbl ? "" : lbl))
                    }
                    className={`shrink-0 rounded-full px-3 py-1 font-body text-[11px] font-bold transition-colors ${
                      labelFilter === lbl
                        ? "bg-orange text-white"
                        : "border border-line bg-white text-slate2 hover:text-navy"
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-1.5 thin-scroll">
              {loadingContacts ? (
                <p className="py-8 text-center font-body text-xs text-slate2">
                  Memuat daftar percakapan...
                </p>
              ) : filteredContacts.length === 0 ? (
                <div className="rounded-2xl border border-line bg-white p-6 text-center">
                  <p className="font-display text-sm font-bold text-navy">
                    Belum ada percakapan
                  </p>
                  <p className="mt-1 font-body text-xs text-slate2">
                    Klik tombol pena di kanan atas untuk mulai chat WhatsApp
                    baru, atau tunggu pesan masuk dari webhook Omnichat.
                  </p>
                </div>
              ) : (
                filteredContacts.map((c) => {
                  const isActive = c.id === activeChatId;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => handleSelectChat(c)}
                      className={`flex w-full items-start gap-3 rounded-2xl p-3 text-left transition-all duration-200 ${
                        isActive
                          ? "bg-navy text-paper shadow-soft"
                          : "bg-white/70 hover:bg-white border border-transparent hover:border-line"
                      }`}
                    >
                      <span
                        className={`grid h-11 w-11 shrink-0 place-items-center rounded-full font-display text-xs font-bold ${
                          isActive
                            ? "bg-lime text-navy"
                            : "bg-navy text-lime"
                        }`}
                      >
                        {getInitials(c.name || c.phone)}
                      </span>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex min-w-0 items-center gap-1.5">
                            {c.pinned && (
                              <Pin className="h-3 w-3 shrink-0 text-orange" />
                            )}
                            <p
                              className={`truncate font-display text-sm font-bold ${
                                isActive ? "text-paper" : "text-navy"
                              }`}
                            >
                              {c.name}
                            </p>
                          </div>
                          <span
                            className={`shrink-0 font-body text-[11px] ${
                              isActive ? "text-zinc-300" : "text-slate2"
                            }`}
                          >
                            {formatTime(c.last_message_at)}
                          </span>
                        </div>

                        <div className="mt-0.5 flex items-center justify-between gap-2">
                          <p
                            className={`truncate font-body text-xs ${
                              isActive ? "text-zinc-300" : "text-slate2"
                            }`}
                          >
                            {c.last_message_text || c.phone}
                          </p>
                          {c.unread_count > 0 && (
                            <span className="grid h-5 min-w-[20px] shrink-0 place-items-center rounded-full bg-orange px-1.5 font-body text-[10px] font-bold text-white">
                              {c.unread_count}
                            </span>
                          )}
                        </div>

                        {Array.isArray(c.labels) && c.labels.length > 0 && (
                          <div className="mt-2 flex flex-wrap gap-1">
                            {c.labels.slice(0, 3).map((lbl) => (
                              <span
                                key={lbl}
                                className={`rounded-full px-2 py-0.5 font-body text-[10px] font-bold ${
                                  LABEL_STYLES[lbl] ||
                                  "border border-line bg-paper text-navy"
                                }`}
                              >
                                {lbl}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        )}

        {activeTab === "templates" && (
          <TemplatesAndRepliesPanel
            templates={templates}
            quickReplies={quickReplies}
            onCreateTemplate={async (payload) => {
              const row = await createTemplate(payload);
              setTemplates((prev) => [row, ...prev]);
              showToast("Template disimpan");
            }}
            onDeleteTemplate={async (id) => {
              await deleteTemplate(id);
              setTemplates((prev) => prev.filter((t) => t.id !== id));
              showToast("Template dihapus");
            }}
            onCreateQuickReply={async (payload) => {
              const row = await createQuickReply(payload);
              setQuickReplies((prev) => [...prev, row]);
              showToast("Quick Reply disimpan");
            }}
            onDeleteQuickReply={async (id) => {
              await deleteQuickReply(id);
              setQuickReplies((prev) => prev.filter((q) => q.id !== id));
              showToast("Quick Reply dihapus");
            }}
          />
        )}

        {activeTab === "staff" && staff?.role === "Super Admin" && (
          <StaffAccessPanel
            staffList={staffList}
            allowedStaffIds={allowedStaffIds}
            updatingStaffId={updatingStaffId}
            onToggleStaffAccess={async (staffId, allowed) => {
              setUpdatingStaffId(staffId);
              try {
                await setStaffCrmAccess(staffId, allowed);
                setAllowedStaffIds((prev) =>
                  allowed
                    ? Array.from(new Set([...prev, staffId]))
                    : prev.filter((id) => id !== staffId)
                );
                showToast(
                  allowed
                    ? "Akses WhatsApp CRM diberikan"
                    : "Akses WhatsApp CRM dicabut"
                );
              } catch (err) {
                showToast(
                  err instanceof Error
                    ? err.message
                    : "Gagal mengubah akses staff"
                );
              } finally {
                setUpdatingStaffId(null);
              }
            }}
          />
        )}

        {activeTab === "profile" && (
          <ProfileSettingsPanel
            staff={staff}
            enterToSend={enterToSend}
            onToggleEnterToSend={(val) => {
              setEnterToSend(val);
              localStorage.setItem("wa_crm_enter_to_send", String(val));
            }}
            notificationsEnabled={notificationsEnabled}
            onToggleNotifications={(val) => {
              setNotificationsEnabled(val);
              localStorage.setItem("wa_crm_notifications", String(val));
              if (!val) {
                disableWebPush();
              }
            }}
            pushStatus={pushStatus}
            onEnablePush={async () => {
              try {
                const res = await enableWebPush(staff.id);
                const detail = await getPushStatusDetail();
                setPushStatus(
                  detail.hasSubscription && detail.hasVapidKey
                    ? "active"
                    : "local-only"
                );
                showToast(
                  res.mode === "web-push"
                    ? "Notifikasi Push HP & Browser aktif"
                    : "Notifikasi browser aktif (REACT_APP_VAPID_PUBLIC_KEY belum terpasang di build)"
                );
              } catch (err) {
                setPushStatus(
                  isPushSupported() ? Notification.permission : "unsupported"
                );
                showToast(
                  err instanceof Error
                    ? err.message
                    : "Gagal mengaktifkan notifikasi"
                );
              }
            }}
            customSoundName={customSoundName}
            onUploadSound={handleUploadSound}
            onTestSound={playNotificationSound}
            onResetSound={() => {
              localStorage.removeItem("wa_crm_sound_data");
              localStorage.removeItem("wa_crm_sound_name");
              setCustomSoundUrl("");
              setCustomSoundName("");
              showToast("Nada notifikasi dikembalikan ke default");
            }}
            onCopyWebhook={(url) => {
              navigator.clipboard?.writeText(url).catch(() => {});
              showToast("Webhook URL disalin");
            }}
            onSignOut={async () => {
              await supabase?.auth.signOut();
              if (
                process.env.REACT_APP_AUTH_URL &&
                window.location.hostname.endsWith(".turkiup.id")
              ) {
                window.location.replace(
                  `${process.env.REACT_APP_AUTH_URL.replace(/\/$/, "")}/login?redirect=${encodeURIComponent(window.location.origin)}`
                );
              }
            }}
          />
        )}

        {/* Mobile Bottom Navigation */}
        <nav className="flex shrink-0 items-center justify-around border-t border-line bg-white px-2 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] md:hidden">
          <button
            type="button"
            onClick={() => setActiveTab("chats")}
            className={`flex flex-col items-center gap-1 rounded-full px-4 py-1.5 font-body text-[11px] font-bold ${
              activeTab === "chats" ? "bg-lime text-navy" : "text-slate2"
            }`}
          >
            <MessageSquare className="h-5 w-5" />
            <span>Obrolan</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("templates")}
            className={`flex flex-col items-center gap-1 rounded-full px-4 py-1.5 font-body text-[11px] font-bold ${
              activeTab === "templates" ? "bg-lime text-navy" : "text-slate2"
            }`}
          >
            <FileCode2 className="h-5 w-5" />
            <span>Template</span>
          </button>
          {staff?.role === "Super Admin" && (
            <button
              type="button"
              onClick={() => setActiveTab("staff")}
              className={`flex flex-col items-center gap-1 rounded-full px-4 py-1.5 font-body text-[11px] font-bold ${
                activeTab === "staff" ? "bg-lime text-navy" : "text-slate2"
              }`}
            >
              <ShieldCheck className="h-5 w-5" />
              <span>Akses</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setActiveTab("profile")}
            className={`flex flex-col items-center gap-1 rounded-full px-4 py-1.5 font-body text-[11px] font-bold ${
              activeTab === "profile" ? "bg-lime text-navy" : "text-slate2"
            }`}
          >
            <User className="h-5 w-5" />
            <span>Profil</span>
          </button>
        </nav>
      </section>

      {/* Right Pane: Chat Conversation Area */}
      <main
        className={`${
          activeChatId ? "flex" : "hidden md:flex"
        } relative h-full min-w-0 flex-1 flex-col overflow-hidden bg-paper`}
      >
        {!activeContact ? (
          <div className="flex flex-1 flex-col items-center justify-center p-8 text-center chat-wallpaper">
            <div className="max-w-md rounded-[28px] border border-line bg-white p-8 shadow-soft sm:p-10">
              <p className="font-body text-[11px] font-bold uppercase tracking-[0.18em] text-orange">
                Workspace WhatsApp CRM
              </p>
              <h2 className="mt-3 font-display text-[28px] font-bold leading-tight text-navy sm:text-[30px]">
                Kelola leads & alumni
              </h2>
              <p className="-mt-1 font-script text-[42px] font-bold leading-none text-navy">
                Tanpa ribet.
              </p>
              <svg
                className="mx-auto mt-2 h-3 w-20"
                viewBox="0 0 80 12"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M2 7C12 2 22 11 32 6C42 1 52 10 62 6C70 2.5 75 6 78 6"
                  stroke="#FF6B35"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </svg>
              <p className="mt-5 font-body text-sm leading-relaxed text-slate2">
                Pilih percakapan di sebelah kiri untuk membalas pesan WhatsApp
                secara real-time melalui API Omnichat, atau mulai obrolan baru.
              </p>
              <button
                type="button"
                onClick={() => setNewChatOpen(true)}
                className="cta-sweep mt-7 inline-flex items-center gap-2 rounded-full bg-lime px-6 py-3 font-body text-sm font-bold text-navy transition-colors duration-300"
              >
                Mulai Obrolan Baru
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        ) : (
          <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden">
            {/* Chat Header */}
            <header className="flex h-[72px] shrink-0 items-center justify-between gap-2 border-b border-line bg-white px-3 sm:px-5">
              <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setActiveChatId(null);
                    setInfoDrawerOpen(false);
                  }}
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line bg-paper text-navy transition-colors duration-300 hover:bg-lime md:hidden"
                  title="Kembali"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setInfoDrawerOpen((v) => !v)}
                  className="group flex min-w-0 items-center gap-3 text-left"
                >
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-navy font-display text-sm font-bold text-lime">
                    {getInitials(activeContact.name || activeContact.phone)}
                  </span>
                  <div className="min-w-0">
                    <h2 className="truncate font-display text-[15px] font-bold text-navy transition-colors duration-300 group-hover:text-orange sm:text-base">
                      {activeContact.name}
                    </h2>
                    <p className="truncate font-body text-xs text-slate2">
                      {activeContact.phone}
                      {activeContact.role ? ` · ${activeContact.role}` : ""}
                    </p>
                  </div>
                </button>
              </div>

              <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                <button
                  type="button"
                  onClick={() => setTemplateModalOpen(true)}
                  className="hidden items-center gap-1.5 rounded-full border border-line bg-paper px-3 py-2 font-body text-xs font-bold text-navy transition-colors duration-300 hover:bg-lime sm:inline-flex"
                  title="Kirim Template Omnichat"
                >
                  <FileCode2 className="h-3.5 w-3.5" />
                  Template
                </button>
                <button
                  type="button"
                  onClick={() => setInChatSearchOpen((v) => !v)}
                  className="grid h-9 w-9 place-items-center rounded-full border border-line bg-white text-navy transition-colors duration-300 hover:bg-lime sm:h-10 sm:w-10"
                  title="Cari pesan"
                >
                  <Search className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setInfoDrawerOpen((v) => !v)}
                  className={`grid h-9 w-9 place-items-center rounded-full border border-line transition-colors duration-300 sm:h-10 sm:w-10 ${
                    infoDrawerOpen
                      ? "bg-navy text-lime"
                      : "bg-white text-navy hover:bg-lime"
                  }`}
                  title="Info Kontak & CRM"
                >
                  <Info className="h-4 w-4" />
                </button>
              </div>
            </header>

            {inChatSearchOpen && (
              <div className="flex shrink-0 items-center gap-2 border-b border-line bg-mint px-4 py-2.5">
                <Search className="h-4 w-4 shrink-0 text-slate2" />
                <input
                  type="text"
                  value={inChatSearch}
                  onChange={(e) => setInChatSearch(e.target.value)}
                  placeholder="Cari kata di percakapan ini..."
                  className="flex-1 bg-transparent font-body text-sm text-navy placeholder:text-slate2 focus:outline-none"
                />
                <span className="font-body text-xs font-bold text-slate2">
                  {inChatSearch ? `${filteredMessages.length} hasil` : ""}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setInChatSearch("");
                    setInChatSearchOpen(false);
                  }}
                  className="grid h-7 w-7 place-items-center rounded-full text-navy hover:bg-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto px-4 py-5 chat-wallpaper thin-scroll sm:px-6 lg:px-10">
              <div className="mx-auto flex max-w-3xl flex-col gap-3">
                {loadingMessages ? (
                  <p className="py-10 text-center font-body text-xs text-slate2">
                    Memuat riwayat pesan...
                  </p>
                ) : filteredMessages.length === 0 ? (
                  <p className="mx-auto rounded-full border border-line bg-white px-4 py-2 font-body text-xs text-slate2">
                    Belum ada pesan di percakapan ini.
                  </p>
                ) : (
                  filteredMessages.map((msg, idx) => {
                    const prevMsg = filteredMessages[idx - 1];
                    const dateLabel = formatDateLabel(msg.created_at);
                    const showDateDivider =
                      !prevMsg ||
                      formatDateLabel(prevMsg.created_at) !== dateLabel;
                    const isMe = msg.direction === "outbound";

                    return (
                      <div key={msg.id} className="flex flex-col gap-2">
                        {showDateDivider && (
                          <div className="my-2 flex justify-center">
                            <span className="rounded-full border border-line bg-white px-3.5 py-1 font-body text-[11px] font-bold text-slate2 shadow-xs">
                              {dateLabel}
                            </span>
                          </div>
                        )}

                        <div
                          className={`group flex flex-col ${
                            isMe ? "items-end" : "items-start"
                          } msg-in`}
                        >
                          <div
                            className={`relative max-w-[85%] rounded-[22px] px-4 py-3 shadow-xs sm:max-w-[72%] ${
                              isMe
                                ? "rounded-br-md bg-navy text-paper"
                                : "rounded-bl-md border border-line bg-white text-navy"
                            }`}
                          >
                            {msg.reply_to_preview && (
                              <div
                                className={`mb-2 rounded-xl border-l-4 border-orange px-3 py-1.5 text-xs ${
                                  isMe ? "bg-white/10" : "bg-paper"
                                }`}
                              >
                                <p className="font-display font-bold text-orange">
                                  {msg.reply_to_preview.author}
                                </p>
                                <p className="truncate opacity-80">
                                  {msg.reply_to_preview.text}
                                </p>
                              </div>
                            )}

                            {isMe && msg.sender_name && (
                              <p className="mb-1 font-body text-[10px] font-bold uppercase tracking-wider text-lime">
                                {msg.sender_name}
                                {msg.type === "template" ? " · Template" : ""}
                              </p>
                            )}

                            {msg.media_url &&
                              (msg.type === "image" ||
                              /\.(jpe?g|png|webp|gif)(\?.*)?$/i.test(msg.media_url) ? (
                                <a
                                  href={msg.media_url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="mb-2 block overflow-hidden rounded-xl border border-line/40"
                                >
                                  <img
                                    src={msg.media_url}
                                    alt={msg.text || "Gambar lampiran"}
                                    onError={(e) => {
                                      e.currentTarget.style.display = "none";
                                      const fallback = e.currentTarget.nextElementSibling;
                                      if (fallback) fallback.classList.remove("hidden");
                                    }}
                                    className="max-h-64 w-full object-cover"
                                  />
                                  <div className="hidden flex items-center gap-2 bg-paper px-3 py-2.5 text-xs font-bold text-slate2">
                                    <FileText className="h-4 w-4 shrink-0 text-orange" />
                                    <span className="truncate">
                                      Media dibatasi server Omnichat (403) · Klik untuk buka
                                    </span>
                                  </div>
                                </a>
                              ) : (
                                <a
                                  href={msg.media_url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className={`mb-2 flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold ${
                                    isMe
                                      ? "border-white/20 bg-white/10 text-lime"
                                      : "border-line bg-paper text-navy"
                                  }`}
                                >
                                  <FileText className="h-4 w-4 shrink-0" />
                                  <span className="truncate">
                                    Buka Lampiran ({msg.type})
                                  </span>
                                </a>
                              ))}

                            <p
                              className={`whitespace-pre-wrap font-body text-sm leading-relaxed ${
                                msg.deleted_for_everyone && isMe
                                  ? "italic opacity-60"
                                  : msg.deleted_for_everyone
                                    ? "opacity-75"
                                    : !msg.text && !msg.media_url
                                      ? "italic opacity-60"
                                      : ""
                              }`}
                            >
                              {msg.text ||
                                (!msg.media_url
                                  ? "Pesan dihapus oleh pengirim"
                                  : "")}
                            </p>

                            {msg.status === "failed" && msg.error_message && (
                              <p className="mt-1.5 flex items-center gap-1 font-body text-[11px] font-bold text-orange">
                                <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                                Gagal: {msg.error_message}
                              </p>
                            )}

                            <div className="mt-1.5 flex items-center justify-end gap-1.5">
                              {msg.deleted_for_everyone && !isMe && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-orange/10 px-2 py-0.5 font-body text-[10px] font-bold text-orange">
                                  Pesan dihapus / diedit oleh pengirim
                                </span>
                              )}
                              {msg.raw_payload?.edited_by_sender && !isMe && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-navy/10 px-2 py-0.5 font-body text-[10px] font-bold text-navy">
                                  Pesan diedit oleh pengirim
                                </span>
                              )}
                              {msg.raw_payload?.edited && (
                                <span
                                  className={`font-body text-[10px] italic ${
                                    isMe ? "text-zinc-300" : "text-slate2"
                                  }`}
                                >
                                  Diedit ·
                                </span>
                              )}
                              <span
                                className={`font-body text-[10px] ${
                                  isMe ? "text-zinc-300" : "text-slate2"
                                }`}
                              >
                                {formatTime(msg.created_at)}
                              </span>
                              {isMe &&
                                (msg.status === "pending" ? (
                                  <Clock className="h-3 w-3 text-zinc-300" />
                                ) : msg.status === "failed" ? (
                                  <AlertCircle className="h-3 w-3 text-orange" />
                                ) : msg.status === "read" ? (
                                  <CheckCheck className="h-3.5 w-3.5 text-lime" />
                                ) : (
                                  <Check className="h-3.5 w-3.5 text-zinc-300" />
                                ))}
                            </div>

                            {msg.reaction && (
                              <span className="absolute -bottom-2.5 right-3 rounded-full border border-line bg-white px-1.5 py-0.5 text-xs shadow-xs">
                                {msg.reaction}
                              </span>
                            )}
                          </div>

                          {/* Hover Action Bar */}
                          {!msg.deleted_for_everyone && (
                            <div className="mt-1 flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingMessage(null);
                                  setReplyTo(msg);
                                }}
                                className="rounded-full border border-line bg-white p-1.5 text-slate2 hover:text-navy"
                                title="Balas"
                              >
                                <Reply className="h-3 w-3" />
                              </button>
                              {isMe && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setReplyTo(null);
                                    setEditingMessage(msg);
                                    setMessageInput(msg.text || "");
                                  }}
                                  className="rounded-full border border-line bg-white p-1.5 text-slate2 hover:text-navy"
                                  title="Edit pesan"
                                >
                                  <Pencil className="h-3 w-3" />
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() =>
                                  setReactionTargetId((prev) =>
                                    prev === msg.id ? null : msg.id
                                  )
                                }
                                className="rounded-full border border-line bg-white p-1.5 text-slate2 hover:text-navy"
                                title="Reaksi"
                              >
                                <Smile className="h-3 w-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleCopyText(msg.text)}
                                className="rounded-full border border-line bg-white p-1.5 text-slate2 hover:text-navy"
                                title="Salin"
                              >
                                <Copy className="h-3 w-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(msg)}
                                className="rounded-full border border-line bg-white p-1.5 text-slate2 hover:text-orange"
                                title="Hapus pesan"
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            </div>
                          )}

                          {reactionTargetId === msg.id && (
                            <div className="mt-1 flex items-center gap-1 rounded-full border border-line bg-white px-2 py-1 shadow-card">
                              {REACTION_SET.map((emo) => (
                                <button
                                  key={emo}
                                  type="button"
                                  onClick={() => handleReaction(msg.id, emo)}
                                  className="rounded-full p-1 text-sm hover:bg-paper"
                                >
                                  {emo}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>
            </div>

            {/* Undo Send Queue Banner */}
            {queuedSend && (
              <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-line bg-navy px-4 py-2.5 text-paper sm:px-6">
                <div className="min-w-0 flex-1">
                  <p className="font-display text-xs font-bold text-lime">
                    Mengirim ke WhatsApp dalam {queuedSend.secondsLeft} detik...
                  </p>
                  <p className="truncate font-body text-xs text-zinc-300">
                    {queuedSend.text}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const pending = queuedSend;
                      setQueuedSend(null);
                      executeSendText(pending);
                    }}
                    className="rounded-full bg-lime px-3 py-1.5 font-body text-xs font-bold text-navy hover:opacity-90"
                  >
                    Kirim Sekarang
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMessageInput(queuedSend.text);
                      setReplyTo(queuedSend.currentReply || null);
                      setQueuedSend(null);
                      showToast("Pengiriman dibatalkan");
                    }}
                    className="rounded-full border border-white/25 px-3 py-1.5 font-body text-xs font-bold text-paper hover:bg-white/10"
                  >
                    Batalkan
                  </button>
                </div>
              </div>
            )}

            {/* Reply / Edit Banner */}
            {(replyTo || editingMessage) && (
              <div className="flex shrink-0 items-center justify-between gap-3 border-t border-line bg-mint px-4 py-2.5 sm:px-6">
                <div className="min-w-0 flex-1 border-l-4 border-orange pl-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="truncate font-display text-xs font-bold text-orange">
                      {editingMessage
                        ? "Mengedit pesan"
                        : `Membalas ${replyTo.sender_name || activeContact.name}`}
                    </p>
                    {editingMessage && (
                      <label className="flex cursor-pointer items-center gap-1.5 font-body text-[11px] font-bold text-navy">
                        <input
                          type="checkbox"
                          checked={sendCorrectionOnEdit}
                          onChange={(e) =>
                            setSendCorrectionOnEdit(e.target.checked)
                          }
                          className="h-3.5 w-3.5 accent-[#0B0D1A]"
                        />
                        Kirim ralat ke WhatsApp penerima
                      </label>
                    )}
                  </div>
                  <p className="truncate font-body text-xs text-slate2">
                    {editingMessage ? editingMessage.text : replyTo.text}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (editingMessage) {
                      setEditingMessage(null);
                      setMessageInput("");
                    } else {
                      setReplyTo(null);
                    }
                  }}
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-line bg-white text-navy hover:bg-navy hover:text-lime"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}

            {/* Composer Footer */}
            <footer
              ref={composerFooterRef}
              className="relative shrink-0 border-t border-line bg-white px-3 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-5"
            >
              {emojiOpen && (
                <div className="absolute bottom-[calc(100%+10px)] left-3 z-30 w-[290px] rounded-2xl border border-line bg-white p-3 shadow-card sm:left-5">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="font-body text-[11px] font-bold uppercase tracking-[0.14em] text-orange">
                      Pilih Emoji
                    </span>
                    <button
                      type="button"
                      onClick={() => setEmojiOpen(false)}
                      className="text-slate2 hover:text-navy"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-7 gap-1">
                    {EMOJIS.map((em) => (
                      <button
                        key={em}
                        type="button"
                        onClick={() =>
                          setMessageInput((prev) => `${prev}${em}`)
                        }
                        className="rounded-lg p-1.5 text-lg hover:bg-paper"
                      >
                        {em}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {quickReplyOpen && (
                <div className="absolute bottom-[calc(100%+10px)] left-14 z-30 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-line bg-white p-2 shadow-card sm:left-16">
                  <div className="flex items-center justify-between px-2 py-1">
                    <span className="font-body text-[11px] font-bold uppercase tracking-[0.14em] text-orange">
                      Quick Reply
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuickReplyOpen(false)}
                      className="text-slate2 hover:text-navy"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="max-h-52 overflow-y-auto space-y-1 thin-scroll">
                    {quickReplies.map((qr) => (
                      <button
                        key={qr.id}
                        type="button"
                        onClick={() => {
                          setMessageInput(qr.content);
                          setQuickReplyOpen(false);
                        }}
                        className="w-full rounded-xl px-3 py-2 text-left hover:bg-paper"
                      >
                        <div className="flex items-center gap-2">
                          <span className="rounded-full bg-lime px-2 py-0.5 font-body text-[10px] font-bold text-navy">
                            {qr.shortcut}
                          </span>
                          <span className="font-display text-xs font-bold text-navy">
                            {qr.title}
                          </span>
                        </div>
                        <p className="mt-1 line-clamp-1 font-body text-xs text-slate2">
                          {qr.content}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {attachOpen && (
                <div className="absolute bottom-[calc(100%+10px)] left-24 z-30 w-64 rounded-2xl border border-line bg-white p-2 shadow-card sm:left-28">
                  <div className="flex items-center justify-between px-2 py-1">
                    <span className="font-body text-[11px] font-bold uppercase tracking-[0.14em] text-orange">
                      Lampiran
                    </span>
                    <button
                      type="button"
                      onClick={() => setAttachOpen(false)}
                      className="text-slate2 hover:text-navy"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => attachmentInputRef.current?.click()}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left font-body text-xs font-bold text-navy transition-colors hover:bg-paper"
                  >
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-navy text-lime">
                      <FileText className="h-4 w-4" />
                    </span>
                    <span>Pilih File / Gambar / PDF</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAttachOpen(false);
                      setTemplateModalOpen(true);
                    }}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left font-body text-xs font-bold text-navy transition-colors hover:bg-paper"
                  >
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-lime text-navy">
                      <FileCode2 className="h-4 w-4" />
                    </span>
                    <span>Kirim Template Omnichat</span>
                  </button>
                </div>
              )}

              <input
                ref={attachmentInputRef}
                type="file"
                accept="image/*,video/*,application/pdf,.doc,.docx,.xls,.xlsx,audio/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleSendAttachment(file);
                  e.target.value = "";
                }}
              />

              <div className="mx-auto flex max-w-3xl items-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setEmojiOpen((v) => !v);
                    setQuickReplyOpen(false);
                    setAttachOpen(false);
                  }}
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line bg-paper text-navy transition-colors duration-300 hover:bg-lime"
                  title="Emoji"
                >
                  <Smile className="h-[18px] w-[18px]" strokeWidth={1.8} />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setQuickReplyOpen((v) => !v);
                    setEmojiOpen(false);
                    setAttachOpen(false);
                  }}
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line bg-paper text-navy transition-colors duration-300 hover:bg-lime"
                  title="Quick Reply"
                >
                  <Zap className="h-[18px] w-[18px]" strokeWidth={1.8} />
                </button>

                <button
                  type="button"
                  disabled={uploadingAttachment}
                  onClick={() => {
                    setAttachOpen((v) => !v);
                    setEmojiOpen(false);
                    setQuickReplyOpen(false);
                  }}
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line bg-paper text-navy transition-colors duration-300 hover:bg-lime disabled:opacity-50"
                  title="Lampiran"
                >
                  <Paperclip className="h-[18px] w-[18px]" strokeWidth={1.8} />
                </button>

                <div className="flex flex-1 items-center rounded-[24px] border border-line bg-paper px-4 py-2 transition-colors duration-300 focus-within:border-navy">
                  <textarea
                    rows={1}
                    value={messageInput}
                    onChange={(e) => setMessageInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (enterToSend && e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleSendText();
                      }
                    }}
                    placeholder="Ketik pesan WhatsApp..."
                    className="max-h-28 w-full resize-none bg-transparent font-body text-sm leading-relaxed text-navy placeholder:text-slate2 focus:outline-none thin-scroll"
                  />
                </div>

                <button
                  type="button"
                  disabled={sending || !messageInput.trim()}
                  onClick={handleSendText}
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-lime text-navy transition-transform duration-300 hover:-translate-y-0.5 active:scale-95 disabled:opacity-50"
                  title="Kirim Pesan"
                >
                  <Send className="h-4 w-4" strokeWidth={2.2} />
                </button>
              </div>
            </footer>
          </div>
        )}
      </main>

      <ContactInfoDrawer
        open={infoDrawerOpen}
        contact={activeContact}
        staffList={staffList}
        allLabels={allLabels}
        onClose={() => setInfoDrawerOpen(false)}
        onUpdateContact={handleUpdateContact}
      />

      <NewChatModal
        open={newChatOpen}
        onClose={() => setNewChatOpen(false)}
        onSubmit={handleCreateNewChat}
        submitting={sending}
      />

      <TemplateModal
        open={templateModalOpen}
        onClose={() => setTemplateModalOpen(false)}
        templates={templates}
        activeContact={activeContact}
        onSendTemplate={handleSendTemplate}
        sending={sending}
      />

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy/60 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-sm rounded-[28px] border border-line bg-paper p-6 shadow-card">
            <p className="font-body text-[11px] font-bold uppercase tracking-[0.18em] text-orange">
              Konfirmasi
            </p>
            <h3 className="mt-1 font-display text-xl font-bold text-navy">
              Hapus pesan ini?
            </h3>
            <p className="mt-2 font-body text-xs leading-relaxed text-slate2">
              Karena API Omnichat tidak mendukung penarikan pesan otomatis,
              Anda dapat menghapus di CRM saja atau sekalian mengirim pesan
              pengabaian ke WhatsApp penerima.
            </p>
            <div className="mt-5 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => handleDeleteMessage(deleteTarget, true)}
                className="w-full rounded-full bg-orange py-2.5 font-body text-xs font-bold text-white transition-transform duration-300 hover:-translate-y-0.5"
              >
                Hapus di CRM & kirim info abaikan ke WA
              </button>
              <button
                type="button"
                onClick={() => handleDeleteMessage(deleteTarget, false)}
                className="w-full rounded-full border border-line bg-white py-2.5 font-body text-xs font-bold text-navy transition-colors duration-300 hover:bg-navy hover:text-lime"
              >
                Hapus di CRM saja
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="w-full rounded-full py-2 font-body text-xs font-bold text-slate2 transition-colors duration-300 hover:text-navy"
              >
                Batal
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="pointer-events-none fixed bottom-20 left-1/2 z-[60] -translate-x-1/2 md:bottom-6">
          <div className="flex items-center gap-2.5 rounded-full bg-navy px-5 py-2.5 text-paper shadow-card">
            <span className="h-2 w-2 rounded-full bg-lime" />
            <span className="font-body text-xs font-bold">{toast}</span>
          </div>
        </div>
      )}
    </div>
  );
}
