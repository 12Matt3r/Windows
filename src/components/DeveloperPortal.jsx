/**
 * Developer Portal Component
 * Plugin submission and developer management interface
 */

import React, { useEffect, useState } from 'react';
import { Upload, CheckCircle, AlertCircle, Clock, FileText, BarChart3, DollarSign } from 'lucide-react';

const DeveloperPortal = ({ isOpen, onClose, developerAccount }) => {
    const [activeTab, setActiveTab] = useState('dashboard');
    const [submissions, setSubmissions] = useState([]);
    const [stats, setStats] = useState(null);
    const [showSubmissionForm, setShowSubmissionForm] = useState(false);

    useEffect(() => {
        if (isOpen && developerAccount) {
            // Load developer data
            setStats({
                totalPlugins: 3,
                totalDownloads: 36710,
                averageRating: 4.7,
                totalRevenue: 0,
                monthlyDownloads: 5234,
                pendingSubmissions: 1,
                rejectedSubmissions: 0,
                approvedSubmissions: 2
            });

            setSubmissions([
                {
                    id: '1',
                    name: 'Windows Calculator Pro',
                    status: 'approved',
                    submittedAt: Date.now() - (30 * 24 * 60 * 60 * 1000),
                    approvedAt: Date.now() - (25 * 24 * 60 * 60 * 1000),
                    downloads: 15420,
                    rating: 4.8,
                    reviewCount: 127
                },
                {
                    id: '2',
                    name: 'Retro Snake Game',
                    status: 'approved',
                    submittedAt: Date.now() - (25 * 24 * 60 * 60 * 1000),
                    approvedAt: Date.now() - (20 * 24 * 60 * 60 * 1000),
                    downloads: 8934,
                    rating: 4.6,
                    reviewCount: 89
                },
                {
                    id: '3',
                    name: 'Desktop Theme Manager',
                    status: 'pending',
                    submittedAt: Date.now() - (2 * 24 * 60 * 60 * 1000),
                    downloads: 0,
                    rating: 0,
                    reviewCount: 0
                }
            ]);
        }
    }, [isOpen, developerAccount]);

    const getStatusIcon = (status) => {
        switch (status) {
            case 'approved':
                return <CheckCircle className="w-4 h-4 text-green-600" />;
            case 'pending':
                return <Clock className="w-4 h-4 text-yellow-600" />;
            case 'rejected':
                return <AlertCircle className="w-4 h-4 text-red-600" />;
            default:
                return <Clock className="w-4 h-4 text-gray-600" />;
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'approved':
                return 'bg-green-100 text-green-800';
            case 'pending':
                return 'bg-yellow-100 text-yellow-800';
            case 'rejected':
                return 'bg-red-100 text-red-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    const formatDate = (timestamp) => {
        return new Date(timestamp).toLocaleDateString();
    };

    if (!isOpen || !developerAccount) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="w-[800px] h-[600px] bg-[#c0c0c0] border-4 border-t-white border-l-white border-r-black border-b-black">
                {/* Title Bar */}
                <div className="h-8 bg-[#000080] flex items-center justify-between px-2 text-white text-sm font-bold">
                    <span>🏢 Developer Portal - {developerAccount.name}</span>
                    <button 
                        className="w-6 h-6 bg-[#c0c0c0] border-2 border-t-white border-l-white border-r-black border-b-black flex items-center justify-center text-black text-xs"
                        onClick={onClose}
                    >
                        ×
                    </button>
                </div>

                {/* Tab Navigation */}
                <div className="h-8 bg-[#c0c0c0] border-b border-t-white border-b-[#808080] flex">
                    <button
                        className={`px-4 py-1 text-sm font-bold border-r border-b border-t-white border-b-[#808080] ${
                            activeTab === 'dashboard' ? 'bg-white' : 'bg-[#c0c0c0]'
                        }`}
                        onClick={() => setActiveTab('dashboard')}
                    >
                        📊 Dashboard
                    </button>
                    <button
                        className={`px-4 py-1 text-sm font-bold border-r border-b border-t-white border-b-[#808080] ${
                            activeTab === 'submissions' ? 'bg-white' : 'bg-[#c0c0c0]'
                        }`}
                        onClick={() => setActiveTab('submissions')}
                    >
                        📤 My Plugins
                    </button>
                    <button
                        className={`px-4 py-1 text-sm font-bold border-r border-b border-t-white border-b-[#808080] ${
                            activeTab === 'analytics' ? 'bg-white' : 'bg-[#c0c0c0]'
                        }`}
                        onClick={() => setActiveTab('analytics')}
                    >
                        📈 Analytics
                    </button>
                    <button
                        className={`px-4 py-1 text-sm font-bold border-r border-b border-t-white border-b-[#808080] ${
                            activeTab === 'settings' ? 'bg-white' : 'bg-[#c0c0c0]'
                        }`}
                        onClick={() => setActiveTab('settings')}
                    >
                        ⚙️ Settings
                    </button>
                </div>

                {/* Content Area */}
                <div className="p-4 h-[500px] overflow-y-auto">
                    {activeTab === 'dashboard' && (
                        <div>
                            {/* Quick Stats */}
                            <div className="grid grid-cols-4 gap-3 mb-6">
                                <div className="border-2 border-t-white border-l-white border-r-black border-b-black bg-[#c0c0c0] p-3 text-center">
                                    <div className="text-2xl font-bold">{stats?.totalPlugins}</div>
                                    <div className="text-xs">Total Plugins</div>
                                </div>
                                <div className="border-2 border-t-white border-l-white border-r-black border-b-black bg-[#c0c0c0] p-3 text-center">
                                    <div className="text-2xl font-bold text-blue-600">
                                        {stats?.totalDownloads.toLocaleString()}
                                    </div>
                                    <div className="text-xs">Total Downloads</div>
                                </div>
                                <div className="border-2 border-t-white border-l-white border-r-black border-b-black bg-[#c0c0c0] p-3 text-center">
                                    <div className="text-2xl font-bold text-yellow-600">
                                        {stats?.averageRating}
                                    </div>
                                    <div className="text-xs">Average Rating</div>
                                </div>
                                <div className="border-2 border-t-white border-l-white border-r-black border-b-black bg-[#c0c0c0] p-3 text-center">
                                    <div className="text-2xl font-bold text-green-600">
                                        {stats?.pendingSubmissions}
                                    </div>
                                    <div className="text-xs">Pending Review</div>
                                </div>
                            </div>

                            {/* Quick Actions */}
                            <div className="border-2 border-t-white border-l-white border-r-black border-b-black bg-[#c0c0c0] p-4 mb-6">
                                <h3 className="font-bold mb-3">Quick Actions</h3>
                                <div className="flex gap-2">
                                    <button 
                                        className="px-4 py-2 text-sm font-bold bg-green-600 text-white"
                                        onClick={() => setShowSubmissionForm(true)}
                                    >
                                        ➕ Submit New Plugin
                                    </button>
                                    <button className="px-4 py-2 text-sm font-bold bg-[#c0c0c0] border-2 border-t-white border-l-white border-r-black border-b-black">
                                        📊 View Analytics
                                    </button>
                                    <button className="px-4 py-2 text-sm font-bold bg-[#c0c0c0] border-2 border-t-white border-l-white border-r-black border-b-black">
                                        💰 Earnings
                                    </button>
                                </div>
                            </div>

                            {/* Recent Activity */}
                            <div className="border-2 border-t-white border-l-white border-r-black border-b-black bg-[#c0c0c0] p-4">
                                <h3 className="font-bold mb-3">Recent Activity</h3>
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between text-sm">
                                        <div>
                                            <span className="font-bold">Desktop Theme Manager</span> was submitted for review
                                        </div>
                                        <div className="text-gray-600">2 days ago</div>
                                    </div>
                                    <div className="flex items-center justify-between text-sm">
                                        <div>
                                            <span className="font-bold">Windows Calculator Pro</span> received 15 new downloads
                                        </div>
                                        <div className="text-gray-600">3 hours ago</div>
                                    </div>
                                    <div className="flex items-center justify-between text-sm">
                                        <div>
                                            <span className="font-bold">Retro Snake Game</span> earned a new 5-star review
                                        </div>
                                        <div className="text-gray-600">1 day ago</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'submissions' && (
                        <div>
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-lg font-bold">My Plugin Submissions</h3>
                                <button 
                                    className="px-4 py-2 text-sm font-bold bg-green-600 text-white"
                                    onClick={() => setShowSubmissionForm(true)}
                                >
                                    ➕ Submit New Plugin
                                </button>
                            </div>

                            <div className="space-y-3">
                                {submissions.map((submission) => (
                                    <div 
                                        key={submission.id}
                                        className="border-2 border-t-white border-l-white border-r-black border-b-black bg-[#c0c0c0] p-4"
                                    >
                                        <div className="flex items-start justify-between mb-2">
                                            <div>
                                                <h4 className="font-bold">{submission.name}</h4>
                                                <div className="flex items-center gap-2 mt-1">
                                                    {getStatusIcon(submission.status)}
                                                    <span className={`text-xs px-2 py-1 ${getStatusColor(submission.status)}`}>
                                                        {submission.status.toUpperCase()}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="text-right text-sm">
                                                <div>Submitted: {formatDate(submission.submittedAt)}</div>
                                                {submission.approvedAt && (
                                                    <div>Approved: {formatDate(submission.approvedAt)}</div>
                                                )}
                                            </div>
                                        </div>

                                        {submission.status === 'approved' && (
                                            <div className="grid grid-cols-3 gap-4 mt-3 text-sm">
                                                <div>
                                                    <span className="font-bold">Downloads:</span> {submission.downloads.toLocaleString()}
                                                </div>
                                                <div>
                                                    <span className="font-bold">Rating:</span> {submission.rating}/5 ({submission.reviewCount} reviews)
                                                </div>
                                                <div>
                                                    <span className="font-bold">Status:</span> Published
                                                </div>
                                            </div>
                                        )}

                                        {submission.status === 'pending' && (
                                            <div className="mt-3 p-2 bg-yellow-100 border border-yellow-300 text-sm">
                                                <div className="font-bold">Review Progress:</div>
                                                <div className="mt-1">
                                                    ✅ Security scan completed
                                                    <br />
                                                    ✅ Code validation completed
                                                    <br />
                                                    ⏳ Manual review pending
                                                    <br />
                                                    ⏳ Community testing (if applicable)
                                                </div>
                                            </div>
                                        )}

                                        <div className="flex gap-2 mt-3">
                                            <button className="px-3 py-1 text-xs bg-[#c0c0c0] border-2 border-t-white border-l-white border-r-black border-b-black">
                                                📋 View Details
                                            </button>
                                            {submission.status === 'approved' && (
                                                <button className="px-3 py-1 text-xs bg-[#c0c0c0] border-2 border-t-white border-l-white border-r-black border-b-black">
                                                    📈 Analytics
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {activeTab === 'analytics' && (
                        <div>
                            <h3 className="text-lg font-bold mb-4">📈 Plugin Analytics</h3>
                            
                            <div className="grid grid-cols-2 gap-4 mb-6">
                                <div className="border-2 border-t-white border-l-white border-r-black border-b-black bg-[#c0c0c0] p-4">
                                    <h4 className="font-bold mb-3">Download Trends</h4>
                                    <div className="text-sm space-y-2">
                                        <div className="flex justify-between">
                                            <span>This Month:</span>
                                            <span className="font-bold">{stats?.monthlyDownloads.toLocaleString()}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span>Last Month:</span>
                                            <span>{(stats?.monthlyDownloads * 0.85).toFixed(0)}</span>
                                        </div>
                                        <div className="flex justify-between text-green-600">
                                            <span>Growth:</span>
                                            <span className="font-bold">+15%</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="border-2 border-t-white border-l-white border-r-black border-b-black bg-[#c0c0c0] p-4">
                                    <h4 className="font-bold mb-3">Revenue & Earnings</h4>
                                    <div className="text-sm space-y-2">
                                        <div className="flex justify-between">
                                            <span>This Month:</span>
                                            <span className="font-bold">$0.00</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span>Total Earnings:</span>
                                            <span>$0.00</span>
                                        </div>
                                        <div className="text-xs text-gray-600 mt-2">
                                            All plugins are currently free
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Plugin Performance */}
                            <div className="border-2 border-t-white border-l-white border-r-black border-b-black bg-[#c0c0c0] p-4">
                                <h4 className="font-bold mb-3">Plugin Performance</h4>
                                <div className="space-y-3">
                                    {submissions.filter(s => s.status === 'approved').map((plugin) => (
                                        <div key={plugin.id} className="border border-[#808080] p-3 bg-white">
                                            <div className="flex justify-between items-center mb-2">
                                                <div className="font-bold">{plugin.name}</div>
                                                <div className="text-sm">{plugin.rating}/5 ⭐</div>
                                            </div>
                                            <div className="grid grid-cols-3 gap-4 text-sm">
                                                <div>
                                                    <div className="text-gray-600">Downloads</div>
                                                    <div className="font-bold">{plugin.downloads.toLocaleString()}</div>
                                                </div>
                                                <div>
                                                    <div className="text-gray-600">Reviews</div>
                                                    <div className="font-bold">{plugin.reviewCount}</div>
                                                </div>
                                                <div>
                                                    <div className="text-gray-600">Category</div>
                                                    <div className="font-bold capitalize">
                                                        {plugin.id.includes('calculator') ? 'Productivity' : 
                                                         plugin.id.includes('snake') ? 'Games' : 'Themes'}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'settings' && (
                        <div>
                            <h3 className="text-lg font-bold mb-4">⚙️ Developer Settings</h3>
                            
                            <div className="space-y-4">
                                {/* Profile Settings */}
                                <div className="border-2 border-t-white border-l-white border-r-black border-b-black bg-[#c0c0c0] p-4">
                                    <h4 className="font-bold mb-3">Profile Information</h4>
                                    <div className="grid grid-cols-2 gap-4 text-sm">
                                        <div>
                                            <label className="block mb-1">Developer Name</label>
                                            <input 
                                                type="text" 
                                                value={developerAccount.name || ''}
                                                className="w-full h-6 px-2 bg-white border-2 border-t-white border-l-white border-r-[#808080] border-b-[#808080] text-xs"
                                                readOnly
                                            />
                                        </div>
                                        <div>
                                            <label className="block mb-1">Email</label>
                                            <input 
                                                type="email" 
                                                value={developerAccount.email || ''}
                                                className="w-full h-6 px-2 bg-white border-2 border-t-white border-l-white border-r-[#808080] border-b-[#808080] text-xs"
                                                readOnly
                                            />
                                        </div>
                                        <div className="col-span-2">
                                            <label className="block mb-1">Organization</label>
                                            <input 
                                                type="text" 
                                                value={developerAccount.organization || ''}
                                                className="w-full h-6 px-2 bg-white border-2 border-t-white border-l-white border-r-[#808080] border-b-[#808080] text-xs"
                                                readOnly
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Notification Settings */}
                                <div className="border-2 border-t-white border-l-white border-r-black border-b-black bg-[#c0c0c0] p-4">
                                    <h4 className="font-bold mb-3">Notifications</h4>
                                    <div className="space-y-2 text-sm">
                                        <label className="flex items-center">
                                            <input type="checkbox" defaultChecked className="mr-2" />
                                            Email notifications for plugin approvals/rejections
                                        </label>
                                        <label className="flex items-center">
                                            <input type="checkbox" defaultChecked className="mr-2" />
                                            Weekly analytics reports
                                        </label>
                                        <label className="flex items-center">
                                            <input type="checkbox" className="mr-2" />
                                            Marketing communications
                                        </label>
                                    </div>
                                </div>

                                {/* Account Actions */}
                                <div className="border-2 border-t-white border-l-white border-r-black border-b-black bg-[#c0c0c0] p-4">
                                    <h4 className="font-bold mb-3">Account Actions</h4>
                                    <div className="flex gap-2">
                                        <button className="px-4 py-2 text-sm font-bold bg-[#c0c0c0] border-2 border-t-white border-l-white border-r-black border-b-black">
                                            📋 Export Data
                                        </button>
                                        <button className="px-4 py-2 text-sm font-bold bg-[#c0c0c0] border-2 border-t-white border-l-white border-r-black border-b-black">
                                            🔐 Change Password
                                        </button>
                                        <button className="px-4 py-2 text-sm font-bold bg-red-600 text-white">
                                            🗑️ Delete Account
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Plugin Submission Form Modal */}
            {showSubmissionForm && (
                <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-60">
                    <div className="w-[600px] h-[500px] bg-[#c0c0c0] border-4 border-t-white border-l-white border-r-black border-b-black">
                        <div className="h-8 bg-[#000080] flex items-center justify-between px-2 text-white text-sm font-bold">
                            <span>➕ Submit New Plugin</span>
                            <button 
                                className="w-6 h-6 bg-[#c0c0c0] border-2 border-t-white border-l-white border-r-black border-b-black flex items-center justify-center text-black text-xs"
                                onClick={() => setShowSubmissionForm(false)}
                            >
                                ×
                            </button>
                        </div>
                        <div className="p-4 overflow-y-auto">
                            <div className="text-center">
                                <h3 className="font-bold mb-4">Plugin Submission Guide</h3>
                                <p className="text-sm mb-4">
                                    Follow these steps to submit your plugin for review:
                                </p>
                                <div className="text-left space-y-2 text-sm mb-6">
                                    <div>1. 📝 Prepare your plugin with proper manifest.json</div>
                                    <div>2. 🔍 Ensure security compliance and permissions</div>
                                    <div>3. 📦 Package all plugin files</div>
                                    <div>4. ⬆️ Upload and submit for review</div>
                                    <div>5. ⏳ Wait for moderation approval</div>
                                </div>
                                <button className="px-4 py-2 text-sm font-bold bg-green-600 text-white">
                                    Continue to Upload
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DeveloperPortal;