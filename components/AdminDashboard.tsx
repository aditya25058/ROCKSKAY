import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Users, Activity, AlertTriangle, Eye, Lock, FileText, Ban, Database } from 'lucide-react';
import { adminApi } from '../api';

interface AuditLog {
    id: number;
    actorId: number;
    action: string;
    targetId: number | null;
    timestamp: string;
    previousHash: string;
    currentHash: string;
}

interface SystemActivityLog {
    id: number;
    eventType: string;
    actorEmail: string;
    targetEmail: string | null;
    ipAddress: string | null;
    timestamp: string;
}

interface User {
    id: number;
    fullName: string;
    email: string;
    role: string;
    status: 'ACTIVE' | 'SUSPENDED' | 'BANNED';
    enabled: boolean;
}

interface DatabaseMetadata {
    tableName: string;
    attributes: string[];
    entryCount: number;
}

export const AdminDashboard: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'users' | 'activity' | 'audit' | 'database'>('activity');
    const [users, setUsers] = useState<User[]>([]);
    const [activityStream, setActivityStream] = useState<SystemActivityLog[]>([]);
    const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
    const [dbMetadata, setDbMetadata] = useState<DatabaseMetadata[]>([]);
    const [loading, setLoading] = useState(true);
    const [otpSent, setOtpSent] = useState(false);
    const [otpInput, setOtpInput] = useState('');
    const [pendingAction, setPendingAction] = useState<{ type: 'SUSPEND' | 'DELETE', userId: number } | null>(null);
    const [apiError, setApiError] = useState<{ message: string, reason?: string, type?: string } | null>(null);

    useEffect(() => {
        fetchData();
    }, [activeTab]);

    const fetchData = async () => {
        setLoading(true);
        try {
            setApiError(null);
            if (activeTab === 'users') {
                const res = await adminApi.getUsers();
                setUsers(res.data);
            } else if (activeTab === 'activity') {
                const res = await adminApi.getActivityStream();
                setActivityStream(res.data);
            } else if (activeTab === 'audit') {
                const res = await adminApi.getAuditLogs();
                setAuditLogs(res.data);
            } else if (activeTab === 'database') {
                const res = await adminApi.getDatabaseMetadata();
                setDbMetadata(res.data);
            }
        } catch (err: any) {
            console.error("🔥 Sentinel Omni-Link Failure:", err);
            if (err.response) {
                console.log("DEBUG: Technical Response Body:", err.response.data);
                const data = err.response.data;
                setApiError({
                    message: data.error || data.message || "Unspecified Server Error",
                    reason: data.reason || (data.message ? "Check message field above" : "Internal context lost"),
                    type: data.type || data.exception_class || "Unknown Type"
                });
            } else {
                setApiError({ message: "Network Intercepted or Server Offline" });
            }
        } finally {
            setLoading(false);
        }
    };

    const handleHighRiskActionRequest = async (type: 'SUSPEND' | 'DELETE', userId: number) => {
        try {
            await adminApi.requestOtp();
            setPendingAction({ type, userId });
            setOtpSent(true);
        } catch (err) {
            alert("Failed to request OTP. Action blocked.");
        }
    };

    const executeHighRiskAction = async () => {
        if (!pendingAction || !otpInput) return;
        try {
            if (pendingAction.type === 'SUSPEND') {
                await adminApi.suspendUser(pendingAction.userId, otpInput);
            } else if (pendingAction.type === 'DELETE') {
                await adminApi.deleteUser(pendingAction.userId, otpInput);
            }
            setOtpSent(false);
            setOtpInput('');
            setPendingAction(null);
            fetchData(); // Refresh list
        } catch (err) {
            alert("Action failed: Invalid OTP or authorization error.");
            setOtpSent(false);
            setPendingAction(null);
        }
    };

    return (
        <div className="max-w-7xl mx-auto space-y-8">
            {/* Sentinel Header */}
            <div className="bg-slate-900 rounded-[32px] p-8 text-white relative overflow-hidden">
                <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                <div className="relative z-10 flex items-center justify-between">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <Shield className="w-8 h-8 text-blue-400" />
                            <h1 className="text-3xl font-black uppercase tracking-tight">The Sentinel Protocol</h1>
                        </div>
                        <p className="text-slate-400 font-medium">Omni-View Administrative Interface</p>
                    </div>
                    <div className="flex items-center gap-2 bg-slate-800 px-4 py-2 rounded-xl text-blue-400 font-bold border border-slate-700">
                        <Lock className="w-4 h-4" />
                        ZERO-TRUST MODE ACTIVE
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-4">
                <TabButton active={activeTab === 'activity'} onClick={() => setActiveTab('activity')} icon={<Activity />} label="Live Activity" />
                <TabButton active={activeTab === 'users'} onClick={() => setActiveTab('users')} icon={<Users />} label="God's Eye User View" />
                <TabButton active={activeTab === 'database'} onClick={() => setActiveTab('database')} icon={<Database />} label="Database Inspector" />
                <TabButton active={activeTab === 'audit'} onClick={() => setActiveTab('audit')} icon={<FileText />} label="Immutable Audit Logs" />
            </div>

            {/* Content Area */}
            <div className="bg-white rounded-[32px] p-8 shadow-sm border border-slate-100 min-h-[500px]">
                {loading ? (
                    <div className="flex items-center justify-center h-64 text-slate-400 font-bold tracking-widest uppercase">Initializing Datastream...</div>
                ) : (
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={activeTab}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                        >
                            {activeTab === 'activity' && <ActivityStream logs={activityStream} />}
                            {activeTab === 'users' && <UserManagement users={users} onSuspend={(id) => handleHighRiskActionRequest('SUSPEND', id)} />}
                            {activeTab === 'database' && <DatabaseInspector metadata={dbMetadata} error={apiError} />}
                            {activeTab === 'audit' && <AuditLogViewer logs={auditLogs} />}
                        </motion.div>
                    </AnimatePresence>
                )}
            </div>

            {/* OTP Modal */}
            {otpSent && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
                    <div className="bg-white rounded-[32px] p-8 max-w-sm w-full space-y-6 text-center shadow-2xl border-4 border-red-500/20">
                        <AlertTriangle className="w-16 h-16 text-red-500 mx-auto" />
                        <div>
                            <h3 className="text-xl font-black uppercase text-slate-900 mb-2">High-Risk Action</h3>
                            <p className="text-sm text-slate-500 font-medium">An authentication challenge has been dispatched to your secure device.</p>
                        </div>
                        <input
                            type="text"
                            maxLength={6}
                            value={otpInput}
                            onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ''))}
                            placeholder="000000"
                            className="w-full text-center text-3xl tracking-[0.5em] font-black font-mono p-4 bg-slate-50 border-2 border-slate-200 rounded-2xl focus:border-red-500 focus:bg-white transition-all outline-none"
                        />
                        <div className="flex gap-3">
                            <button onClick={() => setOtpSent(false)} className="flex-1 py-4 font-black uppercase text-[12px] tracking-widest text-slate-500 hover:bg-slate-50 rounded-xl transition-all">Abort</button>
                            <button onClick={executeHighRiskAction} className="flex-1 py-4 font-black uppercase text-[12px] tracking-widest text-white bg-red-600 hover:bg-red-700 rounded-xl transition-all shadow-lg shadow-red-600/20">Authorize</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

// Subcomponents

const TabButton = ({ active, onClick, icon, label }: any) => (
    <button
        onClick={onClick}
        className={`flex items-center gap-3 px-6 py-4 rounded-full font-bold transition-all
      ${active ? 'bg-blue-600 text-white shadow-xl shadow-blue-500/20' : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-100'}
    `}
    >
        {React.cloneElement(icon, { className: 'w-5 h-5' })}
        {label}
    </button>
);

const ActivityStream = ({ logs }: { logs: SystemActivityLog[] }) => (
    <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-6">
            <h2 className="text-lg font-black uppercase tracking-widest text-slate-800">Global Event Stream</h2>
            <div className="flex items-center gap-2 text-emerald-500 text-[10px] font-black uppercase tracking-widest bg-emerald-50 px-3 py-1.5 rounded-full">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Live
            </div>
        </div>
        <div className="space-y-3">
            {logs.map(log => (
                <div key={log.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-slate-50 rounded-2xl hover:bg-slate-100 transition-colors border border-transparent hover:border-slate-200">
                    <div className="flex items-start sm:items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
                            <Activity className="w-5 h-5" />
                        </div>
                        <div>
                            <p className="font-bold text-slate-800">{log.eventType}</p>
                            <p className="text-xs text-slate-500 font-medium">{log.actorEmail} &rarr; {log.targetEmail || 'System'}</p>
                        </div>
                    </div>
                    <div className="text-right mt-2 sm:mt-0">
                        <p className="text-xs font-mono text-slate-400">{new Date(log.timestamp).toLocaleString()}</p>
                        <p className="text-[10px] font-bold uppercase text-slate-400">{log.ipAddress || 'UNKNOWN IP'}</p>
                    </div>
                </div>
            ))}
            {logs.length === 0 && <p className="text-center py-10 text-slate-400 font-medium">No activity recorded yet.</p>}
        </div>
    </div>
);

const UserManagement = ({ users, onSuspend }: { users: User[], onSuspend: (id: number) => void }) => (
    <div className="space-y-4">
        <h2 className="text-lg font-black uppercase tracking-widest text-slate-800 border-b border-slate-100 pb-4 mb-6">Omni-View User Directory</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {users.map(user => (
                <div key={user.id} className={`p-5 rounded-2xl border transition-all ${user.status === 'SUSPENDED' ? 'bg-red-50 border-red-200' : 'bg-white border-slate-200 hover:shadow-md'}`}>
                    <div className="flex justify-between items-start mb-4">
                        <div>
                            <h3 className="font-bold text-slate-900">{user.fullName || 'Unknown Name'}</h3>
                            <p className="text-xs text-slate-500 font-medium">{user.email}</p>
                        </div>
                        <div className={`px-2 py-1 rounded-md text-[10px] font-black uppercase tracking-wider
              ${user.role === 'ADMIN' ? 'bg-purple-100 text-purple-700' :
                                user.role === 'RECRUITER' ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-600'}`}>
                            {user.role}
                        </div>
                    </div>
                    <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-100/50">
                        <div className="flex items-center gap-2">
                            <span className={`w-2 h-2 rounded-full ${user.status === 'ACTIVE' ? 'bg-emerald-500' : 'bg-red-500'}`} />
                            <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">{user.status}</span>
                        </div>
                        {user.role !== 'ADMIN' && user.status === 'ACTIVE' && (
                            <button
                                onClick={() => onSuspend(user.id)}
                                className="flex items-center gap-1 text-[10px] font-black uppercase tracking-widest text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg transition-colors"
                            >
                                <Ban className="w-3 h-3" />
                                Suspend
                            </button>
                        )}
                    </div>
                </div>
            ))}
        </div>
    </div>
);

const AuditLogViewer = ({ logs }: { logs: AuditLog[] }) => (
    <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-6">
            <h2 className="text-lg font-black uppercase tracking-widest text-slate-800">Tamper-Evident Chain</h2>
            <div className="flex items-center gap-2 text-blue-500 text-[10px] font-black uppercase tracking-widest bg-blue-50 px-3 py-1.5 rounded-full border border-blue-200">
                <Shield className="w-3 h-3" />
                Cryptographic Validation
            </div>
        </div>
        <div className="space-y-4">
            {logs.map((log, index) => (
                <div key={log.id} className="relative p-5 bg-slate-50 rounded-2xl border border-slate-200">
                    {index !== logs.length - 1 && (
                        <div className="absolute left-6 bottom-[-16px] w-0.5 h-4 bg-slate-300" />
                    )}
                    <div className="flex justify-between items-start mb-3">
                        <div className="flex items-center gap-3">
                            <div className="bg-slate-800 text-white text-[10px] font-black px-2 py-1 rounded">BLOCK #{log.id}</div>
                            <h3 className="font-bold text-slate-900">{log.action}</h3>
                        </div>
                        <p className="text-xs font-mono text-slate-500">{new Date(log.timestamp).toLocaleString()}</p>
                    </div>
                    <div className="grid grid-cols-2 gap-4 mb-4 text-xs">
                        <div><span className="text-slate-400 font-bold uppercase text-[10px]">Actor ID:</span> <span className="font-medium">{log.actorId}</span></div>
                        <div><span className="text-slate-400 font-bold uppercase text-[10px]">Target ID:</span> <span className="font-medium">{log.targetId || 'N/A'}</span></div>
                    </div>
                    <div className="space-y-2 pt-3 border-t border-slate-200">
                        <div>
                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1 flex items-center gap-1">
                                <Shield className="w-3 h-3" /> Previous Hash
                            </p>
                            <p className="font-mono text-[10px] text-slate-600 bg-white p-2 border border-slate-200 rounded break-all">{log.previousHash}</p>
                        </div>
                        <div>
                            <p className="text-[10px] font-black uppercase tracking-widest text-blue-600 mb-1 flex items-center gap-1">
                                <Lock className="w-3 h-3" /> Current Hash (Integrity Validated)
                            </p>
                            <p className="font-mono text-[10px] text-blue-700 bg-blue-50 p-2 border border-blue-200 rounded break-all">{log.currentHash}</p>
                        </div>
                    </div>
                </div>
            ))}
            {logs.length === 0 && <p className="text-center py-10 text-slate-400 font-medium">No secure audit logs found.</p>}
        </div>
    </div>
);

const DatabaseInspector = ({ metadata, error }: { metadata: DatabaseMetadata[], error?: { message: string, reason?: string, type?: string } | null }) => (
    <div className="space-y-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-6">
            <h2 className="text-lg font-black uppercase tracking-widest text-slate-800">Architectural Node Inspector</h2>
            <div className="flex items-center gap-2 text-blue-600 text-[10px] font-black uppercase tracking-widest bg-blue-50 px-3 py-1.5 rounded-full border border-blue-200">
                <Database className="w-3 h-3" />
                Active Database Cluster
            </div>
        </div>

        {error && (
            <div className="bg-red-50 border border-red-100 rounded-2xl p-6 mb-8 group overflow-hidden relative">
                <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform">
                    <AlertTriangle className="w-24 h-24 text-red-600" />
                </div>
                <div className="relative z-10">
                    <div className="flex items-center gap-3 text-red-600 mb-3">
                        <AlertTriangle className="w-5 h-5" />
                        <h3 className="font-black uppercase tracking-widest text-sm">Cluster Discovery Failure</h3>
                    </div>
                    <p className="text-red-900 font-bold mb-2">{error.message}</p>
                    {error.reason && (
                        <div className="mt-4 p-4 bg-white/50 rounded-xl border border-red-100">
                            <p className="text-[10px] font-black uppercase tracking-[0.2em] text-red-400 mb-1">Technical Stacktrace Reason:</p>
                            <p className="text-[12px] font-mono text-red-700 break-all">{error.reason}</p>
                            {error.type && <p className="text-[9px] font-bold text-red-400 mt-2 uppercase">Type: {error.type}</p>}
                        </div>
                    )}
                </div>
            </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {metadata.map(table => (
                <div key={table.tableName} className="bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-lg transition-all border-l-4 border-l-blue-600">
                    <div className="p-5 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
                        <div>
                            <h3 className="font-black text-slate-900 uppercase tracking-tight">{table.tableName}</h3>
                            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">TABLE NODE</p>
                        </div>
                        <div className="bg-slate-900 text-white px-3 py-1 rounded-full text-[12px] font-black">
                            {table.entryCount} <span className="text-[9px] text-slate-400 uppercase ml-1">Entries</span>
                        </div>
                    </div>
                    <div className="p-5 space-y-4">
                        <div>
                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-2">Schema Attributes</p>
                            <div className="flex flex-wrap gap-2">
                                {table.attributes.map(attr => (
                                    <span key={attr} className="px-2 py-1 bg-blue-50 text-blue-700 text-[10px] font-bold rounded-md border border-blue-100">
                                        {attr}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            ))}
        </div>
        {metadata.length === 0 && (
            <div className="text-center py-20 text-slate-400">
                <Database className="w-12 h-12 mx-auto mb-4 opacity-10" />
                <p className="font-bold uppercase tracking-[0.3em] text-[11px]">No database nodes detected in current cluster</p>
            </div>
        )}
    </div>
);
