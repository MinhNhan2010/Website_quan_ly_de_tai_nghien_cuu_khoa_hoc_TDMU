'use client';

import { useState, useEffect, useRef, CSSProperties } from 'react';
import { useSession } from 'next-auth/react';

type TabType = 'chat' | 'topics' | 'bot';
type ViewType = 'list' | 'conversation';
type BotSource = 'all' | 'crossref' | 'openalex' | 'semantic' | 'sciencedirect';

export default function ChatBox() {
  const { data: session, status } = useSession();
  const currentUser = session?.user as any;
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<TabType>('chat');
  
  const [view, setView] = useState<ViewType>('list');
  const [partners, setPartners] = useState<any[]>([]);
  const [activePartner, setActivePartner] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [searchUserQuery, setSearchUserQuery] = useState('');
  const [userSearchResults, setUserSearchResults] = useState<any[]>([]);
  const [loadingChat, setLoadingChat] = useState(false);
  
  const [topicQuery, setTopicQuery] = useState('');
  const [topicResults, setTopicResults] = useState<any[]>([]);
  const [loadingTopics, setLoadingTopics] = useState(false);
  
  const [botMessages, setBotMessages] = useState<{role: 'user'|'bot', text: string, papers?: any[], keywords?: string[]}[]>([
    { role: 'bot', text: 'Chào bạn! Tôi là AI Tư vấn NCKH 🎓\n\nTôi có thể tìm bài báo khoa học từ 3 nguồn:\n• CrossRef (Elsevier, Springer, IEEE...)\n• OpenAlex (cơ sở dữ liệu mở)\n• Semantic Scholar (AI-powered)\n\nNhập từ khóa tiếng Anh để bắt đầu!' }
  ]);
  const [botInput, setBotInput] = useState('');
  const [botSource, setBotSource] = useState<BotSource>('all');
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, botMessages, view]);

  useEffect(() => {
    if (isOpen && activeTab === 'chat' && view === 'list' && currentUser) {
      loadPartners();
    }
  }, [isOpen, activeTab, view, currentUser]);

  const loadPartners = async () => {
    try {
      const res = await fetch('/api/messages');
      if (res.ok) setPartners(await res.json());
    } catch (e) { console.error(e); }
  };

  const searchUsers = async (q: string) => {
    setSearchUserQuery(q);
    if (!q.trim()) { setUserSearchResults([]); return; }
    try {
      const res = await fetch(`/api/users/search?q=${encodeURIComponent(q)}`);
      if (res.ok) setUserSearchResults(await res.json());
    } catch (e) { console.error(e); }
  };

  const openConversation = async (partner: any) => {
    setActivePartner(partner);
    setView('conversation');
    setLoadingChat(true);
    setSearchUserQuery('');
    setUserSearchResults([]);
    try {
      const res = await fetch(`/api/messages/${partner.id}`);
      if (res.ok) setMessages(await res.json());
    } catch (e) { console.error(e); }
    finally { setLoadingChat(false); }
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !activePartner) return;
    const content = newMessage.trim();
    setNewMessage('');
    const tempMsg = { id: Date.now().toString(), content, senderId: currentUser?.id, createdAt: new Date().toISOString() };
    setMessages(prev => [...prev, tempMsg]);
    try {
      const res = await fetch('/api/messages', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ receiverId: activePartner.id, content })
      });
      if (!res.ok) setMessages(prev => prev.filter(m => m.id !== tempMsg.id));
    } catch (e) { console.error(e); }
  };

  const searchTopics = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topicQuery.trim()) return;
    setLoadingTopics(true);
    try {
      const res = await fetch(`/api/topics/approved?q=${encodeURIComponent(topicQuery)}`);
      if (res.ok) setTopicResults(await res.json());
    } catch (e) { console.error(e); }
    finally { setLoadingTopics(false); }
  };

  const sendBotMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!botInput.trim()) return;
    const userMsg = botInput.trim();
    setBotInput('');
    setBotMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setBotMessages(prev => [...prev, { role: 'bot', text: '⏳ Đang tìm kiếm từ ' + (botSource === 'all' ? '3 nguồn' : botSource) + '...' }]);
    
    try {
      const res = await fetch(`/api/papers?q=${encodeURIComponent(userMsg)}&source=${botSource}`);
      if (res.ok) {
        const data = await res.json();
        const papers = data.papers || data;
        const keywords = data.relatedKeywords || [];
        
        setBotMessages(prev => prev.filter(m => m.text !== '⏳ Đang tìm kiếm từ ' + (botSource === 'all' ? '3 nguồn' : botSource) + '...'));
        
        if (papers.length === 0) {
          setBotMessages(prev => [...prev, { role: 'bot', text: `Không tìm thấy bài báo cho "${userMsg}".\n\n💡 Gợi ý: Thử từ khóa tiếng Anh (VD: "machine learning", "deep learning")` }]);
        } else {
          const sourceSet = new Set(papers.map((p: any) => p.source));
          const sourceText = Array.from(sourceSet).join(', ');
          setBotMessages(prev => [...prev, { 
            role: 'bot', 
            text: `📚 Tìm thấy ${papers.length} bài báo từ ${sourceText}:`,
            papers: papers.slice(0, 10),
            keywords,
          }]);
        }
      } else {
        setBotMessages(prev => prev.filter(m => !m.text.startsWith('⏳')));
        setBotMessages(prev => [...prev, { role: 'bot', text: 'Có lỗi xảy ra. Vui lòng thử lại!' }]);
      }
    } catch (err) {
      setBotMessages(prev => prev.filter(m => !m.text.startsWith('⏳')));
      setBotMessages(prev => [...prev, { role: 'bot', text: 'Không thể kết nối. Kiểm tra mạng và thử lại.' }]);
    }
  };

  const handleKeywordClick = (keyword: string) => {
    setBotInput(keyword);
  };

  // Nếu chưa đăng nhập hoàn toàn, ẩn chatbox
  if (status !== 'authenticated') return null;

  // =============== STYLES ===============
  const tabStyle = (active: boolean, color: string): CSSProperties => ({
    flex: 1, padding: '10px 0', textAlign: 'center', cursor: 'pointer',
    background: 'none', border: 'none', borderBottom: `2px solid ${active ? color : 'transparent'}`,
    color: active ? color : '#94a3b8', fontWeight: active ? 600 : 400, transition: 'all 0.2s',
  });
  const avatarStyle = (from: string, to: string): CSSProperties => ({
    width: 38, height: 38, borderRadius: '50%', flexShrink: 0,
    background: `linear-gradient(135deg, ${from}, ${to})`,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    color: '#fff', fontWeight: 700, fontSize: 13,
  });
  const msgBubbleStyle = (mine: boolean): CSSProperties => ({
    maxWidth: '80%', borderRadius: 16, padding: '8px 14px', fontSize: 13, lineHeight: 1.5,
    whiteSpace: 'pre-wrap',
    background: mine ? '#3b82f6' : '#1e293b', color: mine ? '#fff' : '#e2e8f0',
    borderTopRightRadius: mine ? 4 : 16, borderTopLeftRadius: mine ? 16 : 4,
    border: mine ? 'none' : '1px solid #334155',
  });
  const sendBtnStyle = (color: string): CSSProperties => ({
    width: 36, height: 36, borderRadius: '50%', border: 'none', cursor: 'pointer',
    background: color, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
  });

  const sourceColors: Record<string, string> = {
    'CrossRef': '#f59e0b',
    'OpenAlex': '#10b981',
    'Semantic Scholar': '#8b5cf6',
    'ScienceDirect': '#ec4899',
  };

  const S = {
    wrapper: { position: 'fixed', bottom: 24, right: 24, zIndex: 9999, display: 'flex', flexDirection: 'column', alignItems: 'flex-end' } as CSSProperties,
    fab: {
      width: 56, height: 56, borderRadius: '50%',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      color: '#fff', cursor: 'pointer', border: 'none',
      background: 'linear-gradient(135deg, #0ea5e9, #3b82f6)',
      boxShadow: '0 4px 20px rgba(20,184,166,0.4)',
      transition: 'transform 0.2s',
    } as CSSProperties,
    panel: {
      width: 400, maxHeight: 580, height: 'calc(100vh - 120px)',
      background: '#121822', border: '1px solid #1e293b',
      borderRadius: 16, boxShadow: '0 25px 50px rgba(0,0,0,0.5)',
      display: 'flex', flexDirection: 'column', overflow: 'hidden',
      animation: 'chatSlideUp 0.25s cubic-bezier(0.16,1,0.3,1) forwards',
    } as CSSProperties,
    header: {
      padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      borderBottom: '1px solid #1e293b',
      background: 'linear-gradient(135deg, rgba(14,165,233,0.1), rgba(20,184,166,0.1))',
    } as CSSProperties,
    headerTitle: { fontWeight: 600, color: '#fff', display: 'flex', alignItems: 'center', gap: 8, fontSize: 14 } as CSSProperties,
    closeBtn: { background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: 4, display: 'flex' } as CSSProperties,
    tabs: { display: 'flex', borderBottom: '1px solid #1e293b', fontSize: 13 } as CSSProperties,
    body: { flex: 1, overflowY: 'auto', background: '#0d1117', display: 'flex', flexDirection: 'column' } as CSSProperties,
    searchBox: {
      width: '100%', background: '#1a2332', border: '1px solid #334155', borderRadius: 8,
      padding: '8px 12px 8px 34px', fontSize: 13, color: '#fff', outline: 'none',
    } as CSSProperties,
    userItem: {
      display: 'flex', alignItems: 'center', gap: 12, padding: '8px 10px',
      borderRadius: 10, cursor: 'pointer', transition: 'background 0.15s', border: '1px solid transparent',
    } as CSSProperties,
    inputRow: { padding: 12, background: '#121822', borderTop: '1px solid #1e293b', display: 'flex', gap: 8, alignItems: 'center' } as CSSProperties,
    msgInput: {
      flex: 1, background: '#1a2332', border: '1px solid #334155', borderRadius: 40,
      padding: '8px 16px', fontSize: 13, color: '#fff', outline: 'none',
    } as CSSProperties,
    topicCard: {
      padding: 12, background: '#1e293b', borderRadius: 12,
      border: '1px solid #334155', marginBottom: 10, transition: 'border-color 0.2s',
    } as CSSProperties,
    label: { fontSize: 11, color: '#94a3b8', textTransform: 'uppercase', fontWeight: 600, letterSpacing: 0.5, marginBottom: 6 } as CSSProperties,
    botAvatar: {
      width: 28, height: 28, borderRadius: '50%', flexShrink: 0,
      background: 'linear-gradient(135deg, #38bdf8, #0ea5e9)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff',
      boxShadow: '0 0 10px rgba(14,165,233,0.3)',
    } as CSSProperties,
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes chatSlideUp {
          from { opacity: 0; transform: translateY(20px) scale(0.95); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
      `}} />
      
      <div style={S.wrapper}>
        {/* FAB Button */}
        {!isOpen && (
          <button style={S.fab} onClick={() => setIsOpen(true)} onMouseOver={e => (e.currentTarget.style.transform = 'scale(1.08)')} onMouseOut={e => (e.currentTarget.style.transform = 'scale(1)')}>
            <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path></svg>
          </button>
        )}

        {/* Panel */}
        {isOpen && (
          <div style={S.panel}>
            {/* Header */}
            <div style={S.header}>
              <h3 style={S.headerTitle}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#3b82f6' }}></span>
                Trợ lý & Nhắn tin
              </h3>
              <button style={S.closeBtn} onClick={() => setIsOpen(false)}>
                <svg width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
              </button>
            </div>

            {/* Tabs (chỉ hiện khi không ở conversation) */}
            {(activeTab !== 'chat' || view === 'list') && (
              <div style={S.tabs}>
                <button style={tabStyle(activeTab === 'chat', '#2dd4bf')} onClick={() => setActiveTab('chat')}>💬 Nhắn tin</button>
                <button style={tabStyle(activeTab === 'topics', '#38bdf8')} onClick={() => setActiveTab('topics')}>🔍 Tra cứu</button>
                <button style={tabStyle(activeTab === 'bot', '#38bdf8')} onClick={() => setActiveTab('bot')}>🤖 AI Tư vấn</button>
              </div>
            )}

            {/* Body */}
            <div style={S.body}>

              {/* === TAB: CHAT LIST === */}
              {activeTab === 'chat' && view === 'list' && (
                <div style={{ padding: 16, flex: 1 }}>
                  <div style={{ position: 'relative', marginBottom: 16 }}>
                    <input
                      style={S.searchBox}
                      placeholder="Tìm giảng viên..."
                      value={searchUserQuery}
                      onChange={(e) => searchUsers(e.target.value)}
                    />
                    <svg style={{ position: 'absolute', left: 10, top: 9, color: '#64748b' }} width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
                  </div>

                  {searchUserQuery ? (
                    <div>
                      <p style={S.label}>Kết quả tìm kiếm</p>
                      {userSearchResults.length === 0 ? (
                        <p style={{ fontSize: 13, color: '#64748b', textAlign: 'center', padding: '16px 0' }}>Không tìm thấy giảng viên</p>
                      ) : userSearchResults.map(u => (
                        <div key={u.id} style={S.userItem} onClick={() => openConversation(u)}
                          onMouseOver={e => { e.currentTarget.style.background = '#1a2332'; e.currentTarget.style.borderColor = '#334155'; }}
                          onMouseOut={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = 'transparent'; }}>
                          <div style={avatarStyle('#0ea5e9', '#3b82f6')}>{u.name.substring(0, 2).toUpperCase()}</div>
                          <div style={{ flex: 1, overflow: 'hidden' }}>
                            <div style={{ fontSize: 13, fontWeight: 500, color: '#e2e8f0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{u.name}</div>
                            <div style={{ fontSize: 11, color: '#64748b', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{u.department?.name || u.email}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div>
                      <p style={S.label}>Gần đây</p>
                      {partners.length === 0 ? (
                        <p style={{ fontSize: 13, color: '#64748b', textAlign: 'center', padding: '16px 0' }}>Chưa có cuộc hội thoại nào.<br/>Tìm giảng viên ở trên để bắt đầu.</p>
                      ) : partners.map(p => (
                        <div key={p.user.id} style={S.userItem} onClick={() => openConversation(p.user)}
                          onMouseOver={e => { e.currentTarget.style.background = '#1a2332'; }}
                          onMouseOut={e => { e.currentTarget.style.background = 'transparent'; }}>
                          <div style={{ ...avatarStyle('#0ea5e9', '#3b82f6'), position: 'relative' }}>{p.user.name.substring(0, 2).toUpperCase()}
                            {p.unreadCount > 0 && <span style={{ position: 'absolute', top: -4, right: -4, width: 16, height: 16, borderRadius: '50%', background: '#ef4444', border: '2px solid #0d1117', fontSize: 9, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>{p.unreadCount}</span>}
                          </div>
                          <div style={{ flex: 1, overflow: 'hidden' }}>
                            <div style={{ fontSize: 13, fontWeight: 500, color: '#e2e8f0' }}>{p.user.name}</div>
                            <div style={{ fontSize: 11, color: p.unreadCount > 0 ? '#2dd4bf' : '#64748b', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {p.lastMessage.isMine ? 'Bạn: ' : ''}{p.lastMessage.content}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* === TAB: CONVERSATION === */}
              {activeTab === 'chat' && view === 'conversation' && activePartner && (
                <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                  <div style={{ padding: '8px 12px', background: '#1a2332', borderBottom: '1px solid #334155', display: 'flex', alignItems: 'center', gap: 8 }}>
                    <button onClick={() => setView('list')} style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: 6, display: 'flex' }}>
                      <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7"></path></svg>
                    </button>
                    <div style={avatarStyle('#0ea5e9', '#3b82f6')}>{activePartner.name.substring(0, 2).toUpperCase()}</div>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600, color: '#fff' }}>{activePartner.name}</div>
                      <div style={{ fontSize: 10, color: '#94a3b8' }}>{activePartner.role === 'LECTURER' ? 'Giảng viên' : 'Sinh viên'}</div>
                    </div>
                  </div>

                  <div style={{ flex: 1, padding: 12, overflowY: 'auto' }}>
                    {loadingChat ? (
                      <div style={{ textAlign: 'center', padding: 16 }}><span style={{ display: 'inline-block', width: 20, height: 20, border: '2px solid #3b82f6', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.6s linear infinite' }}></span></div>
                    ) : messages.length === 0 ? (
                      <p style={{ fontSize: 12, color: '#64748b', textAlign: 'center', padding: 16 }}>Bắt đầu trò chuyện với {activePartner.name}</p>
                    ) : messages.map((m, i) => {
                      const mine = m.senderId === currentUser?.id;
                      return (
                        <div key={m.id || i} style={{ display: 'flex', justifyContent: mine ? 'flex-end' : 'flex-start', marginBottom: 8 }}>
                          <div style={msgBubbleStyle(mine)}>{m.content}</div>
                        </div>
                      );
                    })}
                    <div ref={messagesEndRef} />
                  </div>

                  <div style={S.inputRow}>
                    <form onSubmit={sendMessage} style={{ display: 'flex', gap: 8, flex: 1 }}>
                      <input style={S.msgInput} value={newMessage} onChange={e => setNewMessage(e.target.value)} placeholder="Nhập tin nhắn..." />
                      <button type="submit" disabled={!newMessage.trim()} style={{ ...sendBtnStyle('#3b82f6'), opacity: newMessage.trim() ? 1 : 0.4 }}>
                        <svg width="16" height="16" fill="currentColor" viewBox="0 0 20 20"><path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z"></path></svg>
                      </button>
                    </form>
                  </div>
                </div>
              )}

              {/* === TAB: TOPICS === */}
              {activeTab === 'topics' && (
                <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                  <div style={{ padding: 16, borderBottom: '1px solid #1e293b' }}>
                    <form onSubmit={searchTopics} style={{ position: 'relative' }}>
                      <input style={S.searchBox} value={topicQuery} onChange={e => setTopicQuery(e.target.value)} placeholder="Nhập từ khóa (AI, Blockchain)..." />
                      <svg style={{ position: 'absolute', left: 10, top: 9, color: '#64748b' }} width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
                      <button type="submit" style={{ display: 'none' }}>Tìm</button>
                    </form>
                  </div>

                  <div style={{ flex: 1, padding: 16, overflowY: 'auto' }}>
                    {loadingTopics ? (
                      <div style={{ textAlign: 'center', padding: 16 }}><span style={{ display: 'inline-block', width: 20, height: 20, border: '2px solid #0ea5e9', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 0.6s linear infinite' }}></span></div>
                    ) : topicResults.length > 0 ? topicResults.map(t => (
                      <div key={t.id} style={S.topicCard}
                        onMouseOver={e => (e.currentTarget.style.borderColor = '#0ea5e9')}
                        onMouseOut={e => (e.currentTarget.style.borderColor = '#334155')}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                          <span style={{ fontSize: 10, fontWeight: 600, textTransform: 'uppercase', color: '#38bdf8', letterSpacing: 0.5 }}>{t.field || 'Nghiên cứu'}</span>
                          <span style={{ fontSize: 10, padding: '2px 6px', borderRadius: 4, fontWeight: 500, background: t.status === 'COMPLETED' ? 'rgba(34,197,94,0.1)' : 'rgba(20,184,166,0.1)', color: t.status === 'COMPLETED' ? '#4ade80' : '#2dd4bf' }}>
                            {t.status === 'COMPLETED' ? 'Hoàn thành' : 'Đang thực hiện'}
                          </span>
                        </div>
                        <div style={{ fontSize: 13, fontWeight: 500, color: '#e2e8f0', lineHeight: 1.4, marginBottom: 6 }}>{t.title}</div>
                        <div style={{ fontSize: 11, color: '#94a3b8', display: 'flex', alignItems: 'center', gap: 4 }}>
                          <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>
                          {t.owner?.name}
                        </div>
                      </div>
                    )) : topicQuery ? (
                      <p style={{ fontSize: 13, color: '#64748b', textAlign: 'center', padding: 16 }}>Không tìm thấy đề tài nào.</p>
                    ) : (
                      <div style={{ textAlign: 'center', padding: '24px 16px' }}>
                        <div style={{ width: 48, height: 48, borderRadius: '50%', background: '#1a2332', margin: '0 auto 12px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#0ea5e9' }}>
                          <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path></svg>
                        </div>
                        <p style={{ fontSize: 13, color: '#94a3b8' }}>Nhập từ khóa để tra cứu đề tài đã được duyệt.</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* === TAB: BOT (UPGRADED) === */}
              {activeTab === 'bot' && (
                <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                  {/* Source selector */}
                  <div style={{ padding: '8px 12px', borderBottom: '1px solid #1e293b', display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                    {([
                      { key: 'all', label: '🌐 Tất cả', color: '#0ea5e9' },
                      { key: 'crossref', label: 'CrossRef', color: '#f59e0b' },
                      { key: 'openalex', label: 'OpenAlex', color: '#10b981' },
                      { key: 'semantic', label: 'S2', color: '#8b5cf6' },
                      { key: 'sciencedirect', label: 'SciDirect', color: '#ec4899' },
                    ] as { key: BotSource; label: string; color: string }[]).map(s => (
                      <button key={s.key} onClick={() => setBotSource(s.key)} style={{
                        padding: '4px 10px', borderRadius: 20, border: 'none', cursor: 'pointer',
                        fontSize: 11, fontWeight: botSource === s.key ? 600 : 400, transition: 'all 0.2s',
                        background: botSource === s.key ? s.color + '20' : 'transparent',
                        color: botSource === s.key ? s.color : '#64748b',
                        outline: botSource === s.key ? `1px solid ${s.color}40` : '1px solid transparent',
                      }}>{s.label}</button>
                    ))}
                  </div>

                  <div style={{ flex: 1, padding: 12, overflowY: 'auto' }}>
                    {botMessages.map((m, i) => {
                      const isBot = m.role === 'bot';
                      return (
                        <div key={i} style={{ marginBottom: 12 }}>
                          <div style={{ display: 'flex', gap: 8, justifyContent: isBot ? 'flex-start' : 'flex-end' }}>
                            {isBot && (
                              <div style={S.botAvatar}>
                                <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
                              </div>
                            )}
                            <div style={{
                              maxWidth: isBot ? '85%' : '80%', borderRadius: 16, padding: '8px 14px', fontSize: 13, lineHeight: 1.5,
                              background: isBot ? '#1a2332' : '#0ea5e9', color: isBot ? '#e2e8f0' : '#fff',
                              borderTopLeftRadius: isBot ? 4 : 16, borderTopRightRadius: isBot ? 16 : 4,
                              border: isBot ? '1px solid #334155' : 'none', whiteSpace: 'pre-wrap',
                            }}>
                              {m.text}
                            </div>
                          </div>
                          
                          {/* Paper Cards (Upgraded) */}
                          {isBot && m.papers && m.papers.length > 0 && (
                            <div style={{ marginLeft: 36, marginTop: 8 }}>
                              {m.papers.map((p: any, j: number) => (
                                <div key={j} style={{
                                  background: '#162032', border: '1px solid #2a3a50', borderRadius: 10,
                                  padding: '10px 12px', marginBottom: 8, transition: 'border-color 0.2s',
                                }}
                                  onMouseOver={e => (e.currentTarget.style.borderColor = sourceColors[p.source] || '#0ea5e9')}
                                  onMouseOut={e => (e.currentTarget.style.borderColor = '#2a3a50')}>
                                  {/* Source + OA Badge */}
                                  <div style={{ display: 'flex', gap: 6, marginBottom: 6, flexWrap: 'wrap' }}>
                                    <span style={{
                                      fontSize: 9, fontWeight: 600, padding: '2px 6px', borderRadius: 4,
                                      background: (sourceColors[p.source] || '#0ea5e9') + '20',
                                      color: sourceColors[p.source] || '#0ea5e9',
                                      textTransform: 'uppercase', letterSpacing: 0.5,
                                    }}>{p.source}</span>
                                    {p.isOpenAccess && (
                                      <span style={{
                                        fontSize: 9, fontWeight: 600, padding: '2px 6px', borderRadius: 4,
                                        background: 'rgba(34,197,94,0.15)', color: '#4ade80',
                                      }}>🔓 Open Access</span>
                                    )}
                                    {p.citationCount > 0 && (
                                      <span style={{
                                        fontSize: 9, fontWeight: 500, padding: '2px 6px', borderRadius: 4,
                                        background: 'rgba(251,191,36,0.1)', color: '#fbbf24',
                                      }}>📊 {p.citationCount} citations</span>
                                    )}
                                  </div>
                                  
                                  {/* Title */}
                                  <div style={{ fontSize: 12, fontWeight: 600, color: '#e2e8f0', lineHeight: 1.4, marginBottom: 4 }}>
                                    📄 {p.title}
                                  </div>
                                  
                                  {/* Authors & Journal */}
                                  <div style={{ fontSize: 11, color: '#94a3b8', marginBottom: 2 }}>
                                    👤 {p.authors || 'N/A'}
                                  </div>
                                  <div style={{ fontSize: 11, color: '#64748b', marginBottom: 4 }}>
                                    📚 {p.journal || 'Chưa rõ'} {p.year ? `(${p.year})` : ''}
                                  </div>
                                  
                                  {/* Abstract */}
                                  {p.abstract && (
                                    <div style={{ fontSize: 11, color: '#78909c', marginBottom: 4, fontStyle: 'italic', lineHeight: 1.4 }}>
                                      {p.abstract}
                                    </div>
                                  )}
                                  
                                  {/* DOI Link */}
                                  {p.doi && (
                                    <a href={`https://doi.org/${p.doi}`} target="_blank" rel="noopener noreferrer"
                                      style={{ fontSize: 11, color: '#38bdf8', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 4 }}
                                      onMouseOver={e => (e.currentTarget.style.textDecoration = 'underline')}
                                      onMouseOut={e => (e.currentTarget.style.textDecoration = 'none')}>
                                      🔗 doi.org/{p.doi.length > 30 ? p.doi.substring(0, 30) + '...' : p.doi}
                                    </a>
                                  )}
                                </div>
                              ))}
                              
                              {/* Related Keywords */}
                              {m.keywords && m.keywords.length > 0 && (
                                <div style={{ marginTop: 8, padding: '8px 10px', background: '#1a2332', borderRadius: 8, border: '1px solid #2a3a50' }}>
                                  <div style={{ fontSize: 10, color: '#64748b', marginBottom: 6, textTransform: 'uppercase', letterSpacing: 1 }}>
                                    💡 Từ khóa liên quan
                                  </div>
                                  <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                                    {m.keywords.map((kw: string, ki: number) => (
                                      <button key={ki} onClick={() => handleKeywordClick(kw)} style={{
                                        padding: '3px 8px', borderRadius: 12, border: '1px solid #334155',
                                        background: '#0d1117', color: '#38bdf8', fontSize: 10, cursor: 'pointer',
                                        transition: 'all 0.2s',
                                      }}
                                        onMouseOver={e => { e.currentTarget.style.background = '#1a2332'; e.currentTarget.style.borderColor = '#38bdf8'; }}
                                        onMouseOut={e => { e.currentTarget.style.background = '#0d1117'; e.currentTarget.style.borderColor = '#334155'; }}>
                                        {kw}
                                      </button>
                                    ))}
                                  </div>
                                </div>
                              )}
                              
                              <div style={{ fontSize: 11, color: '#64748b', textAlign: 'center', marginTop: 6 }}>
                                💡 Nhập từ khóa khác hoặc click gợi ý để tìm thêm
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                    <div ref={messagesEndRef} />
                  </div>

                  <div style={S.inputRow}>
                    <form onSubmit={sendBotMessage} style={{ display: 'flex', gap: 8, flex: 1 }}>
                      <input style={S.msgInput} value={botInput} onChange={e => setBotInput(e.target.value)} placeholder="Bạn muốn làm đề tài về gì?" />
                      <button type="submit" disabled={!botInput.trim()} style={{ ...sendBtnStyle('#0ea5e9'), opacity: botInput.trim() ? 1 : 0.4 }}>
                        <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"></path></svg>
                      </button>
                    </form>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
}
