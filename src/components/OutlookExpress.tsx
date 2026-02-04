import { useState } from 'react';
import { Mail, Inbox, Send, Trash2, Star, Folder, PaperclipIcon, RefreshCw } from 'lucide-react';

interface Email {
  id: string;
  from: string;
  subject: string;
  body: string;
  date: Date;
  read: boolean;
  starred: boolean;
  folder: 'inbox' | 'sent' | 'trash' | 'spam';
}

const OutlookExpress = () => {
  const [selectedFolder, setSelectedFolder] = useState<'inbox' | 'sent' | 'trash' | 'spam'>('inbox');
  const [selectedEmail, setSelectedEmail] = useState<Email | null>(null);
  const [composing, setComposing] = useState(false);
  const [composeData, setComposeData] = useState({ to: '', subject: '', body: '' });

  const [emails, setEmails] = useState<Email[]>([
    {
      id: '1',
      from: 'admin@windows97.com',
      subject: 'Welcome to Windows 97 Ultimate!',
      body: `Dear User,\n\nThank you for using Windows 97 Ultimate! We hope you enjoy this nostalgic journey back to the golden age of computing.\n\nThis email client simulates the classic Outlook Express experience from the early 2000s. Feel free to compose and read messages!\n\nBest regards,\nThe Windows 97 Team`,
      date: new Date('2025-01-15T10:30:00'),
      read: false,
      starred: false,
      folder: 'inbox',
    },
    {
      id: '2',
      from: 'noreply@geocities.com',
      subject: 'Your GeoCities Page is Live!',
      body: `Congratulations!\n\nYour GeoCities homepage has been published and is now live on the internet!\n\nYour page URL: http://www.geocities.com/SiliconValley/1234/\n\nDon't forget to add a visitor counter and animated GIFs!\n\n- GeoCities Team`,
      date: new Date('2025-01-14T14:20:00'),
      read: false,
      starred: true,
      folder: 'inbox',
    },
    {
      id: '3',
      from: 'friend@aol.com',
      subject: 'Check out this cool website!',
      body: `Hey!\n\nYou have to see this awesome new website I found: www.hampsterdance.com\n\nIt's hilarious! Let me know what you think!\n\nBTW, my AIM screen name is CoolDude99 if you want to chat.\n\n- Your Friend`,
      date: new Date('2025-01-13T09:15:00'),
      read: true,
      starred: false,
      folder: 'inbox',
    },
    {
      id: '4',
      from: 'napster-updates@napster.com',
      subject: 'Napster Weekly Update - New Music Available',
      body: `This Week on Napster:\n\n- 5 million+ songs available\n- New artists added daily\n- Fastest P2P file sharing\n\nReminder: Download speeds depend on your internet connection. For best results, use a 56k modem or faster!\n\nHappy downloading!\n- Napster`,
      date: new Date('2025-01-12T18:45:00'),
      read: true,
      starred: false,
      folder: 'inbox',
    },
    {
      id: '5',
      from: 'you@windows97.com',
      subject: 'Test Email',
      body: `This is a test email I sent to myself.\n\nJust checking if email works!\n\n- Me`,
      date: new Date('2025-01-11T12:00:00'),
      read: true,
      starred: false,
      folder: 'sent',
    },
  ]);

  const filteredEmails = emails.filter(email => email.folder === selectedFolder);
  const unreadCount = emails.filter(e => e.folder === 'inbox' && !e.read).length;

  const handleEmailClick = (email: Email) => {
    setSelectedEmail(email);
    setComposing(false);
    
    // Mark as read
    if (!email.read) {
      setEmails(prev => prev.map(e => 
        e.id === email.id ? { ...e, read: true } : e
      ));
    }
  };

  const handleCompose = () => {
    setComposing(true);
    setSelectedEmail(null);
    setComposeData({ to: '', subject: '', body: '' });
  };

  const handleSendEmail = () => {
    const newEmail: Email = {
      id: Date.now().toString(),
      from: 'you@windows97.com',
      subject: composeData.subject || '(No Subject)',
      body: composeData.body,
      date: new Date(),
      read: true,
      starred: false,
      folder: 'sent',
    };

    setEmails(prev => [...prev, newEmail]);
    setComposing(false);
    setSelectedFolder('sent');
    alert('Email sent successfully!');
  };

  const handleDelete = (emailId: string) => {
    setEmails(prev => prev.map(e => 
      e.id === emailId ? { ...e, folder: 'trash' as const } : e
    ));
    setSelectedEmail(null);
  };

  const toggleStar = (emailId: string) => {
    setEmails(prev => prev.map(e => 
      e.id === emailId ? { ...e, starred: !e.starred } : e
    ));
  };

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Toolbar */}
      <div className="bg-gray-100 border-b-2 border-gray-300 p-2 flex items-center gap-2">
        <button
          onClick={handleCompose}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold border border-blue-800 flex items-center gap-2"
        >
          <Mail size={16} />
          New Message
        </button>
        <button className="px-4 py-2 bg-gray-200 hover:bg-gray-300 border border-gray-400 font-bold flex items-center gap-2">
          <RefreshCw size={16} />
          Check Mail
        </button>
        {selectedEmail && (
          <>
            <div className="w-px h-6 bg-gray-400 mx-1"></div>
            <button
              onClick={() => selectedEmail && handleDelete(selectedEmail.id)}
              className="px-4 py-2 bg-gray-200 hover:bg-gray-300 border border-gray-400 font-bold flex items-center gap-2"
            >
              <Trash2 size={16} />
              Delete
            </button>
          </>
        )}
      </div>

      {/* Main Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Folder List */}
        <div className="w-48 bg-gray-50 border-r-2 border-gray-300 overflow-y-auto">
          <div className="p-3">
            <h3 className="font-bold text-gray-700 mb-2 text-sm">Folders</h3>
            <button
              onClick={() => setSelectedFolder('inbox')}
              className={`w-full text-left px-3 py-2 mb-1 rounded flex items-center gap-2 text-sm ${
                selectedFolder === 'inbox' 
                  ? 'bg-blue-500 text-white' 
                  : 'hover:bg-gray-200 text-gray-700'
              }`}
            >
              <Inbox size={16} />
              <span>Inbox</span>
              {unreadCount > 0 && (
                <span className="ml-auto bg-red-500 text-white px-2 py-0.5 rounded-full text-xs font-bold">
                  {unreadCount}
                </span>
              )}
            </button>
            
            <button
              onClick={() => setSelectedFolder('sent')}
              className={`w-full text-left px-3 py-2 mb-1 rounded flex items-center gap-2 text-sm ${
                selectedFolder === 'sent' 
                  ? 'bg-blue-500 text-white' 
                  : 'hover:bg-gray-200 text-gray-700'
              }`}
            >
              <Send size={16} />
              <span>Sent Items</span>
            </button>
            
            <button
              onClick={() => setSelectedFolder('trash')}
              className={`w-full text-left px-3 py-2 mb-1 rounded flex items-center gap-2 text-sm ${
                selectedFolder === 'trash' 
                  ? 'bg-blue-500 text-white' 
                  : 'hover:bg-gray-200 text-gray-700'
              }`}
            >
              <Trash2 size={16} />
              <span>Deleted Items</span>
            </button>
            
            <button
              onClick={() => setSelectedFolder('spam')}
              className={`w-full text-left px-3 py-2 rounded flex items-center gap-2 text-sm ${
                selectedFolder === 'spam' 
                  ? 'bg-blue-500 text-white' 
                  : 'hover:bg-gray-200 text-gray-700'
              }`}
            >
              <Folder size={16} />
              <span>Junk E-mail</span>
            </button>
          </div>
        </div>

        {/* Email List */}
        <div className="w-96 bg-white border-r-2 border-gray-300 overflow-y-auto">
          <div className="bg-gray-100 border-b-2 border-gray-300 px-3 py-2 font-bold text-sm">
            {selectedFolder === 'inbox' && 'Inbox'}
            {selectedFolder === 'sent' && 'Sent Items'}
            {selectedFolder === 'trash' && 'Deleted Items'}
            {selectedFolder === 'spam' && 'Junk E-mail'}
            <span className="text-gray-600 ml-2">({filteredEmails.length})</span>
          </div>
          
          {filteredEmails.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <Mail size={64} className="mx-auto mb-4 text-gray-300" />
              <p>No messages in this folder</p>
            </div>
          ) : (
            filteredEmails.map((email) => (
              <button
                key={email.id}
                onClick={() => handleEmailClick(email)}
                className={`w-full text-left p-3 border-b border-gray-200 hover:bg-blue-50 transition-colors ${
                  selectedEmail?.id === email.id ? 'bg-blue-100' : ''
                } ${!email.read ? 'bg-yellow-50' : ''}`}
              >
                <div className="flex items-start gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleStar(email.id);
                    }}
                    className="mt-1"
                  >
                    <Star 
                      size={14} 
                      className={email.starred ? 'fill-yellow-400 text-yellow-400' : 'text-gray-400'} 
                    />
                  </button>
                  <div className="flex-1 min-w-0">
                    <div className={`text-sm ${!email.read ? 'font-bold' : 'font-semibold'}`}>
                      {email.from}
                    </div>
                    <div className={`text-sm truncate ${!email.read ? 'font-bold' : ''}`}>
                      {email.subject}
                    </div>
                    <div className="text-xs text-gray-600 truncate">
                      {email.body.split('\n')[0]}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      {email.date.toLocaleDateString()} {email.date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </div>
              </button>
            ))
          )}
        </div>

        {/* Email Content / Compose */}
        <div className="flex-1 bg-white overflow-y-auto">
          {composing ? (
            <div className="p-6">
              <h2 className="text-xl font-bold mb-4">New Message</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold mb-1">To:</label>
                  <input
                    type="email"
                    value={composeData.to}
                    onChange={(e) => setComposeData({ ...composeData, to: e.target.value })}
                    className="w-full px-3 py-2 border-2 border-gray-400"
                    placeholder="recipient@example.com"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-semibold mb-1">Subject:</label>
                  <input
                    type="text"
                    value={composeData.subject}
                    onChange={(e) => setComposeData({ ...composeData, subject: e.target.value })}
                    className="w-full px-3 py-2 border-2 border-gray-400"
                    placeholder="Email subject"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-semibold mb-1">Message:</label>
                  <textarea
                    value={composeData.body}
                    onChange={(e) => setComposeData({ ...composeData, body: e.target.value })}
                    className="w-full h-64 px-3 py-2 border-2 border-gray-400 font-mono resize-none"
                    placeholder="Type your message here..."
                  />
                </div>
                
                <div className="flex gap-3">
                  <button
                    onClick={handleSendEmail}
                    className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold border border-blue-800 flex items-center gap-2"
                  >
                    <Send size={16} />
                    Send
                  </button>
                  <button
                    onClick={() => setComposing(false)}
                    className="px-6 py-2 bg-gray-200 hover:bg-gray-300 border border-gray-400 font-bold"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          ) : selectedEmail ? (
            <div className="p-6">
              <div className="mb-4 pb-4 border-b-2 border-gray-300">
                <h2 className="text-2xl font-bold mb-2">{selectedEmail.subject}</h2>
                <div className="text-sm text-gray-600 space-y-1">
                  <div><strong>From:</strong> {selectedEmail.from}</div>
                  <div><strong>Date:</strong> {selectedEmail.date.toLocaleString()}</div>
                </div>
              </div>
              
              <div className="whitespace-pre-wrap font-sans text-gray-800 leading-relaxed">
                {selectedEmail.body}
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-full text-gray-400">
              <div className="text-center">
                <Mail size={96} className="mx-auto mb-4" />
                <p className="text-lg">Select a message to read</p>
                <p className="text-sm mt-2">or click "New Message" to compose</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Status Bar */}
      <div className="bg-gray-100 border-t-2 border-gray-300 px-3 py-1 flex items-center justify-between text-xs">
        <span className="text-gray-700">
          {filteredEmails.length} message(s), {filteredEmails.filter(e => !e.read).length} unread
        </span>
        <span className="text-gray-700">Outlook Express 6.0</span>
      </div>
    </div>
  );
};

export default OutlookExpress;
