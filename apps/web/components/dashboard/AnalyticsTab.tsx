"use client";
import React, { useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    BarChart, Bar, PieChart, Pie, Cell, Legend 
} from 'recharts';

import { useInboxStore } from './inboxStore';

export default function AnalyticsTab() {
    const {
        analytics,
        loadingAnalytics,
        fetchAnalytics,
        chatbot
    } = useInboxStore();

    useEffect(() => {
        if (chatbot?.id) {
            fetchAnalytics();
        }
    }, [chatbot?.id, fetchAnalytics]);

    const formatCost = (cost: number) => {
        if (cost === 0) return '$0.00';
        if (cost < 0.01) return `$${cost.toFixed(6)}`;
        return `$${cost.toFixed(4)}`;
    };

    const calculatedCost = (analytics?.totalTokens || 0) * (0.15 / 1000000);

    return (
        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-muted/10">
            <div className="max-w-7xl mx-auto space-y-6">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight mb-1">Analytics Dashboard</h1>
                    <p className="text-xs text-muted-foreground font-medium">Monitor performance, token metrics, and user conversations.</p>
                </div>

                {loadingAnalytics ? (
                    <div className="flex items-center justify-center py-20">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    </div>
                ) : (
                    <>
                        {/* Stats grid */}
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                            <Card>
                                <CardContent className="pt-4 text-center">
                                    <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Total Tokens</p>
                                    <h3 className="text-xl font-black mt-1 text-indigo-600">{(analytics?.totalTokens || 0).toLocaleString()}</h3>
                                </CardContent>
                            </Card>
                            <Card>
                                <CardContent className="pt-4 text-center">
                                    <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Estimated Cost</p>
                                    <h3 className="text-xl font-black mt-1 text-rose-600">{formatCost(calculatedCost)}</h3>
                                </CardContent>
                            </Card>
                            <Card>
                                <CardContent className="pt-4 text-center">
                                    <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Conversations</p>
                                    <h3 className="text-xl font-black mt-1 text-emerald-600">{analytics?.totalConversations || 0}</h3>
                                </CardContent>
                            </Card>
                            <Card>
                                <CardContent className="pt-4 text-center">
                                    <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Total Messages</p>
                                    <h3 className="text-xl font-black mt-1 text-sky-600">{analytics?.totalMessages || 0}</h3>
                                </CardContent>
                            </Card>
                            <Card>
                                <CardContent className="pt-4 text-center">
                                    <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-wider">Avg Tokens/Msg</p>
                                    <h3 className="text-xl font-black mt-1 text-amber-600">{analytics?.avgTokensPerMessage || 0}</h3>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Token Chart */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-sm font-bold">Token Consumption Over Time</CardTitle>
                            </CardHeader>
                            <CardContent className="h-[250px] w-full pt-4">
                                {(!analytics?.tokenUsageData || analytics.tokenUsageData.length === 0) ? (
                                    <div className="flex items-center justify-center h-full text-xs text-muted-foreground">
                                        No activity data recorded yet.
                                    </div>
                               ) : (
                                    <ResponsiveContainer width="100%" height="100%">
                                        <AreaChart data={analytics.tokenUsageData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                            <defs>
                                                <linearGradient id="colorTokens" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.4}/>
                                                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                                                </linearGradient>
                                            </defs>
                                            <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                            <XAxis dataKey="time" tick={{ fontSize: 10 }} />
                                            <YAxis tick={{ fontSize: 10 }} />
                                            <Tooltip />
                                            <Area type="monotone" dataKey="value" name="Tokens" stroke="#4f46e5" fillOpacity={1} fill="url(#colorTokens)" />
                                        </AreaChart>
                                    </ResponsiveContainer>
                                )}
                            </CardContent>
                        </Card>

                        {/* Analytics Breakdown & Trends Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {/* User vs AI Ratio */}
                            <Card className="flex flex-col h-full">
                                <CardHeader>
                                    <CardTitle className="text-sm font-bold">User vs AI Ratio</CardTitle>
                                </CardHeader>
                                <CardContent className="h-[200px] w-full pt-0 relative">
                                    {!(analytics?.userMessages || analytics?.modelMessages) ? (
                                        <div className="text-xs text-muted-foreground italic">No ratio data.</div>
                                    ) : (
                                        <ResponsiveContainer width="100%" height="100%">
                                            <PieChart>
                                                <Pie
                                                    data={[
                                                        { name: 'User Messages', value: analytics?.userMessages || 0 },
                                                        { name: 'AI Responses', value: analytics?.modelMessages || 0 }
                                                    ]}
                                                    cx="50%"
                                                    cy="45%"
                                                    innerRadius={35}
                                                    outerRadius={55}
                                                    paddingAngle={4}
                                                    dataKey="value"
                                                >
                                                    <Cell fill="#0ea5e9" />
                                                    <Cell fill="#6366f1" />
                                                </Pie>
                                                <Tooltip formatter={(value) => [`${value} msg`, 'Count']} />
                                                <Legend 
                                                    verticalAlign="bottom" 
                                                    align="center" 
                                                    layout="horizontal"
                                                    iconType="circle"
                                                    wrapperStyle={{ fontSize: '10px' }}
                                                />
                                            </PieChart>
                                        </ResponsiveContainer>
                                    )}
                                </CardContent>
                            </Card>

                            {/* Message Volume Trend */}
                            <Card className="flex flex-col h-full">
                                <CardHeader>
                                    <CardTitle className="text-sm font-bold">Daily Message Volume</CardTitle>
                                </CardHeader>
                                <CardContent className="h-[200px] w-full pt-4 flex-1">
                                    {(!analytics?.messageUsageData || analytics.messageUsageData.length === 0) ? (
                                        <div className="flex items-center justify-center h-full text-xs text-muted-foreground">
                                            No message activity recorded.
                                        </div>
                                    ) : (
                                        <ResponsiveContainer width="100%" height="100%">
                                            <BarChart data={analytics.messageUsageData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                                <XAxis dataKey="time" tick={{ fontSize: 9 }} />
                                                <YAxis tick={{ fontSize: 9 }} />
                                                <Tooltip />
                                                <Bar dataKey="value" name="Messages" fill="#6366f1" radius={[4, 4, 0, 0]} />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    )}
                                </CardContent>
                            </Card>

                            {/* Conversation Volume Trend */}
                            <Card className="flex flex-col h-full">
                                <CardHeader>
                                    <CardTitle className="text-sm font-bold">Daily New Conversations</CardTitle>
                                </CardHeader>
                                <CardContent className="h-[200px] w-full pt-4 flex-1">
                                    {(!analytics?.conversationUsageData || analytics.conversationUsageData.length === 0) ? (
                                        <div className="flex items-center justify-center h-full text-xs text-muted-foreground">
                                            No conversation activity recorded.
                                        </div>
                                    ) : (
                                        <ResponsiveContainer width="100%" height="100%">
                                            <BarChart data={analytics.conversationUsageData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                                <XAxis dataKey="time" tick={{ fontSize: 9 }} />
                                                <YAxis tick={{ fontSize: 9 }} />
                                                <Tooltip />
                                                <Bar dataKey="value" name="Chats" fill="#10b981" radius={[4, 4, 0, 0]} />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    )}
                                </CardContent>
                            </Card>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
